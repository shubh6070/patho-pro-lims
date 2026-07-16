const nodemailer = require('nodemailer');
const Setting = require('../models/Setting');
const InAppNotification = require('../models/InAppNotification');
const Counter = require('../models/Counter');
const { decrypt } = require('../utils/cryptoUtils');
const { renderTemplate } = require('../utils/templateEngine');
const { SimpleQueue } = require('./queue/queueProvider');

// Atomically fetch sequential ID padded to 6 digits
async function getNextSequenceValue(sequenceName) {
  const counterDoc = await Counter.findOneAndUpdate(
    { _id: sequenceName },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const seqStr = String(counterDoc.seq).padStart(6, '0');
  return `${sequenceName}${seqStr}`;
}

// -------------------------------------------------------------
// SUBJECT LINE LOCALIZATION DICTIONARY
// -------------------------------------------------------------
function getSubjectLine(template, lang) {
  const subjects = {
    en: {
      'forgot-password': 'Reset Your Password - LIMS Recovery',
      'password-changed': 'Security Alert: Password Changed',
      'welcome': 'Welcome to LIMS Workspace Portal',
      'subscription-expiry': 'Alert: LIMS Subscription Expiry Notification',
      'payment-success': 'Payment Confirmation Receipt',
      'report-ready': 'Diagnostic Test Report Completed',
      'invoice': 'Your Invoice Receipt'
    },
    mr: {
      'forgot-password': 'पासवर्ड रीसेट करा - रिकव्हरी कोड',
      'password-changed': 'सुरक्षा सूचना: पासवर्ड बदलला',
      'welcome': 'LIMS पोर्टलवर स्वागत आहे',
      'subscription-expiry': 'चेतावणी: सबस्क्रिप्शन समाप्त होणार आहे',
      'payment-success': 'पेमेंट यशस्वीरित्या प्राप्त झाले',
      'report-ready': 'चाचणी अहवाल तयार आहे',
      'invoice': 'तुमची पावती'
    },
    hi: {
      'forgot-password': 'पासवर्ड रीसेट करें - रिकवरी कोड',
      'password-changed': 'सुरक्षा चेतावनी: पासवर्ड बदल दिया गया है',
      'welcome': 'LIMS पोर्टल में आपका स्वागत है',
      'subscription-expiry': 'चेतावनी: सब्सक्रिप्शन समाप्त होने वाला है',
      'payment-success': 'भुगतान सफलतापूर्वक प्राप्त हुआ',
      'report-ready': 'जांच रिपोर्ट तैयार है',
      'invoice': 'आपका चालान'
    }
  };
  return subjects[lang]?.[template] || subjects['en']?.[template] || 'Notification Alert';
}

// -------------------------------------------------------------
// PROVIDER INTERFACES & CONCRETE CLASSES
// -------------------------------------------------------------
class EmailProvider {
  async send(params) { throw new Error("Method 'send' not implemented."); }
}

async function loadSMTP(labId) {
  let config = null;

  // 1. If labId is provided, look up Laboratory custom SMTP settings
  if (labId) {
    const settingDoc = await Setting.findOne({ labId, type: 'SMTP' });
    if (settingDoc && settingDoc.settings) {
      const settingsObj = settingDoc.settings instanceof Map ? Object.fromEntries(settingDoc.settings) : settingDoc.settings;
      // If mode is 'Platform' (or missing and empty), we fall back. Otherwise, use custom.
      const mode = settingsObj.mode || 'Custom';
      if (mode === 'Custom' && settingsObj.host && settingsObj.username) {
        config = {
          host: settingsObj.host,
          port: Number(settingsObj.port) || 587,
          username: settingsObj.username,
          password: decrypt(settingsObj.password),
          senderEmail: settingsObj.senderEmail,
          senderName: settingsObj.senderName,
          secure: settingsObj.secure === true || settingsObj.secure === 'true',
          mode: 'Custom'
        };
        console.log(`[DEBUG] [loadSMTP] Lab '${labId}' is set to Custom SMTP mode. Stored settings loaded successfully.`);
      }
    }
  }

  // 2. If config is still null, look up Platform SMTP settings
  if (!config) {
    console.log(`[DEBUG] [loadSMTP] Lab '${labId || 'N/A'}' does not have Custom SMTP configured. Querying global Platform SMTP settings.`);
    const platformDoc = await Setting.findOne({ labId: 'PLATFORM', type: 'SMTP' });
    if (platformDoc && platformDoc.settings) {
      const settingsObj = platformDoc.settings instanceof Map ? Object.fromEntries(platformDoc.settings) : platformDoc.settings;
      config = {
        host: settingsObj.host,
        port: Number(settingsObj.port) || 587,
        username: settingsObj.username,
        password: decrypt(settingsObj.password),
        senderEmail: settingsObj.senderEmail,
        senderName: settingsObj.senderName,
        secure: settingsObj.secure === true || settingsObj.secure === 'true',
        mode: 'Platform'
      };
      console.log(`[DEBUG] [loadSMTP] Global Platform SMTP settings loaded successfully. Host: ${config.host}`);
    }
  }

  // 3. Fallback to Platform environment variable configuration if neither is found in DB
  if (!config) {
    console.log(`[DEBUG] [loadSMTP] Neither Lab Custom SMTP nor database Platform SMTP settings found. Falling back to environment defaults.`);
    config = {
      host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
      port: Number(process.env.SMTP_PORT) || 2525,
      username: process.env.SMTP_USER || 'mock_user',
      password: process.env.SMTP_PASS || 'mock_pass',
      senderEmail: process.env.SMTP_FROM_EMAIL || 'no-reply@pathpro.com',
      senderName: process.env.SMTP_FROM_NAME || 'PathoPro LIMS Platform',
      secure: process.env.SMTP_SECURE === 'true',
      mode: 'PlatformEnv'
    };
  }

  return config;
}

class SMTPEmailProvider extends EmailProvider {
  constructor(labId) {
    super();
    this.labId = labId;
  }

  async send(params) {
    const { template, recipient, variables, language } = params;

    console.log(`[DEBUG] [SMTP Provider] Step 1: Received request to send email. Template: ${template}, Recipient: ${recipient}`);

    // Load SMTP settings using the SMTP Fallback Architecture
    const config = await loadSMTP(this.labId);

    // 3. Compile HTML from file
    console.log(`[DEBUG] [SMTP Provider] Step 4: Compiling HTML template ${template} (${language || 'en'})`);
    const htmlContent = renderTemplate(template, language || 'en', variables);

    // 4. Deliver via Nodemailer
    console.log(`[DEBUG] [SMTP Provider] Step 5: Creating Nodemailer transport and sending message using ${config.mode} mode...`);
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.username,
        pass: config.password
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    const mailOptions = {
      from: `"${config.senderName}" <${config.senderEmail}>`,
      to: recipient,
      subject: getSubjectLine(template, language || 'en'),
      html: htmlContent
    };

    try {
      console.log(`[SMTP Mail] Delivering ${template} (${language || 'en'}) email to ${recipient}...`);
      await transporter.sendMail(mailOptions);
      console.log(`[DEBUG] [SMTP Provider] Step 6: Email delivered successfully to ${recipient}.`);
    } catch (sendErr) {
      console.error(`[DEBUG] [SMTP Provider] Failed: Nodemailer sendMail error: ${sendErr.message}`);
      throw sendErr;
    }
  }
}
class SMSProvider {
  async send(params) { throw new Error("Method 'send' not implemented."); }
}

class MockSMSProvider extends SMSProvider {
  constructor(labId) {
    super();
    this.labId = labId;
  }
  async send(params) {
    const { recipient, variables } = params;

    // 1. Fetch SMS settings from DB
    let config = null;
    if (this.labId) {
      const settingDoc = await Setting.findOne({ labId: this.labId, type: 'SMS' });
      if (settingDoc && settingDoc.settings) {
        const settingsObj = settingDoc.settings instanceof Map ? Object.fromEntries(settingDoc.settings) : settingDoc.settings;
        config = {
          provider: settingsObj.provider, // 'Fast2SMS' or 'Twilio' or 'MSG91'
          apiKey: decrypt(settingsObj.apiKey),
          senderId: settingsObj.senderId, // for MSG91 or Fast2SMS / twilio number
          extraConfig: settingsObj.extraConfig // twilio Auth Token / Account SID
        };
      }
    }

    // 2. If configured, call real API
    if (config && config.apiKey && config.provider) {
      const otp = variables.OTP || '';
      console.log(`[SMS Gateway] Sending real SMS via ${config.provider} to ${recipient}...`);

      if (config.provider === 'Fast2SMS') {
        try {
          const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
            method: 'POST',
            headers: {
              'authorization': config.apiKey,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              route: 'q',
              message: `Your PathoPro LIMS OTP is: ${otp}. Expires in 10 minutes.`,
              language: 'english',
              numbers: recipient
            })
          });
          const result = await res.json();
          if (!res.ok || !result.return) {
            throw new Error(result.message || 'Fast2SMS transmission error.');
          }
          console.log(`[SMS Gateway] Fast2SMS success:`, result);
          return;
        } catch (err) {
          console.error(`[SMS Gateway] Fast2SMS error:`, err.message);
          throw err;
        }
      }

      if (config.provider === 'Twilio') {
        try {
          const accountSid = config.apiKey;
          const authToken = config.extraConfig;
          const fromNumber = config.senderId;

          const authHeader = 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64');
          const bodyParams = new URLSearchParams({
            From: fromNumber,
            To: recipient,
            Body: `Your PathoPro LIMS OTP is: ${otp}. Expires in 10 minutes.`
          });

          const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
            method: 'POST',
            headers: {
              'Authorization': authHeader,
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: bodyParams.toString()
          });
          const result = await res.json();
          if (!res.ok) {
            throw new Error(result.message || 'Twilio transmission error.');
          }
          console.log(`[SMS Gateway] Twilio success:`, result.sid);
          return;
        } catch (err) {
          console.error(`[SMS Gateway] Twilio error:`, err.message);
          throw err;
        }
      }

      if (config.provider === 'MSG91') {
        try {
          const res = await fetch(`https://api.msg91.com/api/v5/otp?authkey=${config.apiKey}&mobile=${recipient}&template_id=${config.senderId}&otp=${otp}`, {
            method: 'GET'
          });
          const result = await res.json();
          if (!res.ok || result.type !== 'success') {
            throw new Error(result.message || 'MSG91 transmission error.');
          }
          console.log(`[SMS Gateway] MSG91 success:`, result);
          return;
        } catch (err) {
          console.error(`[SMS Gateway] MSG91 error:`, err.message);
          throw err;
        }
      }
    }

    // 3. Fallback / Developer mode mock logging
    console.log(`[SMS Gateway Log] (lab: ${this.labId}) Dispatching Mock OTP [${variables.OTP}] to ${recipient}`);
    await new Promise(resolve => setTimeout(resolve, 300));
  }
}

class WhatsAppProvider {
  async send(params) { throw new Error("Method 'send' not implemented."); }
}

class MockWhatsAppProvider extends WhatsAppProvider {
  constructor(labId) {
    super();
    this.labId = labId;
  }
  async send(params) {
    const { recipient, variables } = params;

    // 1. Fetch WhatsApp settings from DB
    let config = null;
    if (this.labId) {
      const settingDoc = await Setting.findOne({ labId: this.labId, type: 'WhatsApp' });
      if (settingDoc && settingDoc.settings) {
        const settingsObj = settingDoc.settings instanceof Map ? Object.fromEntries(settingDoc.settings) : settingDoc.settings;
        config = {
          provider: settingsObj.provider, // 'TwilioWhatsApp'
          apiKey: decrypt(settingsObj.apiKey),
          senderId: settingsObj.senderId,
          extraConfig: settingsObj.extraConfig
        };
      }
    }

    if (config && config.apiKey && config.provider) {
      const otp = variables.OTP || '';
      console.log(`[WhatsApp Gateway] Sending real WhatsApp via ${config.provider} to ${recipient}...`);

      if (config.provider === 'TwilioWhatsApp') {
        try {
          const accountSid = config.apiKey;
          const authToken = config.extraConfig;
          const fromNumber = config.senderId.startsWith('whatsapp:') ? config.senderId : `whatsapp:${config.senderId}`;
          const toNumber = recipient.startsWith('whatsapp:') ? recipient : `whatsapp:${recipient}`;

          const authHeader = 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64');
          const bodyParams = new URLSearchParams({
            From: fromNumber,
            To: toNumber,
            Body: `Your PathoPro LIMS OTP is: ${otp}. Expires in 10 minutes.`
          });

          const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
            method: 'POST',
            headers: {
              'Authorization': authHeader,
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: bodyParams.toString()
          });
          const result = await res.json();
          if (!res.ok) {
            throw new Error(result.message || 'Twilio WhatsApp transmission error.');
          }
          console.log(`[WhatsApp Gateway] Twilio WhatsApp success:`, result.sid);
          return;
        } catch (err) {
          console.error(`[WhatsApp Gateway] Twilio WhatsApp error:`, err.message);
          throw err;
        }
      }
    }

    console.log(`[WhatsApp API Log] (lab: ${this.labId}) Dispatching Mock OTP [${variables.OTP}] via WhatsApp Business to ${recipient}`);
    await new Promise(resolve => setTimeout(resolve, 300));
  }
}

class PushProvider {
  async send(params) { throw new Error("Method 'send' not implemented."); }
}

class MockPushProvider extends PushProvider {
  constructor(labId) {
    super();
    this.labId = labId;
  }
  async send(params) {
    const { recipient } = params;
    console.log(`[Push Notification Log] (lab: ${this.labId}) Triggering Firebase push alert for ${recipient}`);
    await new Promise(resolve => setTimeout(resolve, 300));
  }
}
// -------------------------------------------------------------
// PROVIDER FACTORY CLASS
// -------------------------------------------------------------
class NotificationServiceFactory {
  static getProvider(channel, labId) {
    switch (channel) {
      case 'Email':
        return new SMTPEmailProvider(labId);
      case 'SMS':
        return new MockSMSProvider(labId);
      case 'WhatsApp':
        return new MockWhatsAppProvider(labId);
      case 'Push':
        return new MockPushProvider(labId);
      default:
        throw new Error(`Unsupported notification channel: ${channel}`);
    }
  }
}

// -------------------------------------------------------------
// QUEUE WORKER IMPLEMENTATION
// -------------------------------------------------------------
async function notificationQueueWorker(task) {
  const { channel, template, recipient, variables, labId, userId, language } = task.payload;

  // 1. Instanciate provider
  const provider = NotificationServiceFactory.getProvider(channel, labId);

  // 2. Deliver
  await provider.send({
    template,
    recipient,
    variables,
    language,
    userId
  });

  // 3. Write real-time In-App Notification alert if applicable
  if (userId && (template === 'password-changed' || template === 'welcome' || template === 'report-ready')) {
    const notificationId = await getNextSequenceValue('IAN');
    let title = 'Notification';
    let message = 'New Alert';

    if (template === 'password-changed') {
      title = 'Security Alert: Password Changed';
      message = 'Your password has been changed successfully. If you did not do this, contact admin.';
    } else if (template === 'welcome') {
      title = 'Welcome to PathoPro!';
      message = 'Your portal account settings have been configured successfully.';
    } else if (template === 'report-ready') {
      title = 'Diagnostic Report Completed';
      message = `Test Report ${variables.ReportId || ''} is complete and ready for verified download.`;
    }

    const inApp = new InAppNotification({
      _id: notificationId,
      userId,
      labId,
      title,
      message,
      category: template === 'password-changed' ? 'Security' : 'Info'
    });
    await inApp.save();
  }
}

// Instanciate the singleton Notification Queue instance
const notificationQueue = new SimpleQueue(notificationQueueWorker);

module.exports = {
  NotificationServiceFactory,
  notificationQueue,
  loadSMTP
};

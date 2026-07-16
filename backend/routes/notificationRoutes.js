const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');
const NotificationHistory = require('../models/NotificationHistory');
const InAppNotification = require('../models/InAppNotification');
const { encrypt, decrypt } = require('../utils/cryptoUtils');
const nodemailer = require('nodemailer');
const { notificationQueue, loadSMTP } = require('../services/notificationService');
const { protect, superAdminOnly } = require('../middleware/auth');

// Helper to standardise responses
function sendResponse(res, status, success, message, data = null, errors = null) {
  return res.status(status).json({
    success,
    message,
    data,
    errors,
    timestamp: new Date().toISOString()
  });
}
// -------------------------------------------------------------
// 1. LAB ADMIN SMTP CONFIGURATION ENDPOINTS
// -------------------------------------------------------------

// GET /api/tenant/settings/smtp - Retrieve custom SMTP configuration (censored)
router.get('/settings/smtp', protect, async (req, res) => {
  try {
    const labId = req.user.labId;
    if (!labId) {
      return sendResponse(res, 400, false, 'SMTP configuration is only available for Laboratory accounts.');
    }

    const settingDoc = await Setting.findOne({ labId, type: 'SMTP' });
    if (!settingDoc) {
      return sendResponse(res, 200, true, 'No SMTP settings configured.', { mode: 'Platform' });
    }
    // Convert map to plain object
    const settingsObj = settingDoc.settings instanceof Map ? Object.fromEntries(settingDoc.settings) : settingDoc.settings;
    
    // Censor password
    const maskedSettings = {
      ...settingsObj,
      mode: settingsObj.mode || 'Custom',
      password: settingsObj.password ? '••••••••' : ''
    };
    return sendResponse(res, 200, true, 'SMTP settings retrieved successfully.', maskedSettings);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/settings/smtp - Create or update custom SMTP configuration (encrypted)
router.post('/settings/smtp', protect, async (req, res) => {
  const { mode = 'Custom', preset, host, port, username, password, senderEmail, senderName, secure } = req.body;

  const labId = req.user.labId;
  if (!labId) {
    return sendResponse(res, 400, false, 'SMTP configuration is only available for Laboratory accounts.');
  }

  try {
    const existingDoc = await Setting.findOne({ labId, type: 'SMTP' });
    const existingObj = existingDoc && existingDoc.settings 
      ? (existingDoc.settings instanceof Map ? Object.fromEntries(existingDoc.settings) : existingDoc.settings) 
      : {};

    if (mode === 'Platform') {
      const settingsData = {
        ...existingObj,
        mode: 'Platform'
      };

      await Setting.findOneAndUpdate(
        { labId, type: 'SMTP' },
        { $set: { settings: settingsData } },
        { new: true, upsert: true }
      );

      return sendResponse(res, 200, true, 'SMTP mode updated to Platform successfully.', {
        mode: 'Platform'
      });
    }

    // mode is 'Custom'
    if (!host || !port || !username || !senderEmail || !senderName) {
      return sendResponse(res, 400, false, 'Host, Port, Username, Sender Email, and Sender Name are required for Custom SMTP mode.');
    }

    // Load existing settings if any to preserve password if passed as masked
    let finalPassword = password;
    if (existingObj.password) {
      if (password === '••••••••' || !password) {
        finalPassword = existingObj.password; // Retain encrypted password
      } else {
        finalPassword = encrypt(password); // Encrypt new password
      }
    } else {
      finalPassword = encrypt(password || '');
    }

    let decryptedPassword = password;
    if (password === '••••••••' || !password) {
      if (existingObj.password) {
        decryptedPassword = decrypt(existingObj.password);
      }
    }

    const testTransporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: secure === true || secure === 'true',
      auth: {
        user: username,
        pass: decryptedPassword
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    try {
      await testTransporter.verify();
    } catch (verifyErr) {
      return sendResponse(res, 422, false, 'SMTP Connection Verification Failed: ' + verifyErr.message);
    }

    const settingsData = {
      mode: 'Custom',
      preset: preset || 'Custom',
      host,
      port: Number(port),
      username,
      password: finalPassword,
      senderEmail,
      senderName,
      secure: secure === true || secure === 'true'
    };

    await Setting.findOneAndUpdate(
      { labId, type: 'SMTP' },
      { $set: { settings: settingsData } },
      { new: true, upsert: true }
    );

    return sendResponse(res, 200, true, 'Custom SMTP settings updated successfully.', {
      ...settingsData,
      password: '••••••••'
    });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});
// GET /api/tenant/settings/sms - Retrieve custom SMS configuration (censored)
router.get('/settings/sms', protect, async (req, res) => {
  try {
    const labId = req.user.labId;
    if (!labId) {
      return sendResponse(res, 400, false, 'SMS configuration is only available for Laboratory accounts.');
    }

    const settingDoc = await Setting.findOne({ labId, type: 'SMS' });
    if (!settingDoc) {
      return sendResponse(res, 200, true, 'No SMS settings configured.', {});
    }

    const settingsObj = settingDoc.settings instanceof Map ? Object.fromEntries(settingDoc.settings) : settingDoc.settings;
    const maskedSettings = {
      ...settingsObj,
      apiKey: settingsObj.apiKey ? '••••••••' : '',
      extraConfig: settingsObj.extraConfig ? '••••••••' : ''
    };

    return sendResponse(res, 200, true, 'SMS settings retrieved successfully.', maskedSettings);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/settings/sms - Create or update custom SMS configuration (encrypted)
router.post('/settings/sms', protect, async (req, res) => {
  const { provider, apiKey, senderId, extraConfig } = req.body;

  if (!provider || !apiKey || !senderId) {
    return sendResponse(res, 400, false, 'Provider, API Key/SID, and Sender ID/Phone are required.');
  }

  try {
    const labId = req.user.labId;
    if (!labId) {
      return sendResponse(res, 400, false, 'SMS configuration is only available for Laboratory accounts.');
    }

    let finalApiKey = apiKey;
    let finalExtra = extraConfig;
    const existingDoc = await Setting.findOne({ labId, type: 'SMS' });
    if (existingDoc && existingDoc.settings) {
      const existingObj = existingDoc.settings instanceof Map ? Object.fromEntries(existingDoc.settings) : existingDoc.settings;
      if (apiKey === '••••••••' || !apiKey) {
        finalApiKey = existingObj.apiKey;
      } else {
        finalApiKey = encrypt(apiKey);
      }

      if (extraConfig === '••••••••' || !extraConfig) {
        finalExtra = existingObj.extraConfig;
      } else if (extraConfig) {
        finalExtra = encrypt(extraConfig);
      }
    } else {
      finalApiKey = encrypt(apiKey || '');
      finalExtra = extraConfig ? encrypt(extraConfig) : '';
    }

    const settingsData = {
      provider,
      apiKey: finalApiKey,
      senderId,
      extraConfig: finalExtra
    };

    await Setting.findOneAndUpdate(
      { labId, type: 'SMS' },
      { $set: { settings: settingsData } },
      { new: true, upsert: true }
    );

    return sendResponse(res, 200, true, 'SMS settings updated successfully.', {
      ...settingsData,
      apiKey: '••••••••',
      extraConfig: settingsData.extraConfig ? '••••••••' : ''
    });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// GET /api/tenant/settings/whatsapp - Retrieve custom WhatsApp configuration (censored)
router.get('/settings/whatsapp', protect, async (req, res) => {
  try {
    const labId = req.user.labId;
    if (!labId) {
      return sendResponse(res, 400, false, 'WhatsApp configuration is only available for Laboratory accounts.');
    }

    const settingDoc = await Setting.findOne({ labId, type: 'WhatsApp' });
    if (!settingDoc) {
      return sendResponse(res, 200, true, 'No WhatsApp settings configured.', {});
    }

    const settingsObj = settingDoc.settings instanceof Map ? Object.fromEntries(settingDoc.settings) : settingDoc.settings;
    const maskedSettings = {
      ...settingsObj,
      apiKey: settingsObj.apiKey ? '••••••••' : '',
      extraConfig: settingsObj.extraConfig ? '••••••••' : ''
    };

    return sendResponse(res, 200, true, 'WhatsApp settings retrieved successfully.', maskedSettings);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/settings/whatsapp - Create or update custom WhatsApp configuration (encrypted)
router.post('/settings/whatsapp', protect, async (req, res) => {
  const { provider, apiKey, senderId, extraConfig } = req.body;

  if (!provider || !apiKey || !senderId) {
    return sendResponse(res, 400, false, 'Provider, API Key/SID, and Sender ID/Phone are required.');
  }

  try {
    const labId = req.user.labId;
    if (!labId) {
      return sendResponse(res, 400, false, 'WhatsApp configuration is only available for Laboratory accounts.');
    }

    let finalApiKey = apiKey;
    let finalExtra = extraConfig;
    const existingDoc = await Setting.findOne({ labId, type: 'WhatsApp' });
    if (existingDoc && existingDoc.settings) {
      const existingObj = existingDoc.settings instanceof Map ? Object.fromEntries(existingDoc.settings) : existingDoc.settings;
      if (apiKey === '••••••••' || !apiKey) {
        finalApiKey = existingObj.apiKey;
      } else {
        finalApiKey = encrypt(apiKey);
      }

      if (extraConfig === '••••••••' || !extraConfig) {
        finalExtra = existingObj.extraConfig;
      } else if (extraConfig) {
        finalExtra = encrypt(extraConfig);
      }
    } else {
      finalApiKey = encrypt(apiKey || '');
      finalExtra = extraConfig ? encrypt(extraConfig) : '';
    }

    const settingsData = {
      provider,
      apiKey: finalApiKey,
      senderId,
      extraConfig: finalExtra
    };

    await Setting.findOneAndUpdate(
      { labId, type: 'WhatsApp' },
      { $set: { settings: settingsData } },
      { new: true, upsert: true }
    );

    return sendResponse(res, 200, true, 'WhatsApp settings updated successfully.', {
      ...settingsData,
      apiKey: '••••••••',
      extraConfig: settingsData.extraConfig ? '••••••••' : ''
    });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/settings/smtp/verify - Verify SMTP connection without sending email
router.post('/settings/smtp/verify', protect, async (req, res) => {
  const { host, port, username, password, secure } = req.body;

  if (!host || !port || !username) {
    return sendResponse(res, 400, false, 'Host, Port, and Username are required for verification.');
  }

  try {
    const labId = req.user.labId;
    let finalPassword = password;

    if (password === '••••••••' || !password) {
      const existingDoc = await Setting.findOne({ labId, type: 'SMTP' });
      if (existingDoc && existingDoc.settings) {
        const existingObj = existingDoc.settings instanceof Map ? Object.fromEntries(existingDoc.settings) : existingDoc.settings;
        finalPassword = decrypt(existingObj.password);
      }
    }

    const transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: secure === true || secure === 'true',
      auth: {
        user: username,
        pass: finalPassword
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    await transporter.verify();
    return sendResponse(res, 200, true, 'SMTP connection verification succeeded! Credentials are valid.');
  } catch (error) {
    return sendResponse(res, 500, false, 'SMTP Connection Failed: ' + error.message);
  }
});

// POST /api/tenant/settings/smtp/reset - Clear SMTP settings
router.post('/settings/smtp/reset', protect, async (req, res) => {
  try {
    const labId = req.user.labId;
    await Setting.deleteOne({ labId, type: 'SMTP' });
    return sendResponse(res, 200, true, 'SMTP configuration has been reset.');
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/settings/smtp/test - Send verification test email using settings
router.post('/settings/smtp/test', protect, async (req, res) => {
  const { testEmailRecipient } = req.body;
  const targetRecipient = testEmailRecipient || req.user.email;

  if (!targetRecipient) {
    return sendResponse(res, 400, false, 'Please specify recipient email address for testing.');
  }

  try {
    const labId = req.user.labId;

    // Check if SMTP is configured (either lab-level custom or global platform)
    const smtpConfig = await loadSMTP(labId);
    if (smtpConfig.mode === 'PlatformEnv') {
      return sendResponse(res, 400, false, "SMTP is not configured. Please configure it in Laboratory Settings.");
    }
    
    const taskId = await notificationQueue.add('TestEmail', {
      userId: req.user._id,
      labId,
      channel: 'Email',
      template: 'welcome',
      recipient: targetRecipient,
      language: req.user.languagePreference || 'en',
      ipAddress: req.ip,
      variables: {
        LabName: 'LIMS SMTP Verification Service',
        UserName: req.user.name
      }
    });
    return sendResponse(res, 200, true, 'SMTP verification test email queued in background worker.', { taskId });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// -------------------------------------------------------------
// 2. NOTIFICATION HISTORY LOGS ENDPOINTS
// -------------------------------------------------------------
// GET /api/tenant/notification/history - Fetch notification logs
router.get('/notification/history', protect, async (req, res) => {
  try {
    const labId = req.user.labId;
    const filter = labId ? { labId } : {}; // Super Admin sees all

    const logs = await NotificationHistory.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    return sendResponse(res, 200, true, 'Notification logs retrieved successfully.', logs);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/notification/retry/:id - Force retry a failed notification
router.post('/notification/retry/:id', protect, async (req, res) => {
  const { id } = req.params;

  try {
    const log = await NotificationHistory.findById(id);
    if (!log) {
      return sendResponse(res, 404, false, 'Notification log record not found.');
    }

    // Reset status and retry count
    log.status = 'Pending';
    log.retryCount = 0;
    log.failedReason = '';
    await log.save();

    // Re-push to SimpleQueue
    const task = {
      id: log._id,
      taskName: 'RetryNotification',
      payload: {
        userId: log.userId,
        labId: log.labId,
        channel: log.channel,
        template: log.template,
        recipient: log.recipient,
        ipAddress: req.ip,
        variables: {
          LabName: 'LIMS System Recovery',
          UserName: 'User',
          OTP: '123456' // Safe fallback
        }
      },
      historyRecord: log
    };

    notificationQueue.queue.push(task);
    notificationQueue.processNext();

    return sendResponse(res, 200, true, 'Notification scheduled for immediate retry.', log);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// -------------------------------------------------------------
// 3. PLATFORM GLOBAL NOTIFICATION STATISTICS (SUPER ADMIN)
// -------------------------------------------------------------

// GET /api/superadmin/notifications/stats - Global statistics widgets
router.get('/superadmin/notifications/stats', protect, superAdminOnly, async (req, res) => {
  try {
    const total = await NotificationHistory.countDocuments();
    const sent = await NotificationHistory.countDocuments({ status: 'Sent' });
    const failed = await NotificationHistory.countDocuments({ status: 'Failed' });
    const pending = await NotificationHistory.countDocuments({ status: 'Pending' });
    
    // Count retries: count documents where retryCount > 0
    const retries = await NotificationHistory.countDocuments({ retryCount: { $gt: 0 } });

    // Active Queue size
    const queueStats = notificationQueue.getStats();

    return sendResponse(res, 200, true, 'Platform global notification statistics retrieved.', {
      total,
      sent,
      failed,
      pending,
      retries,
      queueSize: queueStats.pending,
      queueWorking: queueStats.working
    });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// -------------------------------------------------------------
// 4. IN-APP FEED NOTIFICATION ENDPOINTS
// -------------------------------------------------------------

// GET /api/tenant/notifications/inapp - Fetch header notifications
router.get('/notifications/inapp', protect, async (req, res) => {
  try {
    const inAppLogs = await InAppNotification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    return sendResponse(res, 200, true, 'In-app feed notifications loaded.', inAppLogs);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/notifications/inapp/read - Mark all as read
router.post('/notifications/inapp/read', protect, async (req, res) => {
  try {
    await InAppNotification.updateMany({ userId: req.user._id }, { $set: { read: true } });
    return sendResponse(res, 200, true, 'Notifications successfully marked as read.');
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

module.exports = router;

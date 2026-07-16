const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Laboratory = require('../models/Laboratory');
const SessionLog = require('../models/SessionLog');
const Counter = require('../models/Counter');
const AuditLog = require('../models/AuditLog');
const { protect } = require('../middleware/auth');
const { notificationQueue } = require('../services/notificationService');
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

// Atomically fetch sequential ID padded to 6 digits
async function getNextSequenceValue(sequenceName) {
  const counterDoc = await Counter.findOneAndUpdate(
    { _id: sequenceName },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${sequenceName}${String(counterDoc.seq).padStart(6, '0')}`;
}

// Helper to parse User Agent details
function parseUserAgent(ua) {
  let browser = 'Unknown Browser';
  let os = 'Unknown OS';
  let device = 'Desktop';

  if (!ua) return { browser, os, device };

  // Browser Match
  if (ua.includes('Firefox')) browser = 'Mozilla Firefox';
  else if (ua.includes('Chrome')) browser = 'Google Chrome';
  else if (ua.includes('Safari')) browser = 'Apple Safari';
  else if (ua.includes('Edge')) browser = 'Microsoft Edge';

  // OS Match
  if (ua.includes('Windows')) os = 'Windows OS';
  else if (ua.includes('Macintosh') || ua.includes('Mac OS')) os = 'Mac OS';
  else if (ua.includes('Linux')) os = 'Linux OS';
  else if (ua.includes('Android')) os = 'Android OS';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

  // Device type
  if (/Mobile|Android|iPhone|iPad/i.test(ua)) {
    device = ua.includes('iPad') ? 'Tablet' : 'Mobile Phone';
  }

  return { browser, os, device };
}

// POST /api/auth/login - Production-ready login with Email or Mobile
router.post('/login', async (req, res) => {
  const { emailOrMobile, password, rememberMe } = req.body;

  if (!emailOrMobile || !password) {
    return sendResponse(res, 400, false, 'Please fill in both email/mobile and password fields.');
  }

  try {
    const loginKey = emailOrMobile.trim().toLowerCase();
    
    // Find user by either email, mobile, or username
    const user = await User.findOne({ 
      $or: [
        { email: loginKey },
        { mobile: emailOrMobile.trim() },
        { username: emailOrMobile.trim() }
      ]
    });

    if (!user) {
      // Record generic failed login audit log
      await new AuditLog({
        action: 'Failed Login',
        ip: req.ip || '127.0.0.1',
        browser: parseUserAgent(req.headers['user-agent']).browser,
        details: `Failed login attempt: User not found for '${emailOrMobile}'`
      }).save();

      return sendResponse(res, 401, false, 'Invalid Credentials');
    }

    // 1. Account Lockout checks
    if (user.lockUntil && user.lockUntil > new Date()) {
      const remainingMins = Math.ceil((user.lockUntil - new Date()) / 60000);
      return sendResponse(res, 403, false, `This account is locked due to multiple failed login attempts. Try again in ${remainingMins} minutes.`, null, 'Account locked');
    }

    // Compare passwords
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      // Increment failed attempts
      user.failedLoginAttempts += 1;
      let isLocked = false;
      
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes lockout
        user.lockReason = 'Too many failed login attempts';
        isLocked = true;
      }
      await user.save();

      // Log Failed Login Audit Log
      await new AuditLog({
        userId: user._id,
        labId: user.labId,
        action: 'Failed Login',
        ip: req.ip || '127.0.0.1',
        browser: parseUserAgent(req.headers['user-agent']).browser,
        details: `Password mismatch. Failed attempts count: ${user.failedLoginAttempts}. lockedState: ${isLocked}`
      }).save();

      if (isLocked) {
        return sendResponse(res, 403, false, 'Account locked! Too many failed login attempts. Account is disabled for 15 minutes.', null, 'Account locked');
      } else {
        return sendResponse(res, 401, false, `Invalid Credentials. ${5 - user.failedLoginAttempts} attempts remaining.`);
      }
    }

    // Verify Active User State
    if (!user.active) {
      return sendResponse(res, 403, false, 'Your user credentials have been suspended.');
    }

    // 2. Successful Login: Reset lockout states
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lockReason = null;
    await user.save();

    // 3. Track active session log (IP, Browser, OS, Device)
    const uaInfo = parseUserAgent(req.headers['user-agent']);
    const sessionId = await getNextSequenceValue('SES');

    const sessionLog = new SessionLog({
      _id: sessionId,
      userId: user._id,
      labId: user.labId || 'SYSTEM',
      ipAddress: req.ip || '127.0.0.1',
      browser: uaInfo.browser,
      os: uaInfo.os,
      device: uaInfo.device,
      active: true
    });
    await sessionLog.save();

    // Fetch Laboratory profile to assess wizard completed state
    let profileCompleted = true;
    let labInfo = null;
    if (user.labId) {
      const lab = await Laboratory.findById(user.labId);
      if (lab) {
        profileCompleted = lab.profileCompleted;
        labInfo = lab;
      }
    }

    // Sign JWT token
    const tokenExpiry = rememberMe ? '30d' : '24h';
    const token = jwt.sign(
      { id: user._id, role: user.role, labId: user.labId, sessionId: sessionLog._id, tokenVersion: user.tokenVersion },
      process.env.JWT_SECRET,
      { expiresIn: tokenExpiry }
    );

    // Save Login Audit Log
    await new AuditLog({
      userId: user._id,
      labId: user.labId,
      action: 'Login',
      ip: req.ip || '127.0.0.1',
      browser: uaInfo.browser,
      details: `Successful login session created: ${sessionId}`
    }).save();

    res.json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          username: user.username,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          lab: labInfo,
          branchId: user.branchId,
          profileCompleted
        }
      },
      errors: null,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});
// POST /api/auth/forgot-password - Secure 6-digit OTP generator
router.post('/forgot-password', async (req, res) => {
  const { emailOrMobile, channel } = req.body;

  console.log(`[DEBUG] [Forgot Password] Step 1: Request received for ${emailOrMobile} (channel: ${channel || 'Email'})`);

  if (!emailOrMobile) {
    console.error(`[DEBUG] [Forgot Password] Failed: Missing emailOrMobile field.`);
    return sendResponse(res, 400, false, 'Please specify registered email address or mobile number.');
  }

  try {
    const searchKey = emailOrMobile.trim().toLowerCase();
    const user = await User.findOne({
      $or: [
        { email: searchKey },
        { mobile: emailOrMobile.trim() },
        { username: emailOrMobile.trim() }
      ]
    });

    if (!user) {
      console.warn(`[DEBUG] [Forgot Password] Failed: User not found for ${emailOrMobile}`);
      return sendResponse(res, 404, false, 'No registered user matches this identity.');
    }

    console.log(`[DEBUG] [Forgot Password] Step 2: Found user ${user.name} (labId: ${user.labId})`);

    // Generate random 6-digit OTP
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    console.log(`[DEBUG] [Forgot Password] Step 3: Generated 6-digit OTP code.`);

    // Hash OTP before storing
    const salt = await bcrypt.genSalt(10);
    const hashedOtp = await bcrypt.hash(otpCode, salt);
    
    user.resetPasswordOTP = hashedOtp;
    user.resetPasswordOTPExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    user.resetPasswordAttempts = 0;
    await user.save();
    console.log(`[DEBUG] [Forgot Password] Step 4: Saved hashed OTP and expiry to user document.`);

    // Log Password Reset request in audits
    await new AuditLog({
      userId: user._id,
      labId: user.labId,
      action: 'Password Reset',
      ip: req.ip || '127.0.0.1',
      details: `Requested forgot password verification OTP code via ${channel || 'Email'}.`
    }).save();
    console.log(`[DEBUG] [Forgot Password] Step 5: Created audit log entry.`);

    // Queue transmission task asynchronously
    const selectedChannel = channel || 'Email';
    
    // Fetch lab name
    let labName = 'PathoPro Portal';
    if (user.labId) {
      const lab = await Laboratory.findById(user.labId);
      if (lab) labName = lab.name;
    }

    console.log(`[DEBUG] [Forgot Password] Step 6: Queueing task SendOTP for recipient.`);
    await notificationQueue.add('SendOTP', {
      userId: user._id,
      labId: user.labId,
      channel: selectedChannel,
      template: 'forgot-password',
      recipient: (selectedChannel === 'SMS' || selectedChannel === 'WhatsApp') ? user.mobile : user.email,
      language: user.languagePreference || 'en',
      ipAddress: req.ip,
      variables: {
        LabName: labName,
        UserName: user.name,
        OTP: otpCode
      }
    });

    console.log(`[DEBUG] [Forgot Password] Step 7: SendOTP task queued successfully. Returning success.`);
    // Expose OTP only if Developer Mode is enabled
    const devMode = process.env.DEVELOPER_MODE === 'true';
    return sendResponse(res, 200, true, `Verification OTP code sent successfully via ${selectedChannel}.`, {
      otp: devMode ? otpCode : null
    });

  } catch (error) {
    console.error(`[DEBUG] [Forgot Password] Failed: ${error.message}`);
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/auth/reset-password - Verify OTP & update user credentials
router.post('/reset-password', async (req, res) => {
  const { emailOrMobile, otp, newPassword } = req.body;
  if (!emailOrMobile || !otp || !newPassword) {
    return sendResponse(res, 400, false, 'Verification OTP, email/mobile and new password are required.');
  }

  try {
    const searchKey = emailOrMobile.trim().toLowerCase();
    const user = await User.findOne({
      $or: [
        { email: searchKey },
        { mobile: emailOrMobile.trim() },
        { username: emailOrMobile.trim() }
      ]
    });

    if (!user) {
      return sendResponse(res, 404, false, 'User profile not found.');
    }

    // Check lockout limit
    if (user.resetPasswordAttempts >= 5) {
      user.resetPasswordOTP = null;
      user.resetPasswordOTPExpires = null;
      user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      user.lockReason = 'Exceeded OTP verification limit';
      await user.save();

      return sendResponse(res, 403, false, 'OTP code locked! Exceeded 5 failed verification attempts. Account disabled for 15 minutes.', null, 'OTP locked');
    }

    // Check expiration
    if (!user.resetPasswordOTPExpires || user.resetPasswordOTPExpires < new Date()) {
      return sendResponse(res, 400, false, 'OTP has expired. Please request a new one.');
    }

    // Compare OTP code hash
    const isMatch = await bcrypt.compare(otp, user.resetPasswordOTP);
    if (!isMatch) {
      user.resetPasswordAttempts += 1;
      await user.save();
      return sendResponse(res, 400, false, `Invalid OTP code. ${5 - user.resetPasswordAttempts} attempts remaining.`);
    }

    // Enforce Password validation policy
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return sendResponse(res, 422, false, 'Password must be at least 8 characters long, contain 1 uppercase, 1 lowercase, 1 digit, and 1 special symbol.');
    }

    // Update password
    user.password = newPassword; // Hashing runs automatically via pre-save hooks
    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpires = null;
    user.resetPasswordAttempts = 0;
    user.tokenVersion += 1;
    await user.save();

    // Log Password Reset success in Audits
    await new AuditLog({
      userId: user._id,
      labId: user.labId,
      action: 'Password Reset',
      ip: req.ip || '127.0.0.1',
      details: 'Password reset successfully completed. All previous tokens invalidated.'
    }).save();

    // Terminate existing sessions
    await SessionLog.updateMany({ userId: user._id }, { $set: { active: false } });

    // Fetch lab name
    let labName = 'PathoPro Portal';
    if (user.labId) {
      const lab = await Laboratory.findById(user.labId);
      if (lab) labName = lab.name;
    }

    // Queue security changed alert email
    await notificationQueue.add('PasswordChanged', {
      userId: user._id,
      labId: user.labId,
      channel: 'Email',
      template: 'password-changed',
      recipient: user.email,
      language: user.languagePreference || 'en',
      ipAddress: req.ip,
      variables: {
        LabName: labName,
        UserName: user.name,
        ChangeTime: new Date().toLocaleString()
      }
    });
    return sendResponse(res, 200, true, 'Your password has been successfully reset! Please login.');
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});// POST /api/auth/logout - Terminate current session
router.post('/logout', protect, async (req, res) => {
  try {
    // Invalidate current session
    await SessionLog.findOneAndUpdate(
      { _id: req.sessionId },
      { $set: { active: false } }
    );

    // Save Logout Audit Log
    await new AuditLog({
      userId: req.user._id,
      labId: req.user.labId,
      action: 'Logout',
      ip: req.ip || '127.0.0.1',
      details: `Logged out single device session ID: ${req.sessionId}`
    }).save();

    sendResponse(res, 200, true, 'Logged out successfully.');
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/auth/logout-all - Invalidate all devices sessions
router.post('/logout-all', protect, async (req, res) => {
  try {
    // 1. Invalidate all user sessions
    await SessionLog.updateMany(
      { userId: req.user._id },
      { $set: { active: false } }
    );

    // 2. Increment user tokenVersion to immediately drop active JWTs
    req.user.tokenVersion += 1;
    await req.user.save();

    // Save Logout All Devices audit log
    await new AuditLog({
      userId: req.user._id,
      labId: req.user.labId,
      action: 'Logout',
      ip: req.ip || '127.0.0.1',
      details: 'Logged out all active devices sessions.'
    }).save();

    sendResponse(res, 200, true, 'Logged out successfully from all active devices.');
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/auth/logout-device/:sessId - Terminate specific session
router.post('/logout-device/:sessId', protect, async (req, res) => {
  try {
    // Terminate session log
    const sessionToRevoke = await SessionLog.findOneAndUpdate(
      { _id: req.params.sessId, userId: req.user._id },
      { $set: { active: false } },
      { new: true }
    );

    if (!sessionToRevoke) {
      return sendResponse(res, 404, false, 'Specified session log not found.');
    }

    sendResponse(res, 200, true, 'Device session terminated successfully.');
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// GET /api/auth/active-devices - View active session logs
router.get('/active-devices', protect, async (req, res) => {
  try {
    const activeSessions = await SessionLog.find({ 
      userId: req.user._id,
      active: true
    }).sort({ updatedAt: -1 });

    sendResponse(res, 200, true, 'Active sessions list fetched.', activeSessions);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/auth/verify-email - Developer Mode email token verification handler
router.post('/verify-email', async (req, res) => {
  const { token } = req.body;
  if (!token) {
    return sendResponse(res, 400, false, 'Verification token is required.');
  }

  try {
    const user = await User.findOne({ emailVerificationToken: token });
    if (!user) {
      return sendResponse(res, 400, false, 'Invalid or expired email verification token.');
    }

    user.emailVerified = true;
    user.emailVerificationToken = null;
    await user.save();

    return sendResponse(res, 200, true, 'Email address successfully verified!');
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

module.exports = router;

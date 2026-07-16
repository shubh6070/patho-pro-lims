const express = require('express');
const router = express.Router();
const Laboratory = require('../models/Laboratory');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Sample = require('../models/Sample');
const Plan = require('../models/Plan');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const Setting = require('../models/Setting');
const { encrypt, decrypt } = require('../utils/cryptoUtils');
const nodemailer = require('nodemailer');
const { protect, superAdminOnly } = require('../middleware/auth');
// Apply protection to all endpoints in this router
router.use(protect);
router.use(superAdminOnly);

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

// GET /api/superadmin/dashboard - Gather SaaS statistics
router.get('/dashboard', async (req, res) => {
  try {
    const totalLabs = await Laboratory.countDocuments({});
    const trialLabs = await Laboratory.countDocuments({ subscriptionStatus: 'Trial' });
    const activeLabs = await Laboratory.countDocuments({ subscriptionStatus: 'Active' });
    const expiredLabs = await Laboratory.countDocuments({ subscriptionStatus: 'Expired' });
    const suspendedLabs = await Laboratory.countDocuments({ subscriptionStatus: 'Suspended' });
    
    // Revenue calculations
    const sales = await Transaction.find({ paymentStatus: 'Success' });
    const totalRevenue = sales.reduce((acc, tx) => acc + tx.amount, 0);

    const upcomingExpirations = await Laboratory.find({
      subscriptionStatus: 'Active',
      subscriptionExpiryDate: { 
        $gte: new Date(), 
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Expiry in 7 days
      }
    });

    sendResponse(res, 200, true, 'SaaS stats gathered successfully.', {
      totalLabs,
      trialLabs,
      activeLabs,
      expiredLabs,
      suspendedLabs,
      totalRevenue,
      upcomingExpirations: upcomingExpirations.length
    });
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// GET /api/superadmin/labs - List all laboratories
router.get('/labs', async (req, res) => {
  try {
    const labs = await Laboratory.find({}).populate('currentPlanId');
    sendResponse(res, 200, true, 'Laboratories list fetched.', labs);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/superadmin/labs/:id/extend-trial - Extend a laboratory's trial expiry
router.post('/labs/:id/extend-trial', async (req, res) => {
  const { days } = req.body;
  if (!days || isNaN(days)) {
    return sendResponse(res, 400, false, 'Please specify the number of days to extend.');
  }

  try {
    const lab = await Laboratory.findById(req.params.id);
    if (!lab) {
      return sendResponse(res, 404, false, 'Laboratory not found.');
    }

    let startTrial = new Date();
    // If the trial hasn't expired yet, extend it from the current expiry date
    if (lab.trialExpiryDate && new Date(lab.trialExpiryDate) > new Date()) {
      startTrial = new Date(lab.trialExpiryDate);
    }

    const extendedExpiry = new Date(startTrial);
    extendedExpiry.setDate(extendedExpiry.getDate() + parseInt(days));

    lab.trialExpiryDate = extendedExpiry;
    // Restore status if it was expired
    if (lab.subscriptionStatus === 'Expired') {
      lab.subscriptionStatus = 'Trial';
      lab.active = true;
    }
    await lab.save();

    // Log superadmin action
    await new AuditLog({
      userId: req.user._id,
      labId: lab._id,
      action: 'Profile Update',
      ip: req.ip || '127.0.0.1',
      details: `Extended laboratory trial by ${days} days.`
    }).save();

    sendResponse(res, 200, true, `Trial successfully extended by ${days} days. New trial expiry: ${extendedExpiry.toISOString().split('T')[0]}.`, lab);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/superadmin/labs/:id/toggle-status - Suspend or Resume a Laboratory
router.post('/labs/:id/toggle-status', async (req, res) => {
  const { action } = req.body; // 'Suspend' or 'Resume'

  try {
    const lab = await Laboratory.findById(req.params.id);
    if (!lab) {
      return sendResponse(res, 404, false, 'Laboratory not found.');
    }

    if (action === 'Suspend') {
      lab.subscriptionStatus = 'Suspended';
      lab.active = false;
      await lab.save();

      await new AuditLog({
        userId: req.user._id,
        labId: lab._id,
        action: 'Profile Update',
        ip: req.ip || '127.0.0.1',
        details: 'Suspended laboratory operations.'
      }).save();

      sendResponse(res, 200, true, 'Laboratory suspended successfully.', lab);
    } else if (action === 'Resume') {
      // Determine what status to restore (Trial, Active, or Expired)
      const now = new Date();
      if (lab.subscriptionExpiryDate && now <= new Date(lab.subscriptionExpiryDate)) {
        lab.subscriptionStatus = 'Active';
        lab.active = true;
      } else if (lab.trialExpiryDate && now <= new Date(lab.trialExpiryDate)) {
        lab.subscriptionStatus = 'Trial';
        lab.active = true;
      } else {
        lab.subscriptionStatus = 'Expired';
        lab.active = false;
      }
      await lab.save();

      await new AuditLog({
        userId: req.user._id,
        labId: lab._id,
        action: 'Profile Update',
        ip: req.ip || '127.0.0.1',
        details: 'Resumed laboratory operations.'
      }).save();

      sendResponse(res, 200, true, 'Laboratory resumed successfully.', lab);
    } else {
      sendResponse(res, 400, false, 'Invalid action. Must be Suspend or Resume.');
    }
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/superadmin/labs/:id/change-plan - Force override a subscription plan
router.post('/labs/:id/change-plan', async (req, res) => {
  const { planId } = req.body;

  try {
    const lab = await Laboratory.findById(req.params.id);
    if (!lab) {
      return sendResponse(res, 404, false, 'Laboratory not found.');
    }

    const plan = await Plan.findById(planId);
    if (!plan) {
      return sendResponse(res, 404, false, 'Plan not found.');
    }

    const extendedExpiry = new Date();
    extendedExpiry.setMonth(extendedExpiry.getMonth() + plan.durationMonths);

    lab.subscriptionStatus = 'Active';
    lab.active = true;
    lab.subscriptionPlan = plan.name;
    lab.subscriptionExpiryDate = extendedExpiry;
    lab.currentPlanId = plan._id;
    await lab.save();

    await new AuditLog({
      userId: req.user._id,
      labId: lab._id,
      action: 'Profile Update',
      ip: req.ip || '127.0.0.1',
      details: `Manual plan override: set subscription to active plan '${plan.name}'`
    }).save();

    sendResponse(res, 200, true, `Plan overridden successfully. Status set to Active until ${extendedExpiry.toISOString().split('T')[0]}.`, lab);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/superadmin/users/:userId/unlock - Unlock user after lockout
router.post('/users/:userId/unlock', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return sendResponse(res, 404, false, 'User profile not found.');
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lockReason = null;
    await user.save();

    // Log superadmin override action
    await new AuditLog({
      userId: req.user._id,
      labId: user.labId,
      action: 'Profile Update',
      ip: req.ip || '127.0.0.1',
      details: `Super Admin manually unlocked account for user ID: ${user._id} (${user.email})`
    }).save();

    sendResponse(res, 200, true, 'User account unlocked successfully.');
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// DELETE /api/superadmin/labs/:id - Completely delete laboratory and cascade delete references
router.delete('/labs/:id', async (req, res) => {
  try {
    const lab = await Laboratory.findById(req.params.id);
    if (!lab) {
      return sendResponse(res, 404, false, 'Laboratory not found.');
    }

    // Cascading deletes
    await User.deleteMany({ labId: lab._id });
    await Patient.deleteMany({ labId: lab._id });
    await Sample.deleteMany({ labId: lab._id });
    await Transaction.deleteMany({ labId: lab._id });
    await Laboratory.findByIdAndDelete(lab._id);

    sendResponse(res, 200, true, `Laboratory '${lab.name}' and all associated users/patients/samples wiped successfully.`);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// GET /api/superadmin/settings/smtp - Retrieve global Platform SMTP settings
router.get('/settings/smtp', async (req, res) => {
  try {
    const settingDoc = await Setting.findOne({ labId: 'PLATFORM', type: 'SMTP' });
    if (!settingDoc) {
      return sendResponse(res, 200, true, 'No Platform SMTP settings configured.', {});
    }

    const settingsObj = settingDoc.settings instanceof Map ? Object.fromEntries(settingDoc.settings) : settingDoc.settings;
    const maskedSettings = {
      ...settingsObj,
      password: settingsObj.password ? '••••••••' : ''
    };

    return sendResponse(res, 200, true, 'Platform SMTP settings retrieved successfully.', maskedSettings);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/superadmin/settings/smtp - Save global Platform SMTP settings
router.post('/settings/smtp', async (req, res) => {
  const { host, port, username, password, senderEmail, senderName, secure } = req.body;

  if (!host || !port || !username || !senderEmail || !senderName) {
    return sendResponse(res, 400, false, 'Host, Port, Username, Sender Email, and Sender Name are required.');
  }

  try {
    let finalPassword = password;
    const existingDoc = await Setting.findOne({ labId: 'PLATFORM', type: 'SMTP' });
    if (existingDoc && existingDoc.settings) {
      const existingObj = existingDoc.settings instanceof Map ? Object.fromEntries(existingDoc.settings) : existingDoc.settings;
      if (password === '••••••••' || !password) {
        finalPassword = existingObj.password;
      } else {
        finalPassword = encrypt(password);
      }
    } else {
      finalPassword = encrypt(password || '');
    }

    let decryptedPassword = password;
    if (password === '••••••••' || !password) {
      if (existingDoc && existingDoc.settings) {
        const existingObj = existingDoc.settings instanceof Map ? Object.fromEntries(existingDoc.settings) : existingDoc.settings;
        decryptedPassword = decrypt(existingObj.password);
      }
    }

    // Verify connection first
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
      host,
      port: Number(port),
      username,
      password: finalPassword,
      senderEmail,
      senderName,
      secure: secure === true || secure === 'true'
    };

    await Setting.findOneAndUpdate(
      { labId: 'PLATFORM', type: 'SMTP' },
      { $set: { settings: settingsData } },
      { new: true, upsert: true }
    );

    return sendResponse(res, 200, true, 'Platform SMTP settings updated successfully.', {
      ...settingsData,
      password: '••••••••'
    });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

module.exports = router;

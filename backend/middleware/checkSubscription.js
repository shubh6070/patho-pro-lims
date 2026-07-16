const Laboratory = require('../models/Laboratory');

const checkSubscription = async (req, res, next) => {
  // Super Admin can bypass subscription checks
  if (req.user && req.user.role === 'Super Admin') {
    return next();
  }

  const labId = req.user ? req.user.labId : null;
  if (!labId) {
    return res.status(400).json({ success: false, message: 'Laboratory ID not found in user token context.' });
  }

  try {
    const lab = await Laboratory.findById(labId);
    if (!lab) {
      return res.status(404).json({ success: false, message: 'Associated Laboratory not found.' });
    }

    // 1. Check if Suspended
    if (lab.subscriptionStatus === 'Suspended' || !lab.active) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access Denied: Your laboratory account has been suspended by the platform owner.',
        status: 'Suspended' 
      });
    }

    // 2. Check if Cancelled
    if (lab.subscriptionStatus === 'Cancelled') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access Denied: Your laboratory subscription has been cancelled.', 
        status: 'Cancelled' 
      });
    }

    // 3. Evaluate Expiration Dates
    const now = new Date();

    if (lab.subscriptionStatus === 'Trial') {
      if (lab.trialExpiryDate && now > new Date(lab.trialExpiryDate)) {
        lab.subscriptionStatus = 'Expired';
        lab.active = false;
        await lab.save();
        return res.status(403).json({ 
          success: false, 
          message: 'Access Denied: Your 2-day free trial has expired.', 
          expired: true,
          status: 'Expired'
        });
      }
    } else if (lab.subscriptionStatus === 'Active') {
      if (lab.subscriptionExpiryDate && now > new Date(lab.subscriptionExpiryDate)) {
        lab.subscriptionStatus = 'Expired';
        lab.active = false;
        await lab.save();
        return res.status(403).json({ 
          success: false, 
          message: 'Access Denied: Your subscription plan has expired.', 
          expired: true,
          status: 'Expired'
        });
      }
    } else if (lab.subscriptionStatus === 'Expired') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access Denied: Your subscription or trial has expired.', 
        expired: true,
        status: 'Expired'
      });
    }

    // Full access allowed
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Subscription check error: ' + error.message });
  }
};

module.exports = checkSubscription;

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const SessionLog = require('../models/SessionLog');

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

const protect = async (req, res, next) => {
  let token = req.headers.authorization;
  if (token && token.startsWith('Bearer')) {
    try {
      token = token.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 1. Verify User exists and is active
      const user = await User.findById(decoded.id);
      if (!user || !user.active) {
        return sendResponse(res, 401, false, 'Not authorized, user account is inactive or deleted.');
      }

      // 2. Enforce Logout All Devices (Check tokenVersion match)
      if (user.tokenVersion !== decoded.tokenVersion) {
        return sendResponse(res, 401, false, 'Session invalidated. User logged out from all devices.');
      }

      // 3. Enforce Specific Device Revocation (Check SessionLog status)
      const sessionLog = await SessionLog.findOne({ _id: decoded.sessionId, active: true });
      if (!sessionLog) {
        return sendResponse(res, 401, false, 'Not authorized, device session has been logged out.');
      }

      // Update last active timestamp
      sessionLog.lastActivity = new Date();
      await sessionLog.save();

      // Attach user document and session ID to request object
      req.user = user;
      req.sessionId = decoded.sessionId;
      
      next();
    } catch (error) {
      return sendResponse(res, 401, false, 'Not authorized, token validation failed.');
    }
  } else {
    return sendResponse(res, 401, false, 'Not authorized, no session token provided.');
  }
};

const superAdminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'Super Admin') {
    next();
  } else {
    return sendResponse(res, 403, false, 'Access Denied: Super Admin privileges required.');
  }
};

module.exports = { protect, superAdminOnly };

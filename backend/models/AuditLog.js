const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  userId: { type: String, default: 'System' },
  labId: { type: String, default: null },
  action: { 
    type: String, 
    enum: [
      'Registration', 'Login', 'Logout', 'Password Reset', 'Failed Login', 'Profile Update', 'Settings Update',
      'Department Create', 'Department Update', 'Department Archive', 'Department Restore', 'Department Delete', 'Department Status Change',
      'Sample Type Create', 'Sample Type Update', 'Sample Type Archive', 'Sample Type Restore', 'Sample Type Delete', 'Sample Type Status Change'
    ],
    required: true 
  },
  ip: { type: String, default: '127.0.0.1' },
  browser: { type: String, default: 'Unknown' },
  device: { type: String, default: 'Desktop' },
  oldValue: { type: String, default: '' },
  newValue: { type: String, default: '' },
  changedFields: [{ type: String }],
  details: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', AuditLogSchema);

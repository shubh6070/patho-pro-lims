const mongoose = require('mongoose');

const SessionLogSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  userId: { type: String, required: true },
  labId: { type: String, required: true },
  ipAddress: { type: String, default: '127.0.0.1' },
  browser: { type: String, default: 'Unknown' },
  os: { type: String, default: 'Unknown' },
  device: { type: String, default: 'Unknown' },
  loginTime: { type: Date, default: Date.now },
  lastActivity: { type: Date, default: Date.now },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('SessionLog', SessionLogSchema);

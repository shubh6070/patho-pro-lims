const mongoose = require('mongoose');

const SettingSchema = new mongoose.Schema({
  labId: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['Laboratory', 'Billing', 'Report', 'Notification', 'Payment', 'SMTP', 'SMS', 'WhatsApp'], 
    required: true 
  },
  settings: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });// Compound index to ensure uniqueness per lab per setting type
SettingSchema.index({ labId: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('Setting', SettingSchema);

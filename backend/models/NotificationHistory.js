const mongoose = require('mongoose');

const NotificationHistorySchema = new mongoose.Schema({
  _id: { type: String, required: true },
  userId: { type: String, ref: 'User', default: null },
  labId: { type: String, ref: 'Laboratory', default: null },
  channel: { 
    type: String, 
    enum: ['Email', 'SMS', 'WhatsApp', 'Push'], 
    required: true 
  },
  template: { type: String, required: true },
  recipient: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Sent', 'Failed'], 
    default: 'Pending' 
  },
  failedReason: { type: String, default: '' },
  retryCount: { type: Number, default: 0 },
  ipAddress: { type: String, default: '127.0.0.1' },
  sentTime: { type: Date },
  deliveredTime: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('NotificationHistory', NotificationHistorySchema);

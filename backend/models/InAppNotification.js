const mongoose = require('mongoose');

const InAppNotificationSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  userId: { type: String, ref: 'User', required: true },
  labId: { type: String, ref: 'Laboratory', default: null },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  category: { type: String, default: 'Security' }
}, { timestamps: true });

module.exports = mongoose.model('InAppNotification', InAppNotificationSchema);

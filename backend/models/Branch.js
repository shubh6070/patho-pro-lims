const mongoose = require('mongoose');

const BranchSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  name: { type: String, required: true },
  address: { type: String, default: '' },
  manager: { type: String, default: '' },
  workingHours: { type: String, default: '08:00 - 20:00' },
  contact: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Branch', BranchSchema);

const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  name: { type: String, required: true },
  hospital: { type: String, default: 'N/A' },
  mobile: { type: String, default: '' },
  email: { type: String, default: '' },
  referralCode: { type: String, required: true },
  commission: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', DoctorSchema);

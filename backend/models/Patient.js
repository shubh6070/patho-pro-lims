const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, ref: 'Laboratory', required: true },
  UHID: { type: String, required: true, unique: true },
  regNo: { type: String, required: true },
  title: { type: String, default: '' },
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true },
  ageUnit: { type: String, enum: ['Year', 'Month', 'Day'], default: 'Year' },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  bloodGroup: { type: String, default: '' },
  mobile: { type: String, required: true },
  email: { type: String, default: '' },
  address: { type: String, default: '' },
  aadhaar: { type: String, default: '' },
  emergencyContact: { type: String, default: '' },
  doctorId: { type: String, ref: 'Doctor' },
  medicalHistory: { type: String, default: '' },
  allergies: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Patient', PatientSchema);

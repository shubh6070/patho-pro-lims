const mongoose = require('mongoose');

const LaboratorySchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true, unique: true },
  logo: { type: String, default: '🔬' },
  address: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  country: { type: String, default: '' },
  pincode: { type: String, default: '' },
  phone: { type: String, default: '', unique: true },
  email: { type: String, default: '', unique: true },
  GST: { type: String, default: '' },
  NABL: { type: String, default: '' },
  licenseNumber: { type: String, default: '' },
  website: { type: String, default: '' },
  qrLink: { type: String, default: '' },
  digitalSignature: { type: String, default: '' },
  reportHeader: { type: String, default: '' },
  reportFooter: { type: String, default: '' },
  timeZone: { type: String, default: 'Asia/Kolkata' },
  currency: { type: String, default: '₹' },
  brandColor: { type: String, default: '#3498db' },
  active: { type: Boolean, default: true },
  profileCompleted: { type: Boolean, default: false },
  
  subscriptionStatus: { 
    type: String, 
    enum: ['Trial', 'Active', 'Expired', 'Suspended', 'Cancelled'], 
    default: 'Trial' 
  },
  trialStartDate: { type: Date, default: Date.now },
  trialExpiryDate: { 
    type: Date, 
    default: () => new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
  },
  subscriptionExpiryDate: { type: Date },
  currentPlanId: { type: String, ref: 'Plan' },
  autoRenew: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Laboratory', LaboratorySchema);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, ref: 'Laboratory', default: null },
  branchId: { type: String, ref: 'Branch', default: null },
  username: { type: String, unique: true, trim: true, sparse: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true,
    index: true
  },
  mobile: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true,
    index: true
  },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['Super Admin', 'Laboratory Admin', 'Receptionist', 'Technician', 'Pathologist', 'Accountant', 'Inventory Manager', 'Patient'], 
    required: true 
  },
  name: { type: String, required: true },
  active: { type: Boolean, default: true },
  
  // Verification states
  emailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String },
  mobileVerified: { type: Boolean, default: false },
  
  // Account lockouts
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },
  lockReason: { type: String },
  
  // Forgot password OTP variables
  resetPasswordOTP: { type: String },
  resetPasswordOTPExpires: { type: Date },
  resetPasswordAttempts: { type: Number, default: 0 },
  
  // Token session invalidations
  tokenVersion: { type: Number, default: 0 },
  
  // Notification language preferences
  languagePreference: { type: String, enum: ['en', 'mr', 'hi'], default: 'en' }
}, { timestamps: true });
// Hash password before saving to database
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Helper method to compare passwords
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);

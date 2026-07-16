const mongoose = require('mongoose');

const InventorySchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  branchId: { type: String, default: '' },
  name: { type: String, required: true },
  category: { type: String, required: true },
  qty: { type: Number, required: true },
  unit: { type: String, required: true },
  minQty: { type: Number, required: true },
  expiryDate: { type: String, default: '' },
  supplierName: { type: String, default: '' },
  machineCalibDate: { type: String, default: '' }
}, { timestamps: true });

const FinanceSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  branchId: { type: String, default: '' },
  type: { type: String, enum: ['Income', 'Expense'], required: true },
  date: { type: String, required: true },
  category: { type: String, required: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true }
}, { timestamps: true });

const BillingSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  branchId: { type: String, default: '' },
  patientId: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  subtotal: { type: Number, required: true },
  discountType: { type: String, default: '%' },
  discountVal: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  gstRate: { type: Number, default: 0 },
  gstAmount: { type: Number, default: 0 },
  couponCode: { type: String, default: '' },
  finalAmount: { type: Number, required: true },
  paymentMode: { type: String, required: true },
  paymentStatus: { type: String, default: 'Paid' },
  referralCommissionEarned: { type: Number, default: 0 },
  refundAmount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = {
  Inventory: mongoose.model('Inventory', InventorySchema),
  Finance: mongoose.model('Finance', FinanceSchema),
  Billing: mongoose.model('Billing', BillingSchema)
};

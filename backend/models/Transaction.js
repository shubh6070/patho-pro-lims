const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  labId: { type: String, ref: 'Laboratory', required: true },
  planId: { type: String, ref: 'Plan', required: true },
  transactionId: { type: String, required: true },
  paymentDate: { type: Date, default: Date.now },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['Razorpay', 'Stripe', 'PayPal', 'Demo Card'], required: true },
  invoiceNumber: { type: String, required: true },
  paymentStatus: { type: String, enum: ['Success', 'Failed', 'Refunded'], default: 'Success' }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', TransactionSchema);

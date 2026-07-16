const mongoose = require('mongoose');

const PlanSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  durationMonths: { type: Number, required: true },
  price: { type: Number, required: true },
  gstPercent: { type: Number, default: 18 },
  discountPercent: { type: Number, default: 0 },
  features: [{ type: String }],
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('Plan', PlanSchema);

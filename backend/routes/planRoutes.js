const express = require('express');
const router = express.Router();
const Plan = require('../models/Plan');
const { protect, superAdminOnly } = require('../middleware/auth');

// GET /api/plans - Fetch all active plans (Public for register/checkout)
router.get('/', async (req, res) => {
  try {
    const plans = await Plan.find({ status: 'Active' });
    res.json({ success: true, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/plans/all - Fetch all plans including inactive ones (Super Admin only)
router.get('/all', protect, superAdminOnly, async (req, res) => {
  try {
    const plans = await Plan.find({});
    res.json({ success: true, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/plans - Create a new subscription plan (Super Admin only)
router.post('/', protect, superAdminOnly, async (req, res) => {
  const { name, durationMonths, price, gstPercent, discountPercent, features, status } = req.body;
  try {
    const newPlan = new Plan({ name, durationMonths, price, gstPercent, discountPercent, features, status });
    await newPlan.save();
    res.status(201).json({ success: true, data: newPlan });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/plans/:id - Edit an existing plan (Super Admin only)
router.put('/:id', protect, superAdminOnly, async (req, res) => {
  try {
    const updatedPlan = await Plan.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updatedPlan) {
      return res.status(404).json({ success: false, message: 'Plan not found.' });
    }
    res.json({ success: true, data: updatedPlan });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/plans/:id - Toggle status to Inactive (Super Admin only)
router.delete('/:id', protect, superAdminOnly, async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found.' });
    }
    plan.status = 'Inactive';
    await plan.save();
    res.json({ success: true, message: 'Plan deactivated successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

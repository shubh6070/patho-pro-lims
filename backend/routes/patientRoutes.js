const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const { protect } = require('../middleware/auth');
const checkSubscription = require('../middleware/checkSubscription');

// Apply protection and subscription checks to all patient routes
router.use(protect);
router.use(checkSubscription);

// GET /api/patients - Fetch patients for logged-in Lab
router.get('/', async (req, res) => {
  try {
    const query = req.user.role === 'Super Admin' ? {} : { labId: req.user.labId };
    const patients = await Patient.find(query).populate('doctorId');
    res.json({ success: true, data: patients });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/patients - Register a new patient
router.post('/', async (req, res) => {
  try {
    const patientData = {
      ...req.body,
      labId: req.user.labId
    };
    const newPatient = new Patient(patientData);
    await newPatient.save();
    res.status(201).json({ success: true, data: newPatient });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;

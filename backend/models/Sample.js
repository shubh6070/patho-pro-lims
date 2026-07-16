const mongoose = require('mongoose');

const TimelineSchema = new mongoose.Schema({
  status: { type: String, required: true },
  timestamp: { type: String, required: true },
  user: { type: String, required: true }
});

const SampleSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  patientId: { type: String, ref: 'Patient', required: true },
  labId: { type: String, ref: 'Laboratory', required: true },
  branchId: { type: String, ref: 'Branch', required: true },
  sampleId: { type: String, required: true, unique: true },
  collectionDate: { type: String, required: true },
  collectionTime: { type: String, required: true },
  collector: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Registered', 'Sample Collected', 'Received', 'In Progress', 'Completed', 'Approved', 'Delivered'], 
    default: 'Registered' 
  },
  testIds: [{ type: String }],
  results: { type: Map, of: String, default: {} },
  pathologistInterpretation: { type: String, default: '' },
  signeeDoctor: { type: String, default: '' },
  signatureData: { type: String, default: '' },
  invoiceId: { type: String, default: '' },
  timeline: [TimelineSchema]
}, { timestamps: true });

module.exports = mongoose.model('Sample', SampleSchema);

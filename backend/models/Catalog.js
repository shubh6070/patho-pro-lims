const mongoose = require('mongoose');

const DepartmentSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  departmentPrefix: { type: String, required: true, uppercase: true, trim: true, maxlength: 5 },
  departmentCode: { type: String, required: true, uppercase: true, trim: true, maxlength: 10 },
  shortName: { type: String, trim: true, default: '' },
  description: { type: String, trim: true, default: '' },
  departmentHead: { type: String, trim: true, default: '' },
  defaultMachine: { type: String, trim: true, default: '' },
  defaultSampleType: { type: String, trim: true, default: '' },
  defaultReportTemplate: { type: String, trim: true, default: '' },
  departmentEmail: { type: String, trim: true, default: '' },
  departmentPhone: { type: String, trim: true, default: '' },
  departmentLocation: { type: String, trim: true, default: '' },
  displayOrder: { type: Number, default: 0 },
  departmentColor: { type: String, default: '#3498db' },
  departmentIcon: { type: String, default: 'fa-microscope' },
  departmentImage: { type: String, default: '' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  departmentNotes: { type: String, trim: true, default: '' },
  archiveReason: { type: String, default: '' },
  archiveDate: { type: Date, default: null },
  restoredDate: { type: Date, default: null },
  version: { type: Number, default: 1 },
  createdBy: { type: String, default: '' },
  updatedBy: { type: String, default: '' },
  deletedAt: { type: Date, default: null }
}, { timestamps: true });
const CategorySchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  name: { type: String, required: true }
}, { timestamps: true });

const TestSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  departmentId: { type: String, required: true },
  categoryId: { type: String, required: true },
  sampleType: { type: String, default: '' },
  sampleQty: { type: String, default: '' },
  price: { type: Number, required: true },
  emergencyPrice: { type: Number, required: true },
  tat: { type: Number, default: 4 },
  instructions: { type: String, default: '' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

const ParameterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  testId: { type: String, required: true },
  name: { type: String, required: true },
  unit: { type: String, default: '' },
  maleRange: { min: Number, max: Number },
  femaleRange: { min: Number, max: Number },
  childRange: { min: Number, max: Number },
  criticalLow: { type: Number, default: 0 },
  criticalHigh: { type: Number, default: 0 },
  formula: { type: String, default: '' },
  decimalPlaces: { type: Number, default: 1 },
  displayOrder: { type: Number, default: 1 }
}, { timestamps: true });

const PackageSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  testIds: [{ type: String }],
  price: { type: Number, required: true }
}, { timestamps: true });

const SampleTypeSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  labId: { type: String, required: true },
  sampleCode: { type: String, required: true, uppercase: true, trim: true, maxlength: 10 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  shortName: { type: String, trim: true, default: '' },
  sampleColor: { type: String, default: '#3498db' },
  tubeColor: { type: String, default: '#7f8c8d' },
  defaultContainer: { type: String, trim: true, default: '' },
  barcodePrefix: { type: String, trim: true, default: '' },
  specimenType: { type: String, trim: true, default: '' },
  collectionMethod: { type: String, trim: true, default: '' },
  collectionInstructions: { type: String, trim: true, maxlength: 500, default: '' },
  minVolume: { type: Number, default: 0.0 },
  maxVolume: { type: Number, default: 0.0 },
  stabilityTime: { type: String, trim: true, default: '' },
  transportMethod: { type: String, trim: true, default: '' },
  biohazardLevel: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  displayOrder: { type: Number, default: 0 },
  description: { type: String, trim: true, default: '' },
  notes: { type: String, trim: true, default: '' },
  archiveReason: { type: String, default: '' },
  archiveDate: { type: Date, default: null },
  restoredDate: { type: Date, default: null },
  version: { type: Number, default: 1 },
  createdBy: { type: String, default: '' },
  updatedBy: { type: String, default: '' },
  deletedAt: { type: Date, default: null },

  // Barcode Configuration
  barcodeLength: { type: Number, default: 12 },
  barcodeFormat: { type: String, default: 'Code128' },
  barcodeAutoGenerate: { type: Boolean, default: true },
  barcodeSuffix: { type: String, default: '' },
  barcodeExample: { type: String, default: '' },

  // Label Printing
  labelWidth: { type: Number, default: 50 },
  labelHeight: { type: Number, default: 30 },
  printOrientation: { type: String, enum: ['Portrait', 'Landscape'], default: 'Landscape' },
  qrCodeEnabled: { type: Boolean, default: true },
  barcodeEnabled: { type: Boolean, default: true },
  defaultPrinter: { type: String, default: 'Zebra ZD420' },

  // Collection Settings
  collectionPriority: { type: String, enum: ['Routine', 'Urgent', 'STAT'], default: 'Routine' },
  homeCollectionAllowed: { type: Boolean, default: true },
  collectionTimeLimit: { type: Number, default: 60 }, // minutes
  collectionReminder: { type: Boolean, default: false },

  // Storage Settings
  storageTemp: { type: String, enum: ['Room Temperature', '2-8°C', 'Frozen', 'Ultra Low', 'Liquid Nitrogen'], default: 'Room Temperature' },
  storageCondition: { type: String, default: '' },
  maxStorageDuration: { type: Number, default: 48 }, // hours

  // Rejection Rules
  rejectionRules: {
    insufficientVolume: { type: Boolean, default: false },
    hemolysed: { type: Boolean, default: false },
    clotted: { type: Boolean, default: false },
    wrongContainer: { type: Boolean, default: false },
    leaking: { type: Boolean, default: false },
    expired: { type: Boolean, default: false },
    contaminated: { type: Boolean, default: false },
    brokenTube: { type: Boolean, default: false }
  },

  // Sample Life Cycle
  supportedStages: { type: [String], default: ['Collected', 'Received', 'Processing', 'Stored', 'Rejected', 'Disposed'] },
  defaultStage: { type: String, default: 'Collected' }
}, { timestamps: true });

module.exports = {
  Department: mongoose.model('Department', DepartmentSchema),
  Category: mongoose.model('Category', CategorySchema),
  Test: mongoose.model('Test', TestSchema),
  Parameter: mongoose.model('Parameter', ParameterSchema),
  Package: mongoose.model('Package', PackageSchema),
  SampleType: mongoose.model('SampleType', SampleTypeSchema)
};

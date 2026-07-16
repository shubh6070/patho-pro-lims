require('dotenv').config();
const mongoose = require('mongoose');
const Plan = require('./models/Plan');
const Laboratory = require('./models/Laboratory');
const User = require('./models/User');
const Patient = require('./models/Patient');
const Transaction = require('./models/Transaction');
const Counter = require('./models/Counter');
const Setting = require('./models/Setting');
const Branch = require('./models/Branch');
const SessionLog = require('./models/SessionLog');
const AuditLog = require('./models/AuditLog');
const { SampleType } = require('./models/Catalog');
const SEED_PLANS = [
  {
    _id: 'PLN000001',
    name: 'Basic Tier',
    durationMonths: 1,
    price: 5000,
    gstPercent: 18,
    discountPercent: 0,
    features: ['Patient Registration', 'Basic Billing', 'Standard Reports'],
    status: 'Active'
  },
  {
    _id: 'PLN000002',
    name: 'Professional Tier',
    durationMonths: 1,
    price: 12000,
    gstPercent: 18,
    discountPercent: 0,
    features: ['Patient Registration', 'Basic Billing', 'Standard Reports', 'Doctor Referral System', 'Inventory Stock'],
    status: 'Active'
  },
  {
    _id: 'PLN000003',
    name: 'Enterprise Tier',
    durationMonths: 1,
    price: 25000,
    gstPercent: 18,
    discountPercent: 0,
    features: ['Full Access', 'Doctor Referral Commissions', 'Inventory Stock', 'Custom Formula Engine', 'Finance Ledger', 'Analytics Dashboards'],
    status: 'Active'
  },
  {
    _id: 'PLN000004',
    name: 'Quarterly Enterprise',
    durationMonths: 3,
    price: 25000,
    gstPercent: 18,
    discountPercent: 5,
    features: ['Full Access', 'All Premium Modules', 'Priority Support'],
    status: 'Active'
  },
  {
    _id: 'PLN000005',
    name: 'Half-Yearly Enterprise',
    durationMonths: 6,
    price: 25000,
    gstPercent: 18,
    discountPercent: 10,
    features: ['Full Access', 'All Premium Modules', 'Priority Support', 'Offline Analyzer Sync'],
    status: 'Active'
  },
  {
    _id: 'PLN000006',
    name: 'Yearly Enterprise',
    durationMonths: 12,
    price: 25000,
    gstPercent: 18,
    discountPercent: 15,
    features: ['Full Access', 'All Premium Modules', 'Priority Support', 'Offline Analyzer Sync', 'Dedicated Database Instance'],
    status: 'Active'
  }
];

const SEED_LABS = [
  {
    _id: 'LAB000001',
    name: 'Shubham PathLabs',
    logo: '🔬',
    address: '101, Health Plaza, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    pincode: '110001',
    phone: '9876543210',
    email: 'info@shubhampathlabs.com',
    GST: '07AAAAA1111A1Z1',
    NABL: 'MC-1234',
    website: 'www.shubhampathlabs.com',
    qrLink: 'https://shubhampathlabs.com/verify/',
    digitalSignature: 'Dr. Shubham Sen, MD Pathology',
    reportHeader: 'SHUBHAM PATHLABS - Quality First',
    reportFooter: 'Thank you for choosing Shubham PathLabs. For verification, scan the QR code.',
    timeZone: 'Asia/Kolkata',
    currency: '₹',
    brandColor: '#3498db',
    active: true,
    subscriptionStatus: 'Active',
    trialStartDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    trialExpiryDate: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
    subscriptionExpiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // Expiry in 60 days
    profileCompleted: true
  },
  {
    _id: 'LAB000002',
    name: 'Metro Diagnostics',
    logo: '🏥',
    address: 'Sector 15, Noida, UP',
    city: 'Noida',
    state: 'Uttar Pradesh',
    country: 'India',
    pincode: '201301',
    phone: '9988776655',
    email: 'contact@metrodiagnostics.com',
    GST: '09BBBBB2222B2Z2',
    NABL: 'MC-5678',
    website: 'www.metrodiagnostics.com',
    qrLink: 'https://metrodiagnostics.com/verify/',
    digitalSignature: 'Dr. Rita Patel, MD Pathology',
    reportHeader: 'METRO DIAGNOSTIC CENTRE',
    reportFooter: 'ISO 9001:2015 Certified Laboratory.',
    timeZone: 'Asia/Kolkata',
    currency: '₹',
    brandColor: '#2ecc71',
    active: true,
    subscriptionStatus: 'Active',
    trialStartDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    trialExpiryDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    subscriptionExpiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // Expiry in 15 days
    profileCompleted: true
  },
  {
    _id: 'LAB000003',
    name: 'Apex Biotech Laboratory',
    logo: '🧪',
    address: 'Bannerghatta Road, Bangalore',
    city: 'Bangalore',
    state: 'Karnataka',
    country: 'India',
    pincode: '560076',
    phone: '8012345678',
    email: 'support@apexbiotech.com',
    GST: '29CCCCC3333C3Z3',
    NABL: 'MC-9999',
    website: 'www.apexbiotech.com',
    qrLink: 'https://apexbiotech.com/verify/',
    digitalSignature: 'Dr. K. Raghavan, PhD Immunology',
    reportHeader: 'APEX BIOTECH RESEARCH LAB',
    reportFooter: 'Accredited research lab test report.',
    timeZone: 'Asia/Kolkata',
    currency: '₹',
    brandColor: '#9b59b6',
    active: false,
    subscriptionStatus: 'Suspended',
    trialStartDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    trialExpiryDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    subscriptionExpiryDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    profileCompleted: true
  },
  {
    _id: 'LAB000004',
    name: 'Quick Trial Lab (Fresh)',
    logo: '🔬',
    address: 'Vashi, Navi Mumbai',
    city: 'Navi Mumbai',
    state: 'Maharashtra',
    country: 'India',
    pincode: '400703',
    phone: '8888777766',
    email: 'trial@quicklab.com',
    GST: '27DDDDD4444D4Z4',
    NABL: 'MC-4444',
    website: 'www.quicklab.com',
    qrLink: 'https://quicklab.com/verify/',
    digitalSignature: 'Dr. John Doe, MD',
    reportHeader: 'QUICK TRIAL LAB',
    reportFooter: 'NABL Accredited.',
    timeZone: 'Asia/Kolkata',
    currency: '₹',
    brandColor: '#e67e22',
    active: true,
    subscriptionStatus: 'Trial',
    trialStartDate: new Date(),
    trialExpiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Expiry in 48 hours
    profileCompleted: false // wizard show check
  },
  {
    _id: 'LAB000005',
    name: 'Expired Trial Lab (Old)',
    logo: '🔬',
    address: 'Kothrud, Pune',
    city: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    pincode: '411038',
    phone: '9999888877',
    email: 'expired@oldlab.com',
    GST: '27EEEEE5555E5Z5',
    NABL: 'MC-5555',
    website: 'www.oldlab.com',
    qrLink: 'https://oldlab.com/verify/',
    digitalSignature: 'Dr. Jane Smith, MD',
    reportHeader: 'EXPIRED TRIAL LAB',
    reportFooter: 'NABL Accredited.',
    timeZone: 'Asia/Kolkata',
    currency: '₹',
    brandColor: '#e74c3c',
    active: false,
    subscriptionStatus: 'Expired',
    trialStartDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    trialExpiryDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Expired 24 hours ago
    profileCompleted: true
  }
];

const SEED_USERS = [
  // Super Admin (Global)
  { _id: 'USR000001', username: 'superadmin', email: 'superadmin@lims.com', mobile: '9999999999', password: '123', role: 'Super Admin', name: 'Antigravity SuperAdmin', active: true },
  
  // Lab 1 (Shubham PathLabs) Users
  { _id: 'USR000002', username: 'shubham_admin', email: 'shubham@pathlabs.com', mobile: '9876543210', password: '123', role: 'Laboratory Admin', name: 'Dr. S. Sen (Admin)', active: true, branchId: 'BRN000001' },
  { _id: 'USR000003', username: 'shubham_reception', email: 'pooja@pathlabs.com', mobile: '9876543211', password: '123', role: 'Receptionist', name: 'Pooja Gupta', active: true, branchId: 'BRN000001' },
  { _id: 'USR000004', username: 'shubham_tech', email: 'ramesh@pathlabs.com', mobile: '9876543212', password: '123', role: 'Technician', name: 'Ramesh Kumar', active: true, branchId: 'BRN000001' },
  { _id: 'USR000005', username: 'shubham_patho', email: 'pathologist@pathlabs.com', mobile: '9876543213', password: '123', role: 'Pathologist', name: 'Dr. Sen, MD', active: true, branchId: 'BRN000001' },
  
  // Lab 2 (Metro Diagnostics) Users
  { _id: 'USR000006', username: 'metro_admin', email: 'metro@diagnostics.com', mobile: '9988776655', password: '123', role: 'Laboratory Admin', name: 'Metro Admin User', active: true, branchId: 'BRN000002' },

  // Lab 4 (Quick Trial Lab) Users
  { _id: 'USR000007', username: 'trial_admin', email: 'trial@quicklab.com', mobile: '8888777766', password: '123', role: 'Laboratory Admin', name: 'Trial Admin User', active: true, branchId: 'BRN000003' },

  // Lab 5 (Expired Trial Lab) Users
  { _id: 'USR000008', username: 'expired_admin', email: 'expired@oldlab.com', mobile: '9999888877', password: '123', role: 'Laboratory Admin', name: 'Expired Admin User', active: true, branchId: 'BRN000004' },

  // Patient User
  { _id: 'USR000009', username: 'UHID-10001', email: 'rahul@gmail.com', mobile: '9876543299', password: '123', role: 'Patient', name: 'Rahul Sharma', active: true, branchId: 'BRN000001', labId: 'LAB000001' }
];

async function seedDB() {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/pathopro_lims';
    await mongoose.connect(connStr);
    console.log('Connected to MongoDB for advanced SaaS seeding...');

    // Clear existing data
    await Plan.deleteMany({});
    await Laboratory.deleteMany({});
    await User.deleteMany({});
    await Patient.deleteMany({});
    await Transaction.deleteMany({});
    await Counter.deleteMany({});
    await Setting.deleteMany({});
    await Branch.deleteMany({});
    await SessionLog.deleteMany({});
    await AuditLog.deleteMany({});
    await SampleType.deleteMany({});
    console.log('Cleared existing collections.');

    // Seed counter variables
    await Counter.create({ _id: 'LAB', seq: 5 });
    await Counter.create({ _id: 'USR', seq: 9 });
    await Counter.create({ _id: 'PLN', seq: 6 });
    await Counter.create({ _id: 'PAT', seq: 2 });
    await Counter.create({ _id: 'TXN', seq: 1 });
    await Counter.create({ _id: 'BRN', seq: 4 });
    await Counter.create({ _id: 'DOC', seq: 1 });
    await Counter.create({ _id: 'DPT', seq: 1 });
    await Counter.create({ _id: 'CAT', seq: 1 });
    await Counter.create({ _id: 'TST', seq: 1 });
    await Counter.create({ _id: 'PRM', seq: 2 });
    await Counter.create({ _id: 'SES', seq: 0 });
    await Counter.create({ _id: 'SMP', seq: 48 });
    console.log('Counter limits seeded.');
    // 1. Insert Plans
    const insertedPlans = await Plan.insertMany(SEED_PLANS);
    console.log(`Seeded ${insertedPlans.length} subscription plans.`);

    // 2. Insert Laboratories (Mapping some to plans)
    const enterprisePlan = insertedPlans.find(p => p.name === 'Enterprise Tier');
    const professionalPlan = insertedPlans.find(p => p.name === 'Professional Tier');

    const labsToInsert = SEED_LABS.map(lab => {
      if (lab.name === 'Shubham PathLabs' && enterprisePlan) {
        lab.currentPlanId = enterprisePlan._id;
      } else if (lab.name === 'Metro Diagnostics' && professionalPlan) {
        lab.currentPlanId = professionalPlan._id;
      }
      return lab;
    });

    const insertedLabs = await Laboratory.insertMany(labsToInsert);
    console.log(`Seeded ${insertedLabs.length} laboratories.`);

    // 3. Seed Main branches
    const labShubham = insertedLabs.find(l => l.name === 'Shubham PathLabs');
    const labMetro = insertedLabs.find(l => l.name === 'Metro Diagnostics');
    const labTrial = insertedLabs.find(l => l.name === 'Quick Trial Lab (Fresh)');
    const labExpired = insertedLabs.find(l => l.name === 'Expired Trial Lab (Old)');

    if (labShubham) {
      await new Branch({ _id: 'BRN000001', labId: labShubham._id, name: 'Main Branch', address: labShubham.address, manager: 'Dr. Shubham Sen', contact: labShubham.phone }).save();
    }
    if (labMetro) {
      await new Branch({ _id: 'BRN000002', labId: labMetro._id, name: 'Main Branch', address: labMetro.address, manager: 'Metro Admin', contact: labMetro.phone }).save();
    }
    if (labTrial) {
      await new Branch({ _id: 'BRN000003', labId: labTrial._id, name: 'Main Branch', address: labTrial.address, manager: 'Trial Admin', contact: labTrial.phone }).save();
    }
    if (labExpired) {
      await new Branch({ _id: 'BRN000004', labId: labExpired._id, name: 'Main Branch', address: labExpired.address, manager: 'Expired Admin', contact: labExpired.phone }).save();
    }

    // 4. Seed default settings maps
    const allRegisteredLabs = [labShubham, labMetro, labTrial, labExpired];
    for (let l of allRegisteredLabs) {
      if (!l) continue;
      const defaultSettings = [
        { type: 'Laboratory', settings: { logo: '🔬', brandColor: l.brandColor, timeZone: 'Asia/Kolkata', currency: '₹' } },
        { type: 'Billing', settings: { gstRate: 5, defaultPaymentMode: 'Cash', invoicePrefix: 'INV-' } },
        { type: 'Report', settings: { showQrCode: true, defaultPathologistSign: l.digitalSignature || 'MD', showNablLogo: true, headerText: l.reportHeader || '', footerText: l.reportFooter || '' } },
        { type: 'Notification', settings: { sendEmailOnRegister: true, sendSmsOnApprove: false, sendWhatsappOnReady: false } },
        { type: 'Payment', settings: { activeGateways: ['Demo Card'] } }
      ];
      for (let sItem of defaultSettings) {
        await new Setting({ labId: l._id, type: sItem.type, settings: sItem.settings }).save();
      }
    }

    // 5. Insert Users (Mapping to respective labs)
    const usersToInsert = SEED_USERS.map(user => {
      if (user.username.startsWith('shubham') && labShubham) {
        user.labId = labShubham._id;
      } else if (user.username.startsWith('metro') && labMetro) {
        user.labId = labMetro._id;
      } else if (user.username.startsWith('trial') && labTrial) {
        user.labId = labTrial._id;
      } else if (user.username.startsWith('expired') && labExpired) {
        user.labId = labExpired._id;
      }
      return user;
    });

    for (let u of usersToInsert) {
      await User.create(u);
    }
    console.log(`Seeded and hashed ${usersToInsert.length} user credentials.`);

    // 6. Seed Patients for Shubham Lab
    if (labShubham) {
      const SEED_PATIENTS = [
        {
          _id: 'PAT000001',
          labId: labShubham._id,
          UHID: 'UHID-10001',
          regNo: 'REG-2026-0001',
          title: 'Mr.',
          name: 'Rahul Sharma',
          age: 45,
          ageUnit: 'Year',
          gender: 'Male',
          bloodGroup: 'O+',
          mobile: '9876543299',
          email: 'rahul@gmail.com',
          address: 'A-54, Saket, New Delhi',
          aadhaar: '1234-5678-9012',
          emergencyContact: 'Wife - 9876543298',
          medicalHistory: 'Diabetic, Hypertension',
          allergies: 'Penicillin'
        },
        {
          _id: 'PAT000002',
          labId: labShubham._id,
          UHID: 'UHID-10002',
          regNo: 'REG-2026-0002',
          title: 'Mrs.',
          name: 'Suman Verma',
          age: 38,
          ageUnit: 'Year',
          gender: 'Female',
          bloodGroup: 'A+',
          mobile: '9911223344',
          email: 'suman@hotmail.com',
          address: 'G-12, Noida Sector 22',
          aadhaar: '4321-8765-2109',
          emergencyContact: 'Husband - 9911223340',
          medicalHistory: 'None',
          allergies: 'None'
        }
      ];
      await Patient.insertMany(SEED_PATIENTS);
      console.log('Seeded patients for Shubham PathLabs.');
    }

    // 7. Seed some Transactions
    if (labShubham && enterprisePlan) {
      await Transaction.create({
        labId: labShubham._id,
        planId: enterprisePlan._id,
        transactionId: 'TXN-INIT-1001',
        amount: 29500, // ₹25000 + 18% GST
        paymentMethod: 'Stripe',
        invoiceNumber: 'INV-2026-000001',
        paymentStatus: 'Success'
      });
      console.log('Seeded transaction for Shubham PathLabs.');
    }

    // 8. Seed default sample types
    const defaultSampleTypes = [
      { code: 'BLD', name: 'Blood', color: '#c0392b', tube: '#c0392b', container: 'Lavender Tube' },
      { code: 'SRM', name: 'Serum', color: '#f1c40f', tube: '#f39c12', container: 'Red SST Tube' },
      { code: 'PLM', name: 'Plasma', color: '#f39c12', tube: '#27ae60', container: 'Green Heparin Tube' },
      { code: 'URN', name: 'Urine', color: '#f1c40f', tube: '#34495e', container: 'Sterile Urine Container' },
      { code: 'STL', name: 'Stool', color: '#d35400', tube: '#7f8c8d', container: 'Stool Container' },
      { code: 'SPT', name: 'Sputum', color: '#ecf0f1', tube: '#95a5a6', container: 'Sputum Cup' },
      { code: 'CSF', name: 'CSF', color: '#3498db', tube: '#1abc9c', container: 'Sterile Vial' },
      { code: 'SLV', name: 'Saliva', color: '#ecf0f1', tube: '#bdc3c7', container: 'Saliva Collection Tube' },
      { code: 'SWB', name: 'Swab', color: '#ffffff', tube: '#e74c3c', container: 'Culture Swab Tube' },
      { code: 'TSS', name: 'Tissue', color: '#e74c3c', tube: '#34495e', container: 'Formalin Container' },
      { code: 'BPS', name: 'Biopsy', color: '#e74c3c', tube: '#34495e', container: 'Formalin Container' },
      { code: 'WBL', name: 'Whole Blood', color: '#c0392b', tube: '#c0392b', container: 'EDTA Purple Tube' }
    ];

    const labs = [labShubham, labMetro, labTrial, labExpired];
    let sampleCounter = 1;
    for (let currentLab of labs) {
      if (!currentLab) continue;
      
      const seedSampleTypes = defaultSampleTypes.map((t, idx) => {
        const sequentialIdStr = String(sampleCounter++).padStart(6, '0');
        return {
          _id: `SMP${sequentialIdStr}`,
          labId: currentLab._id,
          sampleCode: t.code,
          name: t.name,
          shortName: t.name,
          sampleColor: t.color,
          tubeColor: t.tube,
          defaultContainer: t.container,
          barcodePrefix: t.code,
          specimenType: t.name,
          collectionMethod: 'Venipuncture/Swab/Container Collection',
          collectionInstructions: 'Standard collection instructions. Store appropriately.',
          minVolume: 2.0,
          maxVolume: 5.0,
          stabilityTime: '24 Hours',
          transportMethod: 'Cold Chain',
          biohazardLevel: 'Level 2',
          status: 'Active',
          displayOrder: idx + 1,
          description: `Default system template for ${t.name} samples.`,
          notes: 'Auto-seeded template',
          createdBy: 'USR000001',
          updatedBy: 'USR000001',
          barcodeLength: 12,
          barcodeFormat: 'Code128',
          barcodeAutoGenerate: true,
          barcodeSuffix: '',
          barcodeExample: `${t.code}12345678`,
          labelWidth: 50,
          labelHeight: 30,
          printOrientation: 'Landscape',
          qrCodeEnabled: true,
          barcodeEnabled: true,
          defaultPrinter: 'Zebra ZD420',
          collectionPriority: 'Routine',
          homeCollectionAllowed: true,
          collectionTimeLimit: 60,
          collectionReminder: false,
          storageTemp: '2-8°C',
          storageCondition: 'Keep refrigerated',
          maxStorageDuration: 48,
          rejectionRules: {
            insufficientVolume: true,
            hemolysed: true,
            clotted: false,
            wrongContainer: true,
            leaking: true,
            expired: true,
            contaminated: true,
            brokenTube: true
          },
          supportedStages: ['Collected', 'Received', 'Processing', 'Stored', 'Rejected', 'Disposed'],
          defaultStage: 'Collected'
        };
      });
      await SampleType.insertMany(seedSampleTypes);
    }
    console.log(`Seeded default sample types for all active laboratories. Total seeded: ${sampleCounter - 1}`);
    console.log('SaaS Database seeding successfully completed!');
    process.exit(0);
  } catch (error) {
    console.error('Advanced Seeding Error:', error);
    process.exit(1);
  }
}

seedDB();

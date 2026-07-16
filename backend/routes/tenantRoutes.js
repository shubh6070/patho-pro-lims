const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const crypto = require('crypto');
const Laboratory = require('../models/Laboratory');
const User = require('../models/User');
const Plan = require('../models/Plan');
const Transaction = require('../models/Transaction');
const Branch = require('../models/Branch');
const Doctor = require('../models/Doctor');
const Counter = require('../models/Counter');
const Setting = require('../models/Setting');
const AuditLog = require('../models/AuditLog');
const Patient = require('../models/Patient');
const Sample = require('../models/Sample');
const { Billing } = require('../models/Operational');
const { Department, Category, Test, Parameter } = require('../models/Catalog');
const { protect } = require('../middleware/auth');

// Helper to standardise responses
function sendResponse(res, status, success, message, data = null, errors = null) {
  return res.status(status).json({
    success,
    message,
    data,
    errors,
    timestamp: new Date().toISOString()
  });
}

// Atomically fetch sequential ID padded to 6 digits
async function getNextSequenceValue(sequenceName) {
  const counterDoc = await Counter.findOneAndUpdate(
    { _id: sequenceName },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${sequenceName}${String(counterDoc.seq).padStart(6, '0')}`;
}

// POST /api/tenant/register - Production-Ready Laboratory Registration
router.post('/register', async (req, res) => {
  const {
    name, adminName, email, mobile, password, confirmPassword,
    address, city, state, country, pincode, GST, licenseNumber, brandColor
  } = req.body;

  // 1. Mandatory Input Fields validation
  const requiredFields = ['name', 'adminName', 'email', 'mobile', 'password', 'confirmPassword', 'address', 'city', 'state', 'country', 'pincode'];
  const missingFields = requiredFields.filter(f => !req.body[f]);
  if (missingFields.length > 0) {
    return sendResponse(res, 400, false, `Missing required fields: ${missingFields.join(', ')}`);
  }

  // Validate passwords match
  if (password !== confirmPassword) {
    return sendResponse(res, 400, false, 'Passwords do not match.');
  }

  // Enforce strong password policy
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  if (!passwordRegex.test(password)) {
    return sendResponse(res, 422, false, 'Password must be at least 8 characters long, contain at least 1 uppercase letter, 1 lowercase letter, 1 digit, and 1 special character.');
  }

  // Enforce email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return sendResponse(res, 422, false, 'Please provide a valid email address.');
  }

  // Enforce mobile format (10 digit numeric check)
  const mobileRegex = /^[0-9]{10}$/;
  if (!mobileRegex.test(mobile)) {
    return sendResponse(res, 422, false, 'Mobile number must be exactly 10 digits.');
  }

  // Enforce pincode format (6 digit numeric check)
  const pincodeRegex = /^[0-9]{6}$/;
  if (!pincodeRegex.test(pincode)) {
    return sendResponse(res, 422, false, 'Pincode must be exactly 6 digits.');
  }

  // 2. Duplicate entries validation check
  try {
    const existingLab = await Laboratory.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existingLab) {
      return sendResponse(res, 409, false, 'Laboratory Name is already registered.');
    }

    const duplicateEmail = await User.findOne({ email: email.toLowerCase() });
    const duplicateLabEmail = await Laboratory.findOne({ email: email.toLowerCase() });
    if (duplicateEmail || duplicateLabEmail) {
      return sendResponse(res, 409, false, 'Email address is already in use.');
    }

    const duplicateMobile = await User.findOne({ mobile });
    const duplicateLabMobile = await Laboratory.findOne({ phone: mobile });
    if (duplicateMobile || duplicateLabMobile) {
      return sendResponse(res, 409, false, 'Mobile number is already in use.');
    }

    // Email and Mobile Verification Tokens
    const emailVerificationToken = crypto.randomBytes(32).toString('hex');
    const mobileOtp = String(Math.floor(100000 + Math.random() * 900000)); // Handoff OTP setup    // 3. Execution inside MongoDB Session Transaction
    let transactionCompleted = false;
    let labId, adminUserId, branchId, docId, deptId, catId, testId, prmId1, prmId2;
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      labId = await getNextSequenceValue('LAB');
      adminUserId = await getNextSequenceValue('USR');
      branchId = await getNextSequenceValue('BRN');
      docId = await getNextSequenceValue('DOC');
      deptId = await getNextSequenceValue('DPT');
      catId = await getNextSequenceValue('CAT');
      testId = await getNextSequenceValue('TST');
      prmId1 = await getNextSequenceValue('PRM');
      prmId2 = await getNextSequenceValue('PRM');

      // Create Laboratory
      const newLab = new Laboratory({
        _id: labId,
        name,
        address,
        city,
        state,
        country,
        pincode,
        phone: mobile,
        email: email.toLowerCase(),
        GST: GST || '',
        licenseNumber: licenseNumber || '',
        brandColor: brandColor || '#3498db',
        active: true,
        subscriptionStatus: 'Trial',
        trialStartDate: new Date(),
        trialExpiryDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // Exactly 48 Hours
        profileCompleted: false
      });
      await newLab.save({ session });

      // Create Admin User
      const newAdmin = new User({
        _id: adminUserId,
        labId,
        branchId,
        username: email.toLowerCase(), // Username defaults to email
        email: email.toLowerCase(),
        mobile,
        password,
        role: 'Laboratory Admin',
        name: adminName,
        active: true,
        emailVerified: false,
        emailVerificationToken,
        mobileVerified: false
      });
      await newAdmin.save({ session });

      // Create Main Branch
      const newBranch = new Branch({
        _id: branchId,
        labId,
        name: 'Main Branch',
        address: `${address}, ${city}`,
        manager: adminName,
        workingHours: '08:00 - 20:00',
        contact: mobile
      });
      await newBranch.save({ session });

      // Create Default Settings templates
      const defaultSettings = [
        { type: 'Laboratory', settings: { logo: '🔬', brandColor: brandColor || '#3498db', timeZone: 'Asia/Kolkata', currency: '₹' } },
        { type: 'Billing', settings: { gstRate: 5, defaultPaymentMode: 'Cash', invoicePrefix: 'INV-' } },
        { type: 'Report', settings: { showQrCode: true, defaultPathologistSign: adminName + ', MD Pathology', showNablLogo: true, headerText: name.toUpperCase() + ' DIAGNOSTICS', footerText: 'ISO 9001:2015 and NABL Certified Report.' } },
        { type: 'Notification', settings: { sendEmailOnRegister: true, sendSmsOnApprove: false, sendWhatsappOnReady: false } },
        { type: 'Payment', settings: { activeGateways: ['Demo Card'] } }
      ];

      for (let sItem of defaultSettings) {
        await new Setting({
          labId,
          type: sItem.type,
          settings: sItem.settings
        }).save({ session });
      }

      await new Doctor({
        _id: docId,
        labId,
        name: 'Self Referral',
        hospital: 'N/A',
        referralCode: 'SELF',
        commission: 0
      }).save({ session });

      await new Department({ _id: deptId, labId, name: 'Hematology' }).save({ session });
      await new Category({ _id: catId, labId, name: 'Blood' }).save({ session });
      
      const newTest = new Test({
        _id: testId,
        labId,
        name: 'Complete Blood Count (CBC)',
        code: 'CBC',
        departmentId: deptId,
        categoryId: catId,
        sampleType: 'Whole Blood EDTA',
        sampleQty: '2 mL',
        price: 350,
        emergencyPrice: 450,
        tat: 6,
        status: 'Active'
      });
      await newTest.save({ session });

      await new Parameter({ _id: prmId1, testId, name: 'Hemoglobin', unit: 'g/dL', maleRange: { min: 13.5, max: 17.5 }, femaleRange: { min: 12.0, max: 15.5 }, childRange: { min: 11.0, max: 14.0 }, criticalLow: 7, criticalHigh: 20, decimalPlaces: 1, displayOrder: 1 }).save({ session });
      await new Parameter({ _id: prmId2, testId, name: 'Total WBC', unit: '/cumm', maleRange: { min: 4000, max: 11000 }, femaleRange: { min: 4000, max: 11000 }, childRange: { min: 5000, max: 15000 }, criticalLow: 2000, criticalHigh: 30000, decimalPlaces: 0, displayOrder: 2 }).save({ session });

      // Create Registration Audit Log
      await new AuditLog({
        userId: adminUserId,
        labId,
        action: 'Registration',
        ip: req.ip || '127.0.0.1',
        details: `Laboratory '${name}' registered successfully with 2-day free trial. Sequential ID generated: ${labId}`
      }).save({ session });

      await session.commitTransaction();
      transactionCompleted = true;
      console.log(`[PASS] Transaction completed successfully. Lab generated: ${labId}`);

    } catch (transactionErr) {
      await session.abortTransaction();
      console.log('[WARN] Transaction aborted. Falling back to clean sequential operations.', transactionErr.message);

      // Handle standalone MongoDB sequential rollback emulation
      if (transactionErr.message.includes('replica set') || transactionErr.message.includes('Transaction') || transactionErr.message.includes('transactions')) {
        // Run operations sequentially and manually rollback on failure
        labId = await getNextSequenceValue('LAB');
        adminUserId = await getNextSequenceValue('USR');
        branchId = await getNextSequenceValue('BRN');
        docId = await getNextSequenceValue('DOC');
        deptId = await getNextSequenceValue('DPT');
        catId = await getNextSequenceValue('CAT');
        testId = await getNextSequenceValue('TST');
        prmId1 = await getNextSequenceValue('PRM');
        prmId2 = await getNextSequenceValue('PRM');

        const rollbackDocs = { lab: null, admin: null, branch: null, settings: [], doctor: null, dept: null, cat: null, test: null };

        try {
          // Lab
          const newLab = new Laboratory({
            _id: labId,
            name,
            address,
            city,
            state,
            country,
            pincode,
            phone: mobile,
            email: email.toLowerCase(),
            GST: GST || '',
            licenseNumber: licenseNumber || '',
            brandColor: brandColor || '#3498db',
            active: true,
            subscriptionStatus: 'Trial',
            trialStartDate: new Date(),
            trialExpiryDate: new Date(Date.now() + 48 * 60 * 60 * 1000),
            profileCompleted: false
          });
          rollbackDocs.lab = await newLab.save();

          // Admin User
          const newAdmin = new User({
            _id: adminUserId,
            labId,
            branchId,
            username: email.toLowerCase(),
            email: email.toLowerCase(),
            mobile,
            password,
            role: 'Laboratory Admin',
            name: adminName,
            active: true,
            emailVerified: false,
            emailVerificationToken,
            mobileVerified: false
          });
          rollbackDocs.admin = await newAdmin.save();

          // Branch
          const newBranch = new Branch({
            _id: branchId,
            labId,
            name: 'Main Branch',
            address: `${address}, ${city}`,
            manager: adminName,
            workingHours: '08:00 - 20:00',
            contact: mobile
          });
          rollbackDocs.branch = await newBranch.save();

          // Settings
          const defaultSettings = [
            { type: 'Laboratory', settings: { logo: '🔬', brandColor: brandColor || '#3498db', timeZone: 'Asia/Kolkata', currency: '₹' } },
            { type: 'Billing', settings: { gstRate: 5, defaultPaymentMode: 'Cash', invoicePrefix: 'INV-' } },
            { type: 'Report', settings: { showQrCode: true, defaultPathologistSign: adminName + ', MD Pathology', showNablLogo: true, headerText: name.toUpperCase() + ' DIAGNOSTICS', footerText: 'ISO 9001:2015 and NABL Certified Report.' } },
            { type: 'Notification', settings: { sendEmailOnRegister: true, sendSmsOnApprove: false, sendWhatsappOnReady: false } },
            { type: 'Payment', settings: { activeGateways: ['Demo Card'] } }
          ];

          for (let sItem of defaultSettings) {
            const savedSetting = await new Setting({ labId, type: sItem.type, settings: sItem.settings }).save();
            rollbackDocs.settings.push(savedSetting);
          }

          rollbackDocs.doctor = await new Doctor({ _id: docId, labId, name: 'Self Referral', hospital: 'N/A', referralCode: 'SELF', commission: 0 }).save();
          rollbackDocs.dept = await new Department({ _id: deptId, labId, name: 'Hematology' }).save();
          rollbackDocs.cat = await new Category({ _id: catId, labId, name: 'Blood' }).save();

          const newTest = new Test({
            _id: testId,
            labId,
            name: 'Complete Blood Count (CBC)',
            code: 'CBC',
            departmentId: deptId,
            categoryId: catId,
            sampleType: 'Whole Blood EDTA',
            sampleQty: '2 mL',
            price: 350,
            emergencyPrice: 450,
            tat: 6,
            status: 'Active'
          });
          rollbackDocs.test = await newTest.save();

          await new Parameter({ _id: prmId1, testId, name: 'Hemoglobin', unit: 'g/dL', maleRange: { min: 13.5, max: 17.5 }, femaleRange: { min: 12.0, max: 15.5 }, childRange: { min: 11.0, max: 14.0 }, criticalLow: 7, criticalHigh: 20, decimalPlaces: 1, displayOrder: 1 }).save();
          await new Parameter({ _id: prmId2, testId, name: 'Total WBC', unit: '/cumm', maleRange: { min: 4000, max: 11000 }, femaleRange: { min: 4000, max: 11000 }, childRange: { min: 5000, max: 15000 }, criticalLow: 2000, criticalHigh: 30000, decimalPlaces: 0, displayOrder: 2 }).save();

          // Audit Log
          await new AuditLog({
            userId: adminUserId,
            labId,
            action: 'Registration',
            ip: req.ip || '127.0.0.1',
            details: `Laboratory '${name}' registered sequentially (standalone fallback). Generated ID: ${labId}`
          }).save();

          transactionCompleted = true;

        } catch (rollbackErr) {
          console.error('[CRITICAL] Sequential processing failed, running manual rollback.', rollbackErr.message);
          // Run cleanups
          if (rollbackDocs.lab) await Laboratory.deleteOne({ _id: labId });
          if (rollbackDocs.admin) await User.deleteOne({ _id: adminUserId });
          if (rollbackDocs.branch) await Branch.deleteOne({ _id: branchId });
          for (let s of rollbackDocs.settings) {
            await Setting.deleteOne({ _id: s._id });
          }
          if (rollbackDocs.doctor) await Doctor.deleteOne({ _id: rollbackDocs.doctor._id });
          if (rollbackDocs.dept) await Department.deleteOne({ _id: rollbackDocs.dept._id });
          if (rollbackDocs.cat) await Category.deleteOne({ _id: rollbackDocs.cat._id });
          if (rollbackDocs.test) await Test.deleteOne({ _id: rollbackDocs.test._id });
          if (testId) {
            await Parameter.deleteMany({ testId: testId });
          }

          throw new Error('Registration failed. Rolled back partial database entries: ' + rollbackErr.message);
        }
      } else {
        throw transactionErr;
      }
    } finally {
      session.endSession();
    }
    if (transactionCompleted) {
      console.log(`Registration OTP Log: Verification Token for email is [ ${emailVerificationToken} ]`);
      return sendResponse(res, 201, true, 'Laboratory tenant registered successfully. Verify email using developer token.', {
        labId,
        adminUserId,
        verificationToken: emailVerificationToken
      });
    } else {
      return sendResponse(res, 500, false, 'Failed to complete registration transaction.');
    }

  } catch (error) {
    return sendResponse(res, 500, false, 'Registration Error: ' + error.message);
  }
});

// Helper to verify laboratory active and subscription status
async function checkLabSubscription(labId, res) {
  if (!labId) return { allowed: true };
  const lab = await Laboratory.findById(labId);
  if (!lab) {
    return { allowed: false, response: sendResponse(res, 404, false, 'Laboratory profile not found.') };
  }

  const today = new Date();
  if (lab.subscriptionStatus === 'Trial' && lab.trialExpiryDate && lab.trialExpiryDate < today) {
    lab.subscriptionStatus = 'Expired';
    lab.active = false;
    await lab.save();
  } else if (lab.subscriptionStatus === 'Active' && lab.subscriptionExpiryDate && lab.subscriptionExpiryDate < today) {
    lab.subscriptionStatus = 'Expired';
    lab.active = false;
    await lab.save();
  }

  if (lab.subscriptionStatus === 'Expired') {
    return { allowed: false, response: sendResponse(res, 403, false, 'Your laboratory subscription has expired. Please select a plan.', null, 'Expired') };
  }

  if (lab.subscriptionStatus === 'Suspended') {
    return { allowed: false, response: sendResponse(res, 403, false, 'Your laboratory account is suspended by the platform administrator.', null, 'Suspended') };
  }

  return { allowed: true, lab };
}

// GET /api/tenant/all-data - Retrieve all tenant-associated records
router.get('/all-data', protect, async (req, res) => {
  try {
    const labId = req.user.labId;
    const subCheck = await checkLabSubscription(labId, res);
    if (!subCheck.allowed) return subCheck.response;

    const branches = await Branch.find({ labId });
    const users = await User.find({ labId }).select('-password');
    const doctors = await Doctor.find({ labId });
    const patients = await Patient.find({ labId });
    const samples = await Sample.find({ labId });
    const departments = await Department.find({ labId });
    const categories = await Category.find({ labId });
    const tests = await Test.find({ labId });
    const settings = await Setting.find({ labId });
    const billing = await Billing.find({ labId });

    // Fetch parameters for all matching tests
    const testIds = tests.map(t => t._id.toString());
    const parameters = await Parameter.find({ testId: { $in: testIds } });

    // Format rolePermissions map if missing on the client
    const rolePermissions = req.user.role === 'Super Admin' ? {} : null;

    sendResponse(res, 200, true, 'Data fetched successfully.', {
      branches,
      users,
      doctors,
      patients,
      samples,
      departments,
      categories,
      tests,
      parameters,
      settings,
      billing,
      rolePermissions
    });
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/sync - Generic sync operation
router.post('/sync', protect, async (req, res) => {
  const { collection, action, data } = req.body;
  const labId = req.user.labId;
  const subCheck = await checkLabSubscription(labId, res);
  if (!subCheck.allowed) return subCheck.response;

  if (!collection || !action || !data) {
    return sendResponse(res, 400, false, 'Invalid sync payload.');
  }

  try {
    let Model;
    switch (collection) {
      case 'branches': Model = Branch; break;
      case 'users': Model = User; break;
      case 'doctors': Model = Doctor; break;
      case 'patients': Model = Patient; break;
      case 'samples': Model = Sample; break;
      case 'departments': Model = Department; break;
      case 'categories': Model = Category; break;
      case 'tests': Model = Test; break;
      case 'parameters': Model = Parameter; break;
      case 'settings': Model = Setting; break;
      default:
        return sendResponse(res, 400, false, 'Invalid collection name.');
    }

    if (action === 'insert') {
      if (collection !== 'parameters') {
        data.labId = labId;
      }
      
      if (!data._id) {
        const prefixes = { branches: 'BRN', users: 'USR', doctors: 'DOC', patients: 'PAT', samples: 'SMP', departments: 'DPT', categories: 'CAT', tests: 'TST', parameters: 'PRM', settings: 'SET' };
        const prefix = prefixes[collection] || 'OBJ';
        data._id = await getNextSequenceValue(prefix);
      }

      const newDoc = new Model(data);
      await newDoc.save();
      return sendResponse(res, 201, true, 'Document created successfully.', newDoc);
    } 
    
    if (action === 'update') {
      const id = data._id || data.id;
      delete data._id;
      delete data.id;

      const updatedDoc = await Model.findOneAndUpdate(
        { _id: id },
        { $set: data },
        { new: true, runValidators: true }
      );
      if (!updatedDoc) {
        return sendResponse(res, 404, false, 'Document not found for updates.');
      }
      return sendResponse(res, 200, true, 'Document updated successfully.', updatedDoc);
    } 
    
    if (action === 'delete') {
      const id = data._id || data.id;
      const deletedDoc = await Model.findOneAndDelete({ _id: id });
      if (!deletedDoc) {
        return sendResponse(res, 404, false, 'Document not found for deletion.');
      }
      return sendResponse(res, 200, true, 'Document deleted successfully.');
    }

    return sendResponse(res, 400, false, 'Invalid sync action.');
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// GET /api/tenant/profile - Retrieve details of current lab
router.get('/profile', protect, async (req, res) => {
  try {
    const lab = await Laboratory.findById(req.user.labId).populate('currentPlanId');
    if (!lab) {
      return sendResponse(res, 404, false, 'Laboratory not found.');
    }
    sendResponse(res, 200, true, 'Profile fetched successfully.', lab);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// PUT /api/tenant/profile - Update settings/branding for current lab
router.put('/profile', protect, async (req, res) => {
  try {
    const allowedUpdates = [
      'name', 'logo', 'address', 'city', 'state', 'country', 'pincode',
      'phone', 'email', 'GST', 'NABL', 'licenseNumber', 'website', 
      'qrLink', 'digitalSignature', 'reportHeader', 'reportFooter', 
      'timeZone', 'currency', 'brandColor', 'profileCompleted'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedLab = await Laboratory.findByIdAndUpdate(
      req.user.labId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    // Save Profile Update Audit Log
    await new AuditLog({
      userId: req.user._id,
      labId: req.user.labId,
      action: 'Profile Update',
      ip: req.ip || '127.0.0.1',
      details: 'Updated laboratory profile parameters.'
    }).save();

    sendResponse(res, 200, true, 'Profile updated successfully.', updatedLab);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/profile/complete - Finish the mandatory setup wizard
router.post('/profile/complete', protect, async (req, res) => {
  const { city, state, country, pincode, licenseNumber, billingGstRate, reportHeader, reportFooter } = req.body;

  if (!city || !state || !country || !pincode) {
    return sendResponse(res, 400, false, 'Missing required location settings.');
  }

  try {
    // 1. Update Laboratory Profile completing verification
    const lab = await Laboratory.findByIdAndUpdate(
      req.user.labId,
      {
        $set: {
          city, state, country, pincode,
          licenseNumber: licenseNumber || '',
          profileCompleted: true
        }
      },
      { new: true }
    );

    // 2. Save Billing Settings
    if (billingGstRate !== undefined) {
      await Setting.findOneAndUpdate(
        { labId: req.user.labId, type: 'Billing' },
        { $set: { 'settings.gstRate': parseFloat(billingGstRate) } },
        { upsert: true }
      );
    }

    // 3. Save Report Settings
    if (reportHeader || reportFooter) {
      await Setting.findOneAndUpdate(
        { labId: req.user.labId, type: 'Report' },
        { 
          $set: { 
            'settings.headerText': reportHeader || '',
            'settings.footerText': reportFooter || ''
          } 
        },
        { upsert: true }
      );
    }

    // 4. Save Settings Update Audit Log
    await new AuditLog({
      userId: req.user._id,
      labId: req.user.labId,
      action: 'Settings Update',
      ip: req.ip || '127.0.0.1',
      details: 'Finished Laboratory Profile Setup Wizard completion.'
    }).save();

    sendResponse(res, 200, true, 'Laboratory profile setup completed successfully!', lab);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// POST /api/tenant/renew - Purchase or renew a subscription plan
router.post('/renew', protect, async (req, res) => {
  const { planId, paymentMethod } = req.body;

  if (!planId || !paymentMethod) {
    return sendResponse(res, 400, false, 'Please select a plan and payment method.');
  }

  try {
    const lab = await Laboratory.findById(req.user.labId);
    if (!lab) {
      return sendResponse(res, 404, false, 'Laboratory profile not found.');
    }

    const plan = await Plan.findById(planId);
    if (!plan || plan.status !== 'Active') {
      return sendResponse(res, 404, false, 'Selected plan is inactive or not found.');
    }

    const gstRate = plan.gstPercent / 100;
    const discountRate = plan.discountPercent / 100;
    const subtotal = plan.price * plan.durationMonths;
    const discountAmount = subtotal * discountRate;
    const taxedAmount = (subtotal - discountAmount) * (1 + gstRate);
    const finalAmount = Math.round(taxedAmount * 100) / 100;

    let startExpiry = new Date();
    if (lab.subscriptionStatus === 'Active' && lab.subscriptionExpiryDate && new Date(lab.subscriptionExpiryDate) > new Date()) {
      startExpiry = new Date(lab.subscriptionExpiryDate);
    }
    
    const extendedExpiry = new Date(startExpiry);
    extendedExpiry.setMonth(extendedExpiry.getMonth() + plan.durationMonths);

    // Update Lab Subscription
    lab.subscriptionStatus = 'Active';
    lab.active = true;
    lab.subscriptionPlan = plan.name;
    lab.subscriptionExpiryDate = extendedExpiry;
    lab.currentPlanId = plan._id;
    await lab.save();

    // Create Invoice Log
    const transactionId = 'TXN-' + Date.now();
    const invoiceNumber = 'INV-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 900000 + 100000);
    
    const newTx = new Transaction({
      labId: lab._id,
      planId: plan._id,
      transactionId,
      amount: finalAmount,
      paymentMethod,
      invoiceNumber,
      paymentStatus: 'Success'
    });
    await newTx.save();

    sendResponse(res, 200, true, `Subscription successfully renewed! Plan active until ${extendedExpiry.toISOString().split('T')[0]}.`, newTx);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

// GET /api/tenant/history - Get payment invoice logs
router.get('/history', protect, async (req, res) => {
  try {
    const history = await Transaction.find({ labId: req.user.labId }).populate('planId').sort({ createdAt: -1 });
    sendResponse(res, 200, true, 'Transaction history fetched.', history);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
});

module.exports = router;

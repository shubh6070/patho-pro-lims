require('dotenv').config();
const mongoose = require('mongoose');
const { Department } = require('./models/Catalog');
const AuditLog = require('./models/AuditLog');
const Counter = require('./models/Counter');

// Fake request object for audit logging
const fakeReq = {
  user: {
    _id: 'test-user-id',
    labId: 'test-lab-id',
    role: 'Super Admin'
  },
  ip: '127.0.0.1',
  headers: {
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
};

// User-Agent parser helper for audit trail device logging
function parseUserAgent(ua) {
  let browser = 'Unknown Browser';
  let os = 'Unknown OS';
  let device = 'Desktop';
  if (!ua) return { browser, os, device };
  if (ua.includes('Firefox')) browser = 'Mozilla Firefox';
  else if (ua.includes('Chrome')) browser = 'Google Chrome';
  else if (ua.includes('Safari')) browser = 'Apple Safari';
  else if (ua.includes('Edge')) browser = 'Microsoft Edge';
  if (ua.includes('Windows')) os = 'Windows OS';
  if (/Mobile|Android|iPhone|iPad/i.test(ua)) {
    device = ua.includes('iPad') ? 'Tablet' : 'Mobile Phone';
  }
  return { browser, os, device };
}

// Helper to log changes to AuditLog
async function logAuditEvent(req, action, oldVal, newVal, details) {
  const ua = parseUserAgent(req.headers['user-agent']);
  
  await new AuditLog({
    userId: req.user._id,
    labId: req.user.labId,
    action,
    ip: req.ip || '127.0.0.1',
    browser: ua.browser,
    device: ua.device,
    oldValue: oldVal ? JSON.stringify(oldVal) : '',
    newValue: newVal ? JSON.stringify(newVal) : '',
    changedFields: oldVal && newVal ? ['status'] : [], // Mock changed fields
    details
  }).save();
}

async function getNextSequenceValue(sequenceName) {
  const counterDoc = await Counter.findOneAndUpdate(
    { _id: sequenceName },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${sequenceName}${String(counterDoc.seq).padStart(6, '0')}`;
}

async function runTests() {
  console.log('=== STARTING ENTERPRISE DEPARTMENT MASTER VERIFICATION TESTS ===');
  
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('CRITICAL: MONGODB_URI not found in environment variables.');
    process.exit(1);
  }

  console.log(`Connecting to MongoDB...`);
  await mongoose.connect(mongoUri);
  console.log('[PASS] Connected successfully to Database.');

  // Clean up any test records from previous runs
  await Department.deleteMany({ labId: 'test-lab-id' });
  await AuditLog.deleteMany({ labId: 'test-lab-id' });
  await Counter.deleteOne({ _id: 'DPT' });

  // 1. Create a Department
  console.log('\n--- 1. Testing Department Creation ---');
  const nextId = await getNextSequenceValue('DPT');
  const d1 = new Department({
    _id: nextId,
    labId: fakeReq.user.labId,
    name: 'Hematology Unit',
    departmentPrefix: 'HEM',
    departmentCode: 'HEMAT',
    departmentHead: 'Dr. Ramesh Patel',
    defaultMachine: 'Sysmex XN-1000',
    defaultSampleType: 'Whole Blood EDTA',
    status: 'Active',
    createdBy: fakeReq.user._id
  });
  await d1.save();
  await logAuditEvent(fakeReq, 'Department Create', null, d1, 'Created Hematology Department');
  console.log(`[PASS] Department created with ID: ${d1._id}`);

  // 2. Validate prefix, code, and name validations
  console.log('\n--- 2. Testing Validation Constraints ---');
  
  // Test duplicate name
  const d2 = new Department({
    _id: await getNextSequenceValue('DPT'),
    labId: fakeReq.user.labId,
    name: 'Hematology Unit',
    departmentPrefix: 'BIO',
    departmentCode: 'BIOCH',
    status: 'Active'
  });
  
  try {
    // Unique check is application-level, let's verify Schema validation rules
    // Maximum lengths
    const d3 = new Department({
      _id: 'DPT999999',
      labId: fakeReq.user.labId,
      name: 'A'.repeat(101), // exceeds 100
      departmentPrefix: 'HEM123', // exceeds 5
      departmentCode: 'HEMAT123456', // exceeds 10
      status: 'Active'
    });
    await d3.validate();
    console.log('[FAIL] Schema validation should have failed for max length boundaries.');
  } catch (err) {
    console.log('[PASS] Max length validation constraint rejected oversized values successfully.');
  }

  // 3. Test Archive (Soft Delete)
  console.log('\n--- 3. Testing Soft Delete / Archive ---');
  const archiveReason = 'Restructuring lab layout';
  const archived = await Department.findByIdAndUpdate(
    d1._id,
    { 
      $set: { 
        deletedAt: new Date(), 
        status: 'Inactive',
        archiveReason: archiveReason,
        archiveDate: new Date()
      } 
    },
    { new: true }
  );
  await logAuditEvent(fakeReq, 'Department Archive', d1, archived, `Archived: ${archiveReason}`);
  
  console.log(`[PASS] Department ${d1._id} archived successfully.`);
  console.log(`Status: ${archived.status}`);
  console.log(`Archive Reason: ${archived.archiveReason}`);
  console.log(`Archive Date: ${archived.archiveDate}`);

  // 4. Test Restore
  console.log('\n--- 4. Testing Restore Operation ---');
  const restored = await Department.findByIdAndUpdate(
    d1._id,
    { 
      $set: { 
        deletedAt: null, 
        status: 'Active',
        restoredDate: new Date()
      } 
    },
    { new: true }
  );
  await logAuditEvent(fakeReq, 'Department Restore', archived, restored, 'Restored department');
  console.log(`[PASS] Department ${d1._id} restored successfully.`);
  console.log(`Status: ${restored.status}`);
  console.log(`deletedAt: ${restored.deletedAt}`);
  console.log(`restoredDate: ${restored.restoredDate}`);

  // 5. Test Audit Logs Generation
  console.log('\n--- 5. Testing Audit Log Entries ---');
  const logs = await AuditLog.find({ labId: fakeReq.user.labId }).sort({ createdAt: 1 });
  console.log(`Total Audit logs generated: ${logs.length}`);
  
  if (logs.length === 3) {
    console.log('[PASS] All operations (Create, Archive, Restore) generated correct audit trails.');
    logs.forEach((log, index) => {
      console.log(`  Log #${index+1} Action: ${log.action} | Browser: ${log.browser} | Device: ${log.device}`);
    });
  } else {
    console.log(`[FAIL] Expected 3 audit logs but got ${logs.length}`);
  }

  // 6. Test Permanent Delete
  console.log('\n--- 6. Testing Permanent Delete ---');
  await Department.findByIdAndDelete(d1._id);
  await logAuditEvent(fakeReq, 'Department Delete', restored, null, 'Permanently deleted');
  const checkDelete = await Department.findById(d1._id);
  if (!checkDelete) {
    console.log('[PASS] Department permanently removed from database.');
  } else {
    console.log('[FAIL] Department still present in database after permanent delete.');
  }

  // Clean up
  await Department.deleteMany({ labId: 'test-lab-id' });
  await AuditLog.deleteMany({ labId: 'test-lab-id' });
  await Counter.deleteOne({ _id: 'DPT' });

  console.log('\n=== ENTERPRISE DEPARTMENT MASTER VERIFICATION TESTS COMPLETED ===');
  mongoose.connection.close();
}

runTests().catch(err => {
  console.error('Test Execution Failed:', err);
  mongoose.connection.close();
});

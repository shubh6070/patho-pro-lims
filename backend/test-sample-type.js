require('dotenv').config();
const mongoose = require('mongoose');
const { SampleType } = require('./models/Catalog');
const Counter = require('./models/Counter');
const AuditLog = require('./models/AuditLog');

async function getNextSequenceValue(sequenceName) {
  const counterDoc = await Counter.findOneAndUpdate(
    { _id: sequenceName },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${sequenceName}${String(counterDoc.seq).padStart(6, '0')}`;
}

async function runSampleTypeTests() {
  console.log('=== STARTING ENTERPRISE SAMPLE TYPE MASTER VERIFICATION TESTS ===');
  console.log('Connecting to MongoDB...');
  const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/pathopro_lims';
  await mongoose.connect(connStr);
  console.log('[PASS] Connected successfully to Database.\n');

  let successCount = 0;
  let failCount = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      successCount++;
    } else {
      console.error(`[FAIL] ${message}`);
      failCount++;
    }
  }

  const labId = 'LAB000001';
  const userId = 'USR000002';
  let sampleId = '';

  try {
    // Clean up any existing tests
    await SampleType.deleteMany({ sampleCode: 'TST_SMP' });
    await AuditLog.deleteMany({ labId, details: { $regex: /TST_SMP/ } });

    // --- 1. Testing Sample Type Creation ---
    console.log('--- 1. Testing Sample Type Creation ---');
    sampleId = await getNextSequenceValue('SMP');
    
    const newSample = new SampleType({
      _id: sampleId,
      labId,
      sampleCode: 'TST_SMP',
      name: 'Test Serum Sample',
      shortName: 'TSS',
      sampleColor: '#f1c40f',
      tubeColor: '#f39c12',
      defaultContainer: 'Red SST Tube',
      barcodePrefix: 'SRM',
      specimenType: 'Serum',
      collectionMethod: 'Venipuncture',
      collectionInstructions: 'Ensure patient fasting for 8 hours prior.',
      minVolume: 2.0,
      maxVolume: 5.0,
      stabilityTime: '48 Hours',
      transportMethod: 'Cold Chain',
      biohazardLevel: 'Level 2',
      status: 'Active',
      displayOrder: 15,
      description: 'Test serum template sample type',
      notes: 'Test creation',
      createdBy: userId,
      updatedBy: userId,

      barcodeLength: 12,
      barcodeFormat: 'Code128',
      barcodeAutoGenerate: true,
      barcodeSuffix: 'S',
      barcodeExample: 'SRM12345678S',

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
        clotted: true,
        wrongContainer: true,
        leaking: true,
        expired: true,
        contaminated: true,
        brokenTube: true
      },

      supportedStages: ['Collected', 'Received', 'Processing', 'Stored', 'Rejected', 'Disposed'],
      defaultStage: 'Collected'
    });

    await newSample.save();
    assert(newSample._id === sampleId, `Sample Type created successfully with ID: ${newSample._id}`);
    assert(newSample.barcodeLength === 12, 'Barcode Length correctly set to 12.');
    assert(newSample.rejectionRules.hemolysed === true, 'Structured Rejection rules correctly persisted.');
    assert(newSample.storageTemp === '2-8°C', 'Storage temperature setting matches requirement.');

    // Save initial audit log
    await new AuditLog({
      userId,
      labId,
      action: 'Sample Type Create',
      ip: '127.0.0.1',
      browser: 'Google Chrome',
      device: 'Desktop',
      oldValue: '',
      newValue: JSON.stringify(newSample),
      changedFields: [],
      details: 'Created sample type TST_SMP'
    }).save();

    // --- 2. Testing Validation Constraints ---
    console.log('\n--- 2. Testing Validation Constraints ---');
    try {
      const invalidSample = new SampleType({
        _id: await getNextSequenceValue('SMP'),
        labId,
        sampleCode: 'TST_SMP_OVERSIZE_LIMIT_CODE', // Exceeds 10 chars
        name: 'Invalid Sample Code Length'
      });
      await invalidSample.save();
      assert(false, 'Oversized sampleCode should have failed database validation.');
    } catch (err) {
      assert(err.message.includes('sampleCode: Path `sampleCode`'), `Oversized sampleCode rejected successfully: ${err.message}`);
    }

    try {
      const invalidInstructions = new SampleType({
        _id: await getNextSequenceValue('SMP'),
        labId,
        sampleCode: 'T_INSTR',
        name: 'Invalid Instructions Length',
        collectionInstructions: 'A'.repeat(550) // Exceeds 500 chars
      });
      await invalidInstructions.save();
      assert(false, 'Oversized collectionInstructions should have failed database validation.');
    } catch (err) {
      assert(err.message.includes('collectionInstructions: Path `collectionInstructions`'), `Oversized collectionInstructions rejected successfully: ${err.message}`);
    }

    // --- 3. Testing Soft Delete / Archive ---
    console.log('\n--- 3. Testing Soft Delete / Archive ---');
    const oldSampleObj = await SampleType.findById(sampleId);
    const archived = await SampleType.findByIdAndUpdate(
      sampleId,
      {
        $set: {
          deletedAt: new Date(),
          status: 'Inactive',
          archiveReason: 'Equipment breakdown',
          archiveDate: new Date()
        }
      },
      { new: true }
    );
    assert(archived.status === 'Inactive', 'Archived sample type set to Inactive.');
    assert(archived.deletedAt !== null, 'deletedAt timestamp correctly updated.');
    assert(archived.archiveReason === 'Equipment breakdown', `Archive reason logged successfully: "${archived.archiveReason}"`);

    // Audit log
    await new AuditLog({
      userId,
      labId,
      action: 'Sample Type Archive',
      ip: '127.0.0.1',
      browser: 'Google Chrome',
      device: 'Desktop',
      oldValue: JSON.stringify(oldSampleObj),
      newValue: JSON.stringify(archived),
      changedFields: ['status', 'deletedAt', 'archiveReason', 'archiveDate'],
      details: 'Archived sample type TST_SMP'
    }).save();

    // --- 4. Testing Restore Operation ---
    console.log('\n--- 4. Testing Restore Operation ---');
    const oldArchivedObj = await SampleType.findById(sampleId);
    const restored = await SampleType.findByIdAndUpdate(
      sampleId,
      {
        $set: {
          deletedAt: null,
          status: 'Active',
          restoredDate: new Date()
        }
      },
      { new: true }
    );
    assert(restored.status === 'Active', 'Restored sample type set to Active.');
    assert(restored.deletedAt === null, 'deletedAt timestamp cleared successfully.');
    assert(restored.restoredDate !== null, 'restoredDate timestamp populated.');

    // Audit log
    await new AuditLog({
      userId,
      labId,
      action: 'Sample Type Restore',
      ip: '127.0.0.1',
      browser: 'Google Chrome',
      device: 'Desktop',
      oldValue: JSON.stringify(oldArchivedObj),
      newValue: JSON.stringify(restored),
      changedFields: ['status', 'deletedAt', 'restoredDate'],
      details: 'Restored sample type TST_SMP'
    }).save();

    // --- 5. Testing Audit Log Entries ---
    console.log('\n--- 5. Testing Audit Log Entries ---');
    const logs = await AuditLog.find({ labId, details: { $regex: /TST_SMP/ } }).sort({ createdAt: 1 });
    assert(logs.length === 3, `Total Audit logs generated: ${logs.length}`);
    assert(logs[0].action === 'Sample Type Create', 'Log #1 Action is Sample Type Create.');
    assert(logs[1].action === 'Sample Type Archive', 'Log #2 Action is Sample Type Archive.');
    assert(logs[1].changedFields.includes('archiveReason'), 'Log #2 registers "archiveReason" in changedFields.');
    assert(logs[2].action === 'Sample Type Restore', 'Log #3 Action is Sample Type Restore.');

    // --- 6. Testing Permanent Delete ---
    console.log('\n--- 6. Testing Permanent Delete ---');
    await SampleType.findByIdAndDelete(sampleId);
    const deletedCheck = await SampleType.findById(sampleId);
    assert(deletedCheck === null, 'Sample type permanently removed from database.');

  } catch (err) {
    console.error('Test Execution Error:', err);
    failCount++;
  }

  console.log('\n=== ENTERPRISE SAMPLE TYPE MASTER VERIFICATION TESTS COMPLETED ===');
  console.log(`PASS: ${successCount}, FAIL: ${failCount}`);
  
  if (failCount > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runSampleTypeTests();

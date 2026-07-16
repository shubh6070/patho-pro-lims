const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { SampleType } = require('../models/Catalog');
const Counter = require('../models/Counter');
const AuditLog = require('../models/AuditLog');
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
  else if (ua.includes('Macintosh') || ua.includes('Mac OS')) os = 'Mac OS';
  else if (ua.includes('Linux')) os = 'Linux OS';
  else if (ua.includes('Android')) os = 'Android OS';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

  if (/Mobile|Android|iPhone|iPad/i.test(ua)) {
    device = ua.includes('iPad') ? 'Tablet' : 'Mobile Phone';
  }

  return { browser, os, device };
}

// Helper to compile changed fields list
function getChangedFields(oldObj, newObj) {
  const changes = [];
  const keysToCompare = [
    'name', 'sampleCode', 'shortName', 'sampleColor', 'tubeColor',
    'defaultContainer', 'barcodePrefix', 'specimenType', 'collectionMethod',
    'collectionInstructions', 'minVolume', 'maxVolume', 'stabilityTime',
    'transportMethod', 'biohazardLevel', 'status', 'displayOrder',
    'description', 'notes', 'barcodeLength', 'barcodeFormat', 'barcodeAutoGenerate',
    'barcodeSuffix', 'barcodeExample', 'labelWidth', 'labelHeight', 'printOrientation',
    'qrCodeEnabled', 'barcodeEnabled', 'defaultPrinter', 'collectionPriority',
    'homeCollectionAllowed', 'collectionTimeLimit', 'collectionReminder', 'storageTemp',
    'storageCondition', 'maxStorageDuration', 'supportedStages', 'defaultStage'
  ];
  keysToCompare.forEach(key => {
    if (JSON.stringify(oldObj[key]) !== JSON.stringify(newObj[key])) {
      changes.push(key);
    }
  });
  return changes;
}

// Helper to log changes to AuditLog
async function logAuditEvent(req, action, oldVal, newVal, details) {
  const ua = parseUserAgent(req.headers['user-agent']);
  const changes = oldVal && newVal ? getChangedFields(oldVal, newVal) : [];
  
  await new AuditLog({
    userId: req.user._id,
    labId: req.user.labId,
    action,
    ip: req.ip || '127.0.0.1',
    browser: ua.browser,
    device: ua.device,
    oldValue: oldVal ? JSON.stringify(oldVal) : '',
    newValue: newVal ? JSON.stringify(newVal) : '',
    changedFields: changes,
    details
  }).save();
}

// Granular Role Permission Matrix Middleware
function checkPermission(permission) {
  return (req, res, next) => {
    const role = req.user.role;
    let allowed = false;

    if (role === 'Super Admin') {
      allowed = true;
    } else if (role === 'Laboratory Admin') {
      const adminPerms = [
        'Sample Type View', 'Sample Type Create', 'Sample Type Edit',
        'Sample Type Delete', 'Sample Type Import', 'Sample Type Export', 'Sample Type Print'
      ];
      if (adminPerms.includes(permission)) {
        allowed = true;
      }
    } else if (role === 'Technician') {
      // Technicians have View permissions
      const techPerms = ['Sample Type View', 'Sample Type Export', 'Sample Type Print'];
      if (techPerms.includes(permission)) {
        allowed = true;
      }
    } else if (['Receptionist', 'Pathologist', 'Accountant', 'Inventory Manager'].includes(role)) {
      const viewPerms = ['Sample Type View', 'Sample Type Export', 'Sample Type Print'];
      if (viewPerms.includes(permission)) {
        allowed = true;
      }
    }

    if (allowed) {
      next();
    } else {
      return sendResponse(res, 403, false, `Access Denied: You do not have the required permission (${permission}) to perform this action.`, null, 'Forbidden');
    }
  };
}

// POST /api/sample-types/validate-field - Real-time typing validator
router.post('/validate-field', protect, checkPermission('Sample Type View'), async (req, res) => {
  const { field, value, excludeId } = req.body;
  if (!field || value === undefined) {
    return sendResponse(res, 400, false, 'Invalid validation payload.');
  }

  try {
    const labId = req.user.labId;
    const query = { labId, deletedAt: null };
    
    if (field === 'name') {
      query.name = { $regex: new RegExp(`^${value.trim()}$`, 'i') };
    } else if (field === 'code') {
      query.sampleCode = value.trim().toUpperCase();
    } else {
      return sendResponse(res, 400, false, 'Invalid field selection.');
    }

    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const exists = await SampleType.findOne(query);
    return res.json({
      success: true,
      isDuplicate: !!exists
    });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// GET /api/sample-types - Search, filter, paginate, sort
router.get('/', protect, checkPermission('Sample Type View'), async (req, res) => {
  try {
    const labId = req.user.labId;
    const { 
      search, status, homeCollection, fastingRequired, tubeColor, defaultContainer, startDate, endDate, showArchived,
      sortBy = 'displayOrder', sortOrder = 'asc', page = 1, limit = 100 
    } = req.query;

    const query = { labId };

    // Handle soft delete / archive filtering
    if (showArchived === 'true') {
      query.deletedAt = { $ne: null };
    } else if (showArchived === 'false') {
      query.deletedAt = null;
    }

    if (status) {
      query.status = status;
    }

    if (homeCollection === 'true') {
      query.homeCollectionAllowed = true;
    } else if (homeCollection === 'false') {
      query.homeCollectionAllowed = false;
    }

    if (fastingRequired === 'true') {
      query.requiresFasting = true;
    } else if (fastingRequired === 'false') {
      query.requiresFasting = false;
    }

    if (tubeColor) {
      query.tubeColor = { $regex: new RegExp(tubeColor, 'i') };
    }

    if (defaultContainer) {
      query.defaultContainer = { $regex: new RegExp(defaultContainer, 'i') };
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Text search across sampleCode, name, specimenType, defaultContainer
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { sampleCode: searchRegex },
        { specimenType: searchRegex },
        { defaultContainer: searchRegex }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const sampleTypes = await SampleType.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await SampleType.countDocuments(query);

    return res.json({
      success: true,
      message: 'Sample types fetched successfully.',
      data: {
        sampleTypes,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      },
      errors: null,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// GET /api/sample-types/:id - Get single sample type
router.get('/:id', protect, checkPermission('Sample Type View'), async (req, res) => {
  try {
    const sampleType = await SampleType.findOne({ _id: req.params.id, labId: req.user.labId });
    if (!sampleType) {
      return sendResponse(res, 404, false, 'Sample type not found.');
    }
    return sendResponse(res, 200, true, 'Sample type details loaded.', sampleType);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/sample-types - Create new sample type
router.post('/', protect, checkPermission('Sample Type Create'), async (req, res) => {
  const {
    name, sampleCode, shortName, sampleColor, tubeColor, defaultContainer,
    barcodePrefix, specimenType, collectionMethod, collectionInstructions,
    minVolume, maxVolume, stabilityTime, transportMethod, biohazardLevel,
    status, displayOrder, description, notes,
    barcodeLength, barcodeFormat, barcodeAutoGenerate, barcodeSuffix, barcodeExample,
    labelWidth, labelHeight, printOrientation, qrCodeEnabled, barcodeEnabled, defaultPrinter,
    collectionPriority, homeCollectionAllowed, collectionTimeLimit, collectionReminder,
    storageTemp, storageCondition, maxStorageDuration, rejectionRules, supportedStages, defaultStage
  } = req.body;

  if (!name || !sampleCode) {
    return sendResponse(res, 400, false, 'Sample Name and Sample Code are required.');
  }

  const labId = req.user.labId;

  try {
    const cleanCode = sampleCode.trim().toUpperCase();
    const cleanName = name.trim();

    const duplicateCode = await SampleType.findOne({ labId, sampleCode: cleanCode, deletedAt: null });
    if (duplicateCode) {
      return sendResponse(res, 409, false, `Sample Code '${cleanCode}' is already in use.`);
    }

    const duplicateName = await SampleType.findOne({ labId, name: { $regex: new RegExp(`^${cleanName}$`, 'i') }, deletedAt: null });
    if (duplicateName) {
      return sendResponse(res, 409, false, `Sample Type name '${cleanName}' is already registered.`);
    }

    const nextId = await getNextSequenceValue('SMP');

    const newSample = new SampleType({
      _id: nextId,
      labId,
      name: cleanName,
      sampleCode: cleanCode,
      shortName: shortName || '',
      sampleColor: sampleColor || '#3498db',
      tubeColor: tubeColor || '#7f8c8d',
      defaultContainer: defaultContainer || '',
      barcodePrefix: barcodePrefix || '',
      specimenType: specimenType || '',
      collectionMethod: collectionMethod || '',
      collectionInstructions: collectionInstructions || '',
      minVolume: minVolume || 0.0,
      maxVolume: maxVolume || 0.0,
      stabilityTime: stabilityTime || '',
      transportMethod: transportMethod || '',
      biohazardLevel: biohazardLevel || '',
      status: status || 'Active',
      displayOrder: displayOrder || 0,
      description: description || '',
      notes: notes || '',
      createdBy: req.user._id,
      updatedBy: req.user._id,

      // Barcode Configuration
      barcodeLength: barcodeLength || 12,
      barcodeFormat: barcodeFormat || 'Code128',
      barcodeAutoGenerate: barcodeAutoGenerate !== undefined ? barcodeAutoGenerate : true,
      barcodeSuffix: barcodeSuffix || '',
      barcodeExample: barcodeExample || '',

      // Label Printing
      labelWidth: labelWidth || 50,
      labelHeight: labelHeight || 30,
      printOrientation: printOrientation || 'Landscape',
      qrCodeEnabled: qrCodeEnabled !== undefined ? qrCodeEnabled : true,
      barcodeEnabled: barcodeEnabled !== undefined ? barcodeEnabled : true,
      defaultPrinter: defaultPrinter || 'Zebra ZD420',

      // Collection Settings
      collectionPriority: collectionPriority || 'Routine',
      homeCollectionAllowed: homeCollectionAllowed !== undefined ? homeCollectionAllowed : true,
      collectionTimeLimit: collectionTimeLimit || 60,
      collectionReminder: collectionReminder !== undefined ? collectionReminder : false,

      // Storage Settings
      storageTemp: storageTemp || 'Room Temperature',
      storageCondition: storageCondition || '',
      maxStorageDuration: maxStorageDuration || 48,

      // Rejection Rules
      rejectionRules: rejectionRules || {},

      // Life Cycle
      supportedStages: supportedStages || ['Collected', 'Received', 'Processing', 'Stored', 'Rejected', 'Disposed'],
      defaultStage: defaultStage || 'Collected'
    });

    await newSample.save();

    // Log Audit Event
    await logAuditEvent(req, 'Sample Type Create', null, newSample, `Created new sample type: ${cleanName} (${cleanCode})`);

    return sendResponse(res, 201, true, 'Sample type created successfully.', newSample);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// PUT /api/sample-types/:id - Update sample type
router.put('/:id', protect, checkPermission('Sample Type Edit'), async (req, res) => {
  const labId = req.user.labId;

  try {
    const oldSample = await SampleType.findOne({ _id: req.params.id, labId });
    if (!oldSample) {
      return sendResponse(res, 404, false, 'Sample type not found.');
    }

    const {
      name, sampleCode, shortName, sampleColor, tubeColor, defaultContainer,
      barcodePrefix, specimenType, collectionMethod, collectionInstructions,
      minVolume, maxVolume, stabilityTime, transportMethod, biohazardLevel,
      status, displayOrder, description, notes,
      barcodeLength, barcodeFormat, barcodeAutoGenerate, barcodeSuffix, barcodeExample,
      labelWidth, labelHeight, printOrientation, qrCodeEnabled, barcodeEnabled, defaultPrinter,
      collectionPriority, homeCollectionAllowed, collectionTimeLimit, collectionReminder,
      storageTemp, storageCondition, maxStorageDuration, rejectionRules, supportedStages, defaultStage
    } = req.body;

    // Uniqueness validation
    if (sampleCode) {
      const cleanCode = sampleCode.trim().toUpperCase();
      const duplicate = await SampleType.findOne({ labId, sampleCode: cleanCode, _id: { $ne: req.params.id }, deletedAt: null });
      if (duplicate) return sendResponse(res, 409, false, `Sample Code '${cleanCode}' is already in use.`);
    }

    if (name) {
      const cleanName = name.trim();
      const duplicate = await SampleType.findOne({ labId, name: { $regex: new RegExp(`^${cleanName}$`, 'i') }, _id: { $ne: req.params.id }, deletedAt: null });
      if (duplicate) return sendResponse(res, 409, false, `Sample Type name '${cleanName}' is already registered.`);
    }

    const updateFields = {
      shortName: shortName !== undefined ? shortName : oldSample.shortName,
      sampleColor: sampleColor !== undefined ? sampleColor : oldSample.sampleColor,
      tubeColor: tubeColor !== undefined ? tubeColor : oldSample.tubeColor,
      defaultContainer: defaultContainer !== undefined ? defaultContainer : oldSample.defaultContainer,
      barcodePrefix: barcodePrefix !== undefined ? barcodePrefix : oldSample.barcodePrefix,
      specimenType: specimenType !== undefined ? specimenType : oldSample.specimenType,
      collectionMethod: collectionMethod !== undefined ? collectionMethod : oldSample.collectionMethod,
      collectionInstructions: collectionInstructions !== undefined ? collectionInstructions : oldSample.collectionInstructions,
      minVolume: minVolume !== undefined ? minVolume : oldSample.minVolume,
      maxVolume: maxVolume !== undefined ? maxVolume : oldSample.maxVolume,
      stabilityTime: stabilityTime !== undefined ? stabilityTime : oldSample.stabilityTime,
      transportMethod: transportMethod !== undefined ? transportMethod : oldSample.transportMethod,
      biohazardLevel: biohazardLevel !== undefined ? biohazardLevel : oldSample.biohazardLevel,
      status: status !== undefined ? status : oldSample.status,
      displayOrder: displayOrder !== undefined ? displayOrder : oldSample.displayOrder,
      description: description !== undefined ? description : oldSample.description,
      notes: notes !== undefined ? notes : oldSample.notes,
      updatedBy: req.user._id,
      version: (oldSample.version || 1) + 1,

      barcodeLength: barcodeLength !== undefined ? barcodeLength : oldSample.barcodeLength,
      barcodeFormat: barcodeFormat !== undefined ? barcodeFormat : oldSample.barcodeFormat,
      barcodeAutoGenerate: barcodeAutoGenerate !== undefined ? barcodeAutoGenerate : oldSample.barcodeAutoGenerate,
      barcodeSuffix: barcodeSuffix !== undefined ? barcodeSuffix : oldSample.barcodeSuffix,
      barcodeExample: barcodeExample !== undefined ? barcodeExample : oldSample.barcodeExample,

      labelWidth: labelWidth !== undefined ? labelWidth : oldSample.labelWidth,
      labelHeight: labelHeight !== undefined ? labelHeight : oldSample.labelHeight,
      printOrientation: printOrientation !== undefined ? printOrientation : oldSample.printOrientation,
      qrCodeEnabled: qrCodeEnabled !== undefined ? qrCodeEnabled : oldSample.qrCodeEnabled,
      barcodeEnabled: barcodeEnabled !== undefined ? barcodeEnabled : oldSample.barcodeEnabled,
      defaultPrinter: defaultPrinter !== undefined ? defaultPrinter : oldSample.defaultPrinter,

      collectionPriority: collectionPriority !== undefined ? collectionPriority : oldSample.collectionPriority,
      homeCollectionAllowed: homeCollectionAllowed !== undefined ? homeCollectionAllowed : oldSample.homeCollectionAllowed,
      collectionTimeLimit: collectionTimeLimit !== undefined ? collectionTimeLimit : oldSample.collectionTimeLimit,
      collectionReminder: collectionReminder !== undefined ? collectionReminder : oldSample.collectionReminder,

      storageTemp: storageTemp !== undefined ? storageTemp : oldSample.storageTemp,
      storageCondition: storageCondition !== undefined ? storageCondition : oldSample.storageCondition,
      maxStorageDuration: maxStorageDuration !== undefined ? maxStorageDuration : oldSample.maxStorageDuration,
      rejectionRules: rejectionRules !== undefined ? rejectionRules : oldSample.rejectionRules,

      supportedStages: supportedStages !== undefined ? supportedStages : oldSample.supportedStages,
      defaultStage: defaultStage !== undefined ? defaultStage : oldSample.defaultStage
    };

    if (name) updateFields.name = name.trim();
    if (sampleCode) updateFields.sampleCode = sampleCode.trim().toUpperCase();

    const updatedSample = await SampleType.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    // Log Audit Event
    await logAuditEvent(req, 'Sample Type Update', oldSample, updatedSample, `Updated sample type fields: ${updatedSample.name}`);

    return sendResponse(res, 200, true, 'Sample type details updated.', updatedSample);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// DELETE /api/sample-types/:id - Soft Delete / Archive
router.delete('/:id', protect, checkPermission('Sample Type Delete'), async (req, res) => {
  const labId = req.user.labId;
  const { reason = 'Standard archive' } = req.body;

  try {
    const oldSample = await SampleType.findOne({ _id: req.params.id, labId });
    if (!oldSample) return sendResponse(res, 404, false, 'Sample type not found.');

    const archived = await SampleType.findByIdAndUpdate(
      req.params.id,
      { 
        $set: { 
          deletedAt: new Date(), 
          status: 'Inactive',
          archiveReason: reason,
          archiveDate: new Date()
        } 
      },
      { new: true }
    );

    // Audit log
    await logAuditEvent(req, 'Sample Type Archive', oldSample, archived, `Archived sample type: ${oldSample.name}. Reason: ${reason}`);

    return sendResponse(res, 200, true, 'Sample type successfully archived.', archived);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/sample-types/:id/restore - Restore Archived Sample Type
router.post('/:id/restore', protect, checkPermission('Sample Type Edit'), async (req, res) => {
  const labId = req.user.labId;

  try {
    const oldSample = await SampleType.findOne({ _id: req.params.id, labId });
    if (!oldSample) return sendResponse(res, 404, false, 'Sample type not found.');

    const restored = await SampleType.findByIdAndUpdate(
      req.params.id,
      { 
        $set: { 
          deletedAt: null, 
          status: 'Active',
          restoredDate: new Date()
        } 
      },
      { new: true }
    );

    // Audit log
    await logAuditEvent(req, 'Sample Type Restore', oldSample, restored, `Restored archived sample type: ${oldSample.name}`);

    return sendResponse(res, 200, true, 'Sample type successfully restored.', restored);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// DELETE /api/sample-types/:id/permanent - Permanent Delete
router.delete('/:id/permanent', protect, checkPermission('Sample Type Delete'), async (req, res) => {
  const labId = req.user.labId;

  try {
    const oldSample = await SampleType.findOne({ _id: req.params.id, labId });
    if (!oldSample) return sendResponse(res, 404, false, 'Sample type not found.');

    await SampleType.findByIdAndDelete(req.params.id);

    // Audit log
    await logAuditEvent(req, 'Sample Type Delete', oldSample, null, `Permanently deleted sample type: ${oldSample.name}`);

    return sendResponse(res, 200, true, 'Sample type permanently deleted.');
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// PATCH /api/sample-types/:id/toggle-status - Toggle status
router.patch('/:id/toggle-status', protect, checkPermission('Sample Type Edit'), async (req, res) => {
  const labId = req.user.labId;

  try {
    const oldSample = await SampleType.findOne({ _id: req.params.id, labId });
    if (!oldSample) return sendResponse(res, 404, false, 'Sample type not found.');

    const nextStatus = oldSample.status === 'Active' ? 'Inactive' : 'Active';
    const updated = await SampleType.findByIdAndUpdate(
      req.params.id,
      { $set: { status: nextStatus } },
      { new: true }
    );

    // Audit log
    await logAuditEvent(req, 'Sample Type Status Change', oldSample, updated, `Toggled status of ${oldSample.name} to ${nextStatus}`);

    return sendResponse(res, 200, true, `Sample type status updated to ${nextStatus}.`, updated);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// Bulk Operations

// POST /api/sample-types/bulk-archive
router.post('/bulk-archive', protect, checkPermission('Sample Type Delete'), async (req, res) => {
  const { ids, reason = 'Bulk archive' } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await SampleType.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      const archived = await SampleType.findByIdAndUpdate(
        doc._id,
        { 
          $set: { 
            deletedAt: new Date(), 
            status: 'Inactive',
            archiveReason: reason,
            archiveDate: new Date()
          } 
        },
        { new: true }
      );
      await logAuditEvent(req, 'Sample Type Archive', doc, archived, `Bulk archived sample type: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully archived ${targets.length} sample types.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/sample-types/bulk-restore
router.post('/bulk-restore', protect, checkPermission('Sample Type Edit'), async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await SampleType.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      const restored = await SampleType.findByIdAndUpdate(
        doc._id,
        { 
          $set: { 
            deletedAt: null, 
            status: 'Active',
            restoredDate: new Date()
          } 
        },
        { new: true }
      );
      await logAuditEvent(req, 'Sample Type Restore', doc, restored, `Bulk restored sample type: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully restored ${targets.length} sample types.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/sample-types/bulk-delete
router.post('/bulk-delete', protect, checkPermission('Sample Type Delete'), async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await SampleType.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      await SampleType.findByIdAndDelete(doc._id);
      await logAuditEvent(req, 'Sample Type Delete', doc, null, `Bulk permanently deleted sample type: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully deleted ${targets.length} sample types.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/sample-types/bulk-activate
router.post('/bulk-activate', protect, checkPermission('Sample Type Edit'), async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await SampleType.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      const updated = await SampleType.findByIdAndUpdate(
        doc._id,
        { $set: { status: 'Active' } },
        { new: true }
      );
      await logAuditEvent(req, 'Sample Type Status Change', doc, updated, `Bulk activated sample type: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully activated ${targets.length} sample types.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/sample-types/bulk-deactivate
router.post('/bulk-deactivate', protect, checkPermission('Sample Type Edit'), async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await SampleType.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      const updated = await SampleType.findByIdAndUpdate(
        doc._id,
        { $set: { status: 'Inactive' } },
        { new: true }
      );
      await logAuditEvent(req, 'Sample Type Status Change', doc, updated, `Bulk deactivated sample type: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully deactivated ${targets.length} sample types.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

module.exports = router;

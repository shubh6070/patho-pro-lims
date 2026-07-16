const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { Department } = require('../models/Catalog');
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
    'name', 'departmentPrefix', 'departmentCode', 'shortName', 'description',
    'departmentHead', 'defaultMachine', 'defaultSampleType', 'defaultReportTemplate',
    'departmentEmail', 'departmentPhone', 'departmentLocation', 'displayOrder',
    'departmentColor', 'departmentIcon', 'departmentImage', 'status', 'departmentNotes'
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
        'Department View', 'Department Create', 'Department Edit',
        'Department Delete', 'Department Import', 'Department Export', 'Department Print'
      ];
      if (adminPerms.includes(permission)) {
        allowed = true;
      }
    } else if (['Receptionist', 'Technician', 'Pathologist', 'Accountant', 'Inventory Manager'].includes(role)) {
      const viewPerms = ['Department View', 'Department Export', 'Department Print'];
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

// POST /api/departments/validate-field - Real-time typing validator
router.post('/validate-field', protect, checkPermission('Department View'), async (req, res) => {
  const { field, value, excludeId } = req.body;
  if (!field || value === undefined) {
    return sendResponse(res, 400, false, 'Invalid validation payload.');
  }

  try {
    const labId = req.user.labId;
    const query = { labId, deletedAt: null };
    
    if (field === 'name') {
      query.name = { $regex: new RegExp(`^${value.trim()}$`, 'i') };
    } else if (field === 'prefix') {
      query.departmentPrefix = value.trim().toUpperCase();
    } else if (field === 'code') {
      query.departmentCode = value.trim().toUpperCase();
    } else {
      return sendResponse(res, 400, false, 'Invalid field selection.');
    }

    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const exists = await Department.findOne(query);
    return res.json({
      success: true,
      isDuplicate: !!exists
    });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// GET /api/departments - Search, filter, paginate, sort
router.get('/', protect, checkPermission('Department View'), async (req, res) => {
  try {
    const labId = req.user.labId;
    const { 
      search, status, head, machine, startDate, endDate, showArchived,
      sortBy = 'displayOrder', sortOrder = 'asc', page = 1, limit = 100 
    } = req.query;

    const query = { labId };

    // Handle soft delete / archive filtering
    if (showArchived === 'true') {
      query.deletedAt = { $ne: null };
    } else if (showArchived === 'false') {
      query.deletedAt = null;
    } // If undefined, return all

    if (status) {
      query.status = status;
    }

    if (head) {
      query.departmentHead = { $regex: new RegExp(head, 'i') };
    }

    if (machine) {
      query.defaultMachine = { $regex: new RegExp(machine, 'i') };
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Text search across prefix, code, name, and head
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { departmentPrefix: searchRegex },
        { departmentCode: searchRegex },
        { departmentHead: searchRegex }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const departments = await Department.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Department.countDocuments(query);

    return res.json({
      success: true,
      message: 'Departments fetched successfully.',
      data: {
        departments,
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

// GET /api/departments/:id - Get single department
router.get('/:id', protect, checkPermission('Department View'), async (req, res) => {
  try {
    const department = await Department.findOne({ _id: req.params.id, labId: req.user.labId });
    if (!department) {
      return sendResponse(res, 404, false, 'Department not found.');
    }
    return sendResponse(res, 200, true, 'Department details loaded.', department);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/departments - Create new department
router.post('/', protect, checkPermission('Department Create'), async (req, res) => {
  const {
    name, departmentPrefix, departmentCode, shortName, description,
    departmentHead, defaultMachine, defaultSampleType, defaultReportTemplate,
    departmentEmail, departmentPhone, departmentLocation, displayOrder,
    departmentColor, departmentIcon, departmentImage, status, departmentNotes
  } = req.body;

  if (!name || !departmentPrefix || !departmentCode) {
    return sendResponse(res, 400, false, 'Department Name, Prefix, and Code are required.');
  }

  const labId = req.user.labId;

  try {
    // 1. Uniqueness check within labId
    const cleanPrefix = departmentPrefix.trim().toUpperCase();
    const cleanCode = departmentCode.trim().toUpperCase();
    const cleanName = name.trim();

    const duplicatePrefix = await Department.findOne({ labId, departmentPrefix: cleanPrefix, deletedAt: null });
    if (duplicatePrefix) {
      return sendResponse(res, 409, false, `Prefix '${cleanPrefix}' is already in use by another department.`);
    }

    const duplicateCode = await Department.findOne({ labId, departmentCode: cleanCode, deletedAt: null });
    if (duplicateCode) {
      return sendResponse(res, 409, false, `Code '${cleanCode}' is already in use by another department.`);
    }

    const duplicateName = await Department.findOne({ labId, name: { $regex: new RegExp(`^${cleanName}$`, 'i') }, deletedAt: null });
    if (duplicateName) {
      return sendResponse(res, 409, false, `Department name '${cleanName}' is already registered.`);
    }

    // 2. Generate sequential ID
    const nextId = await getNextSequenceValue('DPT');

    const newDept = new Department({
      _id: nextId,
      labId,
      name: cleanName,
      departmentPrefix: cleanPrefix,
      departmentCode: cleanCode,
      shortName: shortName || '',
      description: description || '',
      departmentHead: departmentHead || '',
      defaultMachine: defaultMachine || '',
      defaultSampleType: defaultSampleType || '',
      defaultReportTemplate: defaultReportTemplate || '',
      departmentEmail: departmentEmail || '',
      departmentPhone: departmentPhone || '',
      departmentLocation: departmentLocation || '',
      displayOrder: displayOrder || 0,
      departmentColor: departmentColor || '#3498db',
      departmentIcon: departmentIcon || 'fa-microscope',
      departmentImage: departmentImage || '',
      status: status || 'Active',
      departmentNotes: departmentNotes || '',
      createdBy: req.user._id,
      updatedBy: req.user._id
    });

    await newDept.save();

    // Log Audit Event
    await logAuditEvent(req, 'Department Create', null, newDept, `Created new department: ${cleanName} (${cleanCode})`);

    return sendResponse(res, 201, true, 'Department created successfully.', newDept);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// PUT /api/departments/:id - Update department
router.put('/:id', protect, checkPermission('Department Edit'), async (req, res) => {
  const labId = req.user.labId;

  try {
    const oldDept = await Department.findOne({ _id: req.params.id, labId });
    if (!oldDept) {
      return sendResponse(res, 404, false, 'Department not found.');
    }

    const {
      name, departmentPrefix, departmentCode, shortName, description,
      departmentHead, defaultMachine, defaultSampleType, defaultReportTemplate,
      departmentEmail, departmentPhone, departmentLocation, displayOrder,
      departmentColor, departmentIcon, departmentImage, status, departmentNotes
    } = req.body;

    // Uniqueness validation
    if (departmentPrefix) {
      const cleanPrefix = departmentPrefix.trim().toUpperCase();
      const duplicate = await Department.findOne({ labId, departmentPrefix: cleanPrefix, _id: { $ne: req.params.id }, deletedAt: null });
      if (duplicate) return sendResponse(res, 409, false, `Prefix '${cleanPrefix}' is already in use.`);
    }

    if (departmentCode) {
      const cleanCode = departmentCode.trim().toUpperCase();
      const duplicate = await Department.findOne({ labId, departmentCode: cleanCode, _id: { $ne: req.params.id }, deletedAt: null });
      if (duplicate) return sendResponse(res, 409, false, `Code '${cleanCode}' is already in use.`);
    }

    if (name) {
      const cleanName = name.trim();
      const duplicate = await Department.findOne({ labId, name: { $regex: new RegExp(`^${cleanName}$`, 'i') }, _id: { $ne: req.params.id }, deletedAt: null });
      if (duplicate) return sendResponse(res, 409, false, `Department name '${cleanName}' is already registered.`);
    }

    const updateFields = {
      shortName: shortName !== undefined ? shortName : oldDept.shortName,
      description: description !== undefined ? description : oldDept.description,
      departmentHead: departmentHead !== undefined ? departmentHead : oldDept.departmentHead,
      defaultMachine: defaultMachine !== undefined ? defaultMachine : oldDept.defaultMachine,
      defaultSampleType: defaultSampleType !== undefined ? defaultSampleType : oldDept.defaultSampleType,
      defaultReportTemplate: defaultReportTemplate !== undefined ? defaultReportTemplate : oldDept.defaultReportTemplate,
      departmentEmail: departmentEmail !== undefined ? departmentEmail : oldDept.departmentEmail,
      departmentPhone: departmentPhone !== undefined ? departmentPhone : oldDept.departmentPhone,
      departmentLocation: departmentLocation !== undefined ? departmentLocation : oldDept.departmentLocation,
      displayOrder: displayOrder !== undefined ? displayOrder : oldDept.displayOrder,
      departmentColor: departmentColor !== undefined ? departmentColor : oldDept.departmentColor,
      departmentIcon: departmentIcon !== undefined ? departmentIcon : oldDept.departmentIcon,
      departmentImage: departmentImage !== undefined ? departmentImage : oldDept.departmentImage,
      status: status !== undefined ? status : oldDept.status,
      departmentNotes: departmentNotes !== undefined ? departmentNotes : oldDept.departmentNotes,
      updatedBy: req.user._id,
      version: (oldDept.version || 1) + 1
    };

    if (name) updateFields.name = name.trim();
    if (departmentPrefix) updateFields.departmentPrefix = departmentPrefix.trim().toUpperCase();
    if (departmentCode) updateFields.departmentCode = departmentCode.trim().toUpperCase();

    const updatedDept = await Department.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    // Log Audit Event
    await logAuditEvent(req, 'Department Update', oldDept, updatedDept, `Updated department fields: ${updatedDept.name}`);

    return sendResponse(res, 200, true, 'Department details updated.', updatedDept);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// DELETE /api/departments/:id - Soft Delete / Archive
router.delete('/:id', protect, checkPermission('Department Delete'), async (req, res) => {
  const labId = req.user.labId;
  const { reason = 'Standard archive' } = req.body;

  try {
    const oldDept = await Department.findOne({ _id: req.params.id, labId });
    if (!oldDept) return sendResponse(res, 404, false, 'Department not found.');

    const archived = await Department.findByIdAndUpdate(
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
    await logAuditEvent(req, 'Department Archive', oldDept, archived, `Archived department: ${oldDept.name}. Reason: ${reason}`);

    return sendResponse(res, 200, true, 'Department successfully archived.', archived);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/departments/:id/restore - Restore Archived Department
router.post('/:id/restore', protect, checkPermission('Department Restore'), async (req, res) => {
  const labId = req.user.labId;

  try {
    const oldDept = await Department.findOne({ _id: req.params.id, labId });
    if (!oldDept) return sendResponse(res, 404, false, 'Department not found.');

    const restored = await Department.findByIdAndUpdate(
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
    await logAuditEvent(req, 'Department Restore', oldDept, restored, `Restored archived department: ${oldDept.name}`);

    return sendResponse(res, 200, true, 'Department successfully restored.', restored);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// DELETE /api/departments/:id/permanent - Permanent Delete
router.delete('/:id/permanent', protect, checkPermission('Department Delete'), async (req, res) => {
  const labId = req.user.labId;

  try {
    const oldDept = await Department.findOne({ _id: req.params.id, labId });
    if (!oldDept) return sendResponse(res, 404, false, 'Department not found.');

    await Department.findByIdAndDelete(req.params.id);

    // Audit log
    await logAuditEvent(req, 'Department Delete', oldDept, null, `Permanently deleted department: ${oldDept.name}`);

    return sendResponse(res, 200, true, 'Department permanently deleted.');
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// PATCH /api/departments/:id/toggle-status - Toggle status
router.patch('/:id/toggle-status', protect, checkPermission('Department Edit'), async (req, res) => {
  const labId = req.user.labId;

  try {
    const oldDept = await Department.findOne({ _id: req.params.id, labId });
    if (!oldDept) return sendResponse(res, 404, false, 'Department not found.');

    const nextStatus = oldDept.status === 'Active' ? 'Inactive' : 'Active';
    const updated = await Department.findByIdAndUpdate(
      req.params.id,
      { $set: { status: nextStatus } },
      { new: true }
    );

    // Audit log
    await logAuditEvent(req, 'Department Status Change', oldDept, updated, `Toggled status of ${oldDept.name} to ${nextStatus}`);

    return sendResponse(res, 200, true, `Department status updated to ${nextStatus}.`, updated);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// Bulk Operations

// POST /api/departments/bulk-archive
router.post('/bulk-archive', protect, checkPermission('Department Delete'), async (req, res) => {
  const { ids, reason = 'Bulk archive' } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await Department.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      const archived = await Department.findByIdAndUpdate(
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
      await logAuditEvent(req, 'Department Archive', doc, archived, `Bulk archived department: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully archived ${targets.length} departments.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/departments/bulk-restore
router.post('/bulk-restore', protect, checkPermission('Department Restore'), async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await Department.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      const restored = await Department.findByIdAndUpdate(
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
      await logAuditEvent(req, 'Department Restore', doc, restored, `Bulk restored department: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully restored ${targets.length} departments.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/departments/bulk-delete
router.post('/bulk-delete', protect, checkPermission('Department Delete'), async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await Department.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      await Department.findByIdAndDelete(doc._id);
      await logAuditEvent(req, 'Department Delete', doc, null, `Bulk permanently deleted department: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully deleted ${targets.length} departments.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/departments/bulk-activate
router.post('/bulk-activate', protect, checkPermission('Department Edit'), async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await Department.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      const updated = await Department.findByIdAndUpdate(
        doc._id,
        { $set: { status: 'Active' } },
        { new: true }
      );
      await logAuditEvent(req, 'Department Status Change', doc, updated, `Bulk activated department: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully activated ${targets.length} departments.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

// POST /api/departments/bulk-deactivate
router.post('/bulk-deactivate', protect, checkPermission('Department Edit'), async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return sendResponse(res, 400, false, 'Array of IDs is required.');

  try {
    const labId = req.user.labId;
    const targets = await Department.find({ _id: { $in: ids }, labId });
    
    for (let doc of targets) {
      const updated = await Department.findByIdAndUpdate(
        doc._id,
        { $set: { status: 'Inactive' } },
        { new: true }
      );
      await logAuditEvent(req, 'Department Status Change', doc, updated, `Bulk deactivated department: ${doc.name}`);
    }

    return sendResponse(res, 200, true, `Successfully deactivated ${targets.length} departments.`);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
});

module.exports = router;

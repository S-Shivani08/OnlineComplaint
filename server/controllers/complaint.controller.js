const Complaint = require('../models/complaint.model');
const Department = require('../models/department.model');
const ComplaintType = require('../models/complaintType.model');
const autoAssignComplaint = require('../utils/assignOfficer');
const {
  sendComplaintSubmittedEmail,
  sendStatusUpdatedEmail,
  sendComplaintResolvedEmail
} = require('../utils/emailService');
const { createNotification } = require('../utils/notificationService');
const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({ field: err.path, message: err.msg }))
    });
  }
  next();
};

const createComplaintValidationRules = [
  body('title').notEmpty().withMessage('Complaint title is required'),
  body('description').notEmpty().withMessage('Complaint description is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('complaintType').notEmpty().withMessage('Complaint category is required'),
  body('address').notEmpty().withMessage('Address is required'),
  body('city').optional().isString(),
  body('state').optional().isString(),
  body('postalCode').optional().isString(),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).withMessage('Invalid priority'),
  body('isAnonymous').optional().isBoolean().withMessage('isAnonymous must be a boolean')
];

const updateComplaintStatusValidationRules = [
  body('status').notEmpty().withMessage('Status is required')
    .isIn([
      'PENDING',
      'VERIFIED',
      'ASSIGNED',
      'FIELD_VISIT_SCHEDULED',
      'INSPECTION_COMPLETED',
      'WORK_IN_PROGRESS',
      'RESOLVED',
      'CLOSED',
      'REJECTED'
    ]).withMessage('Invalid status value'),
  body('message').optional().isString()
];

const scheduleVisitValidationRules = [
  body('visitDate').notEmpty().withMessage('Visit date is required').isISO8601().toDate().withMessage('Invalid date format'),
  body('notes').optional().isString()
];

const addVisitNotesValidationRules = [
  body('notes').notEmpty().withMessage('Inspection notes are required').isString()
];

const resolveComplaintValidationRules = [
  body('comment').optional().isString()
];

const reassignComplaintValidationRules = [
  body('officerId').notEmpty().withMessage('Officer ID is required')
];

/**
 * @desc    Create a new complaint
 * @route   POST /api/complaints
 * @access  Private (Logged-in Users)
 */
const createComplaint = async (req, res, next) => {
  console.log("✅ createComplaint API called");
console.log(req.body);
  const { title, description, department, complaintType, priority, isAnonymous, address, city, state, postalCode } = req.body;

  try {
    // 1. Basic validation of body contents
    if (!title || !description || !department || !complaintType || !address) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, description, department, complaint type, and location address.'
      });
    }

    // 2. Validate department existence
    const departmentExists = await Department.findById(department);
    if (!departmentExists) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // 3. Validate complaint type existence
    const typeExists = await ComplaintType.findById(complaintType);
    if (!typeExists) {
      return res.status(404).json({
        success: false,
        message: 'Complaint type not found'
      });
    }

    // 4. Extract uploaded files from req.files (Multer middleware outputs these)
    const images = [];
    const documents = [];

    if (req.files) {
      if (req.files.images) {
        req.files.images.forEach(file => {
          images.push(`/uploads/${file.filename}`);
        });
      }

      if (req.files.documents) {
        req.files.documents.forEach(file => {
          documents.push(`/uploads/${file.filename}`);
        });
      }
    }

    // 5. Create complaint (Note: complaintId and initial timeline are auto-generated via hooks in complaint.model.js)
    const complaint = await Complaint.create({
      user: req.user._id,
      department,
      complaintType,
      title,
      description,
      priority: priority || 'MEDIUM',
      isAnonymous: isAnonymous === 'true' || isAnonymous === true,
      location: {
        address,
        city,
        state,
        postalCode
      },
      images,
      documents
    });

    // 6. Execute auto-assignment logic
    await autoAssignComplaint(complaint._id);

    await createNotification({
      userId: req.user._id,
      type: 'COMPLAINT_SUBMITTED',
      title: `Complaint submitted: ${complaint.complaintId}`,
      message: `Your complaint has been recorded and is awaiting department review.`,
      relatedComplaint: complaint._id
    });

    // 7. Fetch the updated and populated complaint document
    const updatedComplaint = await Complaint.findById(complaint._id)
      .populate('department', 'name')
      .populate('complaintType', 'name')
      .populate('assignedOfficer', 'name email');

    // Send Complaint Submission Email asynchronously
    sendComplaintSubmittedEmail(
      req.user.email,
      req.user.name,
      updatedComplaint.complaintId,
      updatedComplaint.title
    );

    // 8. Return response
    return res.status(201).json({
      success: true,
      message: 'Complaint registered successfully',
      data: updatedComplaint
    });
  } catch (error) {
    next(error); // Pass server-side errors to global handler
  }
};

/**
 * @desc    Get all complaints for the logged-in user
 * @route   GET /api/complaints/my-complaints
 * @access  Private (Logged-in Users)
 */
const getMyComplaints = async (req, res, next) => {
  try {
    // 1. Set the user filter (only fetch current logged-in user's complaints)
    const queryObj = { user: req.user._id };

    // 2. Search filtering (matching title, description, or complaintId)
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      queryObj.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { complaintId: searchRegex }
      ];
    }

    // 3. Category filtering (status, priority, department)
    if (req.query.status) {
      queryObj.status = req.query.status;
    }
    if (req.query.priority) {
      queryObj.priority = req.query.priority;
    }
    if (req.query.department) {
      queryObj.department = req.query.department;
    }

    // 4. Pagination configurations
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // 5. Query execution setup (including relational populations)
    let complaintsQuery = Complaint.find(queryObj)
      .populate('department', 'name')
      .populate('complaintType', 'name')
      .populate('assignedOfficer', 'name email');

    // 6. Sorting logic
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      complaintsQuery = complaintsQuery.sort(sortBy);
    } else {
      complaintsQuery = complaintsQuery.sort('-createdAt'); // Default to newest first
    }

    // Apply pagination bounds
    complaintsQuery = complaintsQuery.skip(skip).limit(limit);

    const complaints = await complaintsQuery;
    const total = await Complaint.countDocuments(queryObj);

    return res.status(200).json({
      success: true,
      count: complaints.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: complaints
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update complaint status and append timeline event
 * @route   PATCH /api/complaints/:id/status
 * @access  Private (Officers/Admins to any; Complainant to CLOSE only)
 */
const updateComplaintStatus = async (req, res, next) => {
  const { id } = req.params;
  const { status, message } = req.body;

  try {
    // 1. Validate status input against required list
    const validStatuses = [
      'PENDING', 
      'VERIFIED', 
      'ASSIGNED', 
      'FIELD_VISIT_SCHEDULED', 
      'INSPECTION_COMPLETED', 
      'WORK_IN_PROGRESS', 
      'RESOLVED', 
      'CLOSED',
      'REJECTED'
    ];

    if (!status || !validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: `Please provide a valid status. Allowed values: ${validStatuses.join(', ')}`
      });
    }

    const newStatus = status.toUpperCase();

    // 2. Find complaint and populate citizen user details for emails
    const complaint = await Complaint.findById(id).populate('user', 'name email');
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // 3. Authorization check:
    // - ADMIN and OFFICER can update to any status
    // - Complainant USER can only transition the status to CLOSED (e.g. archiving/closing a solved issue)
    const isOfficerOrAdmin = ['OFFICER', 'ADMIN'].includes(req.user.role);
    const isOwner = complaint.user._id.toString() === req.user._id.toString();

    if (!isOfficerOrAdmin) {
      if (isOwner && newStatus === 'CLOSED') {
        // Allow user to close their complaint
      } else {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to perform this status update.'
        });
      }
    }

    // 4. Update status and append to timeline array
    complaint.status = newStatus;
    complaint.timeline.push({
      status: newStatus,
      message: message || `Complaint status updated to ${newStatus.replace(/_/g, ' ')}`,
      updatedBy: req.user._id,
      timestamp: new Date()
    });

    // 5. Track resolved date if status is RESOLVED
    if (newStatus === 'RESOLVED') {
      complaint.resolvedDate = new Date();
    }

    await complaint.save();

    await createNotification({
      userId: complaint.user._id,
      type: newStatus === 'RESOLVED' ? 'COMPLAINT_RESOLVED' : 'COMPLAINT_STATUS_UPDATED',
      title: `Complaint status updated: ${complaint.complaintId}`,
      message: `Your complaint status changed to ${newStatus.replace(/_/g, ' ')}.`,
      relatedComplaint: complaint._id
    });

    // Send emails asynchronously based on status
    if (newStatus === 'RESOLVED') {
      sendComplaintResolvedEmail(
        complaint.user.email,
        complaint.user.name,
        complaint.complaintId,
        message || 'The issue has been verified and resolved.'
      );
    } else {
      sendStatusUpdatedEmail(
        complaint.user.email,
        complaint.user.name,
        complaint.complaintId,
        newStatus,
        message || `Complaint status updated to ${newStatus.replace(/_/g, ' ')}`
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Complaint status and timeline updated successfully',
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all complaints assigned to the logged-in officer
 * @route   GET /api/complaints/officer/assigned
 * @access  Private (Officer/Admin only)
 */
const getOfficerAssignedComplaints = async (req, res, next) => {
  try {
    const queryObj = { assignedOfficer: req.user._id };

    // Support status filter
    if (req.query.status) {
      queryObj.status = req.query.status;
    }

    // Pagination setup
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const complaints = await Complaint.find(queryObj)
      .populate('user', 'name email phone')
      .populate('department', 'name')
      .populate('complaintType', 'name')
      .skip(skip)
      .limit(limit)
      .sort('-updatedAt');

    const total = await Complaint.countDocuments(queryObj);

    return res.status(200).json({
      success: true,
      count: complaints.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: complaints
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Schedule field visit for a complaint
 * @route   PATCH /api/complaints/:id/schedule-visit
 * @access  Private (Assigned Officer/Admin only)
 */
const scheduleFieldVisit = async (req, res, next) => {
  const { id } = req.params;
  const { visitDate, notes } = req.body;

  try {
    if (!visitDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a scheduled visit date.'
      });
    }

    const complaint = await Complaint.findById(id).populate('user', 'name email');
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Auth check: only assigned officer or admin can schedule a visit
    const isAssigned = complaint.assignedOfficer && complaint.assignedOfficer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'ADMIN';

    if (!isAssigned && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this complaint.'
      });
    }

    complaint.status = 'FIELD_VISIT_SCHEDULED';
    complaint.timeline.push({
      status: 'FIELD_VISIT_SCHEDULED',
      message: `Field visit scheduled for ${new Date(visitDate).toLocaleString()}. ${notes ? 'Notes: ' + notes : ''}`,
      updatedBy: req.user._id,
      timestamp: new Date()
    });

    await complaint.save();

    // Notify complainant of scheduling
    sendStatusUpdatedEmail(
      complaint.user.email,
      complaint.user.name,
      complaint.complaintId,
      'FIELD_VISIT_SCHEDULED',
      `A field visit and inspection has been scheduled for ${new Date(visitDate).toLocaleString()}. Notes: ${notes || 'None'}`
    );

    return res.status(200).json({
      success: true,
      message: 'Field visit scheduled successfully',
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add field visit inspection notes
 * @route   PATCH /api/complaints/:id/visit-notes
 * @access  Private (Assigned Officer/Admin only)
 */
const addVisitNotes = async (req, res, next) => {
  const { id } = req.params;
  const { notes } = req.body;

  try {
    if (!notes) {
      return res.status(400).json({
        success: false,
        message: 'Please provide inspection visit notes.'
      });
    }

    const complaint = await Complaint.findById(id).populate('user', 'name email');
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Auth check: only assigned officer or admin
    const isAssigned = complaint.assignedOfficer && complaint.assignedOfficer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'ADMIN';

    if (!isAssigned && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this complaint.'
      });
    }

    complaint.status = 'INSPECTION_COMPLETED';
    complaint.timeline.push({
      status: 'INSPECTION_COMPLETED',
      message: `Field visit and inspection completed. Notes: ${notes}`,
      updatedBy: req.user._id,
      timestamp: new Date()
    });

    await complaint.save();

    // Notify complainant of notes and status update
    sendStatusUpdatedEmail(
      complaint.user.email,
      complaint.user.name,
      complaint.complaintId,
      'INSPECTION_COMPLETED',
      `Field visit completed. Inspection notes added: ${notes}`
    );

    return res.status(200).json({
      success: true,
      message: 'Inspection visit notes added successfully',
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resolve complaint and optionally upload resolution images
 * @route   PATCH /api/complaints/:id/resolve
 * @access  Private (Assigned Officer/Admin only)
 */
const resolveComplaint = async (req, res, next) => {
  const { id } = req.params;
  const { comment } = req.body;

  try {
        const complaint = await Complaint.findById(id).populate('user', 'name email');
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Auth check: only assigned officer or admin
    const isAssigned = complaint.assignedOfficer && complaint.assignedOfficer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'ADMIN';

    if (!isAssigned && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to resolve this complaint.'
      });
    }

    // Parse uploaded resolution images (if any) from Multer
    const resolutionImages = [];
    if (req.files && req.files.images) {
      req.files.images.forEach(file => {
        resolutionImages.push(`/uploads/${file.filename}`);
      });
    }

    // Append resolution images to the complaint's image logs
    if (resolutionImages.length > 0) {
      complaint.images.push(...resolutionImages);
    }

    complaint.status = 'RESOLVED';
    complaint.resolvedDate = new Date();
    complaint.timeline.push({
      status: 'RESOLVED',
      message: `Complaint marked as RESOLVED. Resolution Comments: ${comment || 'No resolution message provided.'}`,
      updatedBy: req.user._id,
      timestamp: new Date()
    });

    await complaint.save();

    await createNotification({
      userId: complaint.user._id,
      type: 'COMPLAINT_RESOLVED',
      title: `Complaint resolved: ${complaint.complaintId}`,
      message: `Your complaint has been resolved. ${comment || ''}`,
      relatedComplaint: complaint._id
    });

    // Send Complaint Resolved Email asynchronously
    sendComplaintResolvedEmail(
      complaint.user.email,
      complaint.user.name,
      complaint.complaintId,
      comment || 'The issue has been resolved by the assigned officer.'
    );

    return res.status(200).json({
      success: true,
      message: 'Complaint resolved successfully',
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Close complaint
 * @route   PATCH /api/complaints/:id/close
 * @access  Private (Complainant User/Officer/Admin)
 */
const reassignComplaint = async (req, res, next) => {
  const { id } = req.params;
  const { officerId, note } = req.body;

  try {
    if (!officerId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the officerId to reassign this complaint.'
      });
    }

    const complaint = await Complaint.findById(id).populate('user', 'name email');
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.'
      });
    }

    const Officer = require('../models/officer.model');
    let newOfficer = await Officer.findById(officerId).populate('user', 'name email');
    if (!newOfficer) {
      newOfficer = await Officer.findOne({ user: officerId }).populate('user', 'name email');
    }

    if (!newOfficer) {
      return res.status(404).json({
        success: false,
        message: 'Requested officer profile not found.'
      });
    }

    const previousOfficerId = complaint.assignedOfficer;
    if (previousOfficerId && previousOfficerId.toString() === newOfficer.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'This complaint is already assigned to the selected officer.'
      });
    }

    // Remove complaint from previously assigned officer workload list
    if (previousOfficerId) {
      const previousOfficerProfile = await Officer.findOne({ user: previousOfficerId });
      if (previousOfficerProfile) {
        previousOfficerProfile.assignedComplaints = previousOfficerProfile.assignedComplaints.filter(
          assignment => assignment.toString() !== complaint._id.toString()
        );
        await previousOfficerProfile.save();
      }
    }

    // Add complaint to new officer assignment list
    if (!newOfficer.assignedComplaints.some(assignment => assignment.toString() === complaint._id.toString())) {
      newOfficer.assignedComplaints.push(complaint._id);
      await newOfficer.save();
    }

    complaint.assignedOfficer = newOfficer.user._id;
    complaint.status = 'ASSIGNED';
    complaint.assignmentHistory.push({
      officer: newOfficer.user._id,
      assignedBy: req.user._id,
      action: 'REASSIGNED',
      note: note || 'Reassigned by department head.',
      timestamp: new Date()
    });
    complaint.timeline.push({
      status: 'ASSIGNED',
      message: `Complaint reassigned to Officer ${newOfficer.user.name}. ${note || ''}`.trim(),
      updatedBy: req.user._id,
      timestamp: new Date()
    });

    await complaint.save();

    await createNotification({
      userId: newOfficer.user._id,
      type: 'COMPLAINT_ASSIGNED',
      title: `Assigned complaint: ${complaint.complaintId}`,
      message: `You have been assigned complaint ${complaint.complaintId}.`,
      relatedComplaint: complaint._id
    });

    await createNotification({
      userId: complaint.user._id,
      type: 'COMPLAINT_STATUS_UPDATED',
      title: `Complaint reassigned: ${complaint.complaintId}`,
      message: `Your complaint has been reassigned to Officer ${newOfficer.user.name}.`,
      relatedComplaint: complaint._id
    });

    sendStatusUpdatedEmail(
      complaint.user.email,
      complaint.user.name,
      complaint.complaintId,
      'ASSIGNED',
      `Your complaint has been reassigned to Officer ${newOfficer.user.name}.`
    );

    return res.status(200).json({
      success: true,
      message: 'Complaint reassigned successfully',
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

const closeComplaint = async (req, res, next) => {
  const { id } = req.params;
  const { message } = req.body;

  try {
    const complaint = await Complaint.findById(id).populate('user', 'name email');
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Auth check: Admin, Officer, or original complainant owner
    const isOfficerOrAdmin = ['OFFICER', 'ADMIN'].includes(req.user.role);
    const isOwner = complaint.user._id.toString() === req.user._id.toString();

    if (!isOfficerOrAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to close this complaint.'
      });
    }

    complaint.status = 'CLOSED';
    complaint.timeline.push({
      status: 'CLOSED',
      message: message || 'Complaint closed and finalized.',
      updatedBy: req.user._id,
      timestamp: new Date()
    });

    await complaint.save();

    // Send final status closed email asynchronously
    sendStatusUpdatedEmail(
      complaint.user.email,
      complaint.user.name,
      complaint.complaintId,
      'CLOSED',
      message || 'Complaint closed and finalized.'
    );

    return res.status(200).json({
      success: true,
      message: 'Complaint closed successfully',
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort('name');
    return res.status(200).json({ success: true, count: departments.length, data: departments });
  } catch (error) {
    next(error);
  }
};

const getComplaintTypes = async (req, res, next) => {
  try {
    const types = await ComplaintType.find()
      .populate('department', 'name status');
    return res.status(200).json({ success: true, count: types.length, data: types });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  createComplaintValidationRules,
  updateComplaintStatus,
  updateComplaintStatusValidationRules,
  getMyComplaints,
  getOfficerAssignedComplaints,
  scheduleFieldVisit,
  scheduleVisitValidationRules,
  addVisitNotes,
  addVisitNotesValidationRules,
  resolveComplaint,
  resolveComplaintValidationRules,
  closeComplaint,
  getDepartments,
  getComplaintTypes,
  reassignComplaint,
  reassignComplaintValidationRules,
  handleValidationErrors
};

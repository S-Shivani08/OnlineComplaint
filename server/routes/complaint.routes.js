const express = require('express');
const router = express.Router();

const { protect, isOfficer, authorize } = require('../middleware/auth.middleware');
const { uploadComplaintAttachments } = require('../middleware/upload.middleware');

const {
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
} = require('../controllers/complaint.controller');


// =======================
// PUBLIC ROUTES
// =======================

router.get('/departments', getDepartments);

router.get('/types', getComplaintTypes);

router.get('/types', (req, res) => {
  res.json([
    { name: "Electricity Issue" },
    { name: "Water Leakage" },
    { name: "Road Damage" },
    { name: "Garbage Collection" },
    { name: "Street Light Problem" }
  ]);
});


// =======================
// USER ROUTES
// =======================

// Create complaint (with attachments)
router.post(
  '/',
  protect,
  uploadComplaintAttachments,
  createComplaintValidationRules,
  handleValidationErrors,
  
  createComplaint
);

// Get logged-in user complaints
router.get('/my-complaints', protect, getMyComplaints);


// =======================
// OFFICER ROUTES
// =======================

// Assigned complaints
router.get('/officer/assigned', protect, isOfficer, getOfficerAssignedComplaints);

// Schedule visit
router.patch(
  '/:id/schedule-visit',
  protect,
  isOfficer,
  scheduleVisitValidationRules,
  handleValidationErrors,
  scheduleFieldVisit
);

// Add visit notes
router.patch(
  '/:id/visit-notes',
  protect,
  isOfficer,
  addVisitNotesValidationRules,
  handleValidationErrors,
  addVisitNotes
);

// Resolve complaint (with optional attachments)
router.patch(
  '/:id/resolve',
  protect,
  isOfficer,
  uploadComplaintAttachments,
  resolveComplaintValidationRules,
  handleValidationErrors,
  resolveComplaint
);

// Reassign complaint
router.patch(
  '/:id/reassign',
  protect,
  authorize('DEPARTMENT_HEAD', 'ADMIN'),
  reassignComplaintValidationRules,
  handleValidationErrors,
  reassignComplaint
);


// =======================
// STATUS / GENERAL ROUTES
// =======================

// Update status
router.patch(
  '/:id/status',
  protect,
  updateComplaintStatusValidationRules,
  handleValidationErrors,
  updateComplaintStatus
);

// Close complaint
router.patch(
  '/:id/close',
  protect,
  handleValidationErrors,
  closeComplaint
);


// =======================
// TEST ROUTE
// =======================

router.get('/test', (req, res) => {
  res.json({ message: 'Complaint routes are working' });
});

module.exports = router;
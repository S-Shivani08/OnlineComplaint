const express = require('express');
const router = express.Router();
const { protect, isAdmin, authorize } = require('../middleware/auth.middleware');

const {
  getAllUsers,
  updateUserRole,
  createDepartment,
  getDepartments,
  updateDepartment,
  createComplaintType,
  getComplaintTypes,
  registerOfficerProfile,
  getOfficers,
  getAnalytics,
  getReportData
} = require('../controllers/admin.controller');

// Protect admin routes by default
router.use(protect);

// --- Analytics (Admin + Department Head) ---
router.get('/analytics', authorize('ADMIN', 'DEPARTMENT_HEAD'), getAnalytics);

// --- User Management ---
router.get('/users', isAdmin, getAllUsers);
router.patch('/users/:id/role', isAdmin, updateUserRole);

// --- Department Management ---
router.post('/departments', isAdmin, createDepartment);
router.get('/departments', isAdmin, getDepartments);
router.put('/departments/:id', isAdmin, updateDepartment);

// --- Complaint Type Management ---
router.post('/complaint-types', isAdmin, createComplaintType);
router.get('/complaint-types', isAdmin, getComplaintTypes);

// --- Officer Operational Profiles ---
router.post('/officers', isAdmin, registerOfficerProfile);
router.get('/officers', isAdmin, getOfficers);

// --- Reports ---
router.get('/reports', isAdmin, getReportData);

module.exports = router;

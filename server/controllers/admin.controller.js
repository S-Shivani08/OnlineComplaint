const User = require('../models/user.model');
const Department = require('../models/department.model');
const ComplaintType = require('../models/complaintType.model');
const Complaint = require('../models/complaint.model');
const Officer = require('../models/officer.model');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const mongoose = require('mongoose');

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const resolveReferenceIds = async ({ department, category, user }) => {
  const result = {};

  if (department) {
    if (isValidObjectId(department)) {
      result.departmentId = department;
    } else {
      const dept = await Department.findOne({
        name: { $regex: new RegExp(`^${escapeRegex(department)}$`, 'i') }
      });
      if (dept) result.departmentId = dept._id;
    }
  }

  if (category) {
    if (isValidObjectId(category)) {
      result.categoryId = category;
    } else {
      const complaintType = await ComplaintType.findOne({
        name: { $regex: new RegExp(`^${escapeRegex(category)}$`, 'i') }
      });
      if (complaintType) result.categoryId = complaintType._id;
    }
  }

  if (user) {
    if (isValidObjectId(user)) {
      result.userIds = [user];
    } else {
      const userRegex = new RegExp(escapeRegex(user), 'i');
      const matchedUsers = await User.find({
        $or: [{ name: userRegex }, { email: userRegex }, { phone: userRegex }]
      }).select('_id');
      if (matchedUsers.length) {
        result.userIds = matchedUsers.map((item) => item._id);
      }
    }
  }

  return result;
};

// ==========================================
// 1. USER MANAGEMENT
// ==========================================

/**
 * @desc    Get all users with search, role filter, and pagination
 * @route   GET /api/admin/users
 * @access  Private (Admin Only)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const queryObj = {};

    // Filter by role
    if (req.query.role) {
      queryObj.role = req.query.role;
    }

    // Search query matching name, email, or phone
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      queryObj.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex }
      ];
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find(queryObj)
      .skip(skip)
      .limit(limit)
      .sort('-createdAt');

    const total = await User.countDocuments(queryObj);

    return res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a user's system role
 * @route   PATCH /api/admin/users/:id/role
 * @access  Private (Admin Only)
 */
const updateUserRole = async (req, res, next) => {
  const { id } = req.params;
  const { role } = req.body;

  try {
    if (!role || !['USER', 'OFFICER', 'ADMIN'].includes(role.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid role (USER, OFFICER, ADMIN).'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const updatedRole = role.toUpperCase();
    user.role = updatedRole;
    await user.save();

    // Clean up: If a user is stripped of their officer role, remove their officer operational profile
    if (updatedRole !== 'OFFICER') {
      await Officer.findOneAndDelete({ user: id });
    }

    return res.status(200).json({
      success: true,
      message: `User role updated successfully to ${updatedRole}`,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 2. DEPARTMENT MANAGEMENT
// ==========================================

/**
 * @desc    Create a new operational department
 * @route   POST /api/admin/departments
 * @access  Private (Admin Only)
 */
const createDepartment = async (req, res, next) => {
  const { name, description } = req.body;

  try {
    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both department name and description.'
      });
    }

    const deptExists = await Department.findOne({ name: { $regex: `^${name.trim()}$`, $options: 'i' } });
    if (deptExists) {
      return res.status(409).json({
        success: false,
        message: 'A department with this name already exists'
      });
    }

    const department = await Department.create({
      name: name.trim(),
      description: description.trim()
    });

    return res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all departments
 * @route   GET /api/admin/departments
 * @access  Private (Admin Only)
 */
const getDepartments = async (req, res, next) => {
  try {
    const depts = await Department.find().sort('name');
    return res.status(200).json({
      success: true,
      count: depts.length,
      data: depts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update department info or operational status
 * @route   PUT /api/admin/departments/:id
 * @access  Private (Admin Only)
 */
const updateDepartment = async (req, res, next) => {
  const { id } = req.params;
  const { name, description, status } = req.body;

  try {
    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    if (name) department.name = name.trim();
    if (description) department.description = description.trim();
    if (status) department.status = status.toUpperCase();

    await department.save();

    return res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: department
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. COMPLAINT TYPE MANAGEMENT
// ==========================================

/**
 * @desc    Create a category description linked to a department
 * @route   POST /api/admin/complaint-types
 * @access  Private (Admin Only)
 */
const createComplaintType = async (req, res, next) => {
  const { name, department, description } = req.body;

  try {
    if (!name || !department || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, department ID, and description.'
      });
    }

    const deptExists = await Department.findById(department);
    if (!deptExists) {
      return res.status(404).json({
        success: false,
        message: 'Associated department not found.'
      });
    }

    const complaintType = await ComplaintType.create({
      name: name.trim(),
      department,
      description: description.trim()
    });

    return res.status(201).json({
      success: true,
      message: 'Complaint type registered successfully',
      data: complaintType
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all complaint types populated with department details
 * @route   GET /api/admin/complaint-types
 * @access  Private (Admin Only)
 */
const getComplaintTypes = async (req, res, next) => {
  try {
    const types = await ComplaintType.find()
      .populate('department', 'name status')
      .sort('name');

    return res.status(200).json({
      success: true,
      count: types.length,
      data: types
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. OFFICER MANAGEMENT
// ==========================================

/**
 * @desc    Register a User as an active operational officer for a department
 * @route   POST /api/admin/officers
 * @access  Private (Admin Only)
 */
const registerOfficerProfile = async (req, res, next) => {
  const { user, department, availability } = req.body;

  try {
    if (!user || !department) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user ID and department ID.'
      });
    }

    const userDoc = await User.findById(user);
    if (!userDoc) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.'
      });
    }

    if (userDoc.role !== 'OFFICER') {
      return res.status(400).json({
        success: false,
        message: 'The selected user must have the system role of OFFICER.'
      });
    }

    const deptExists = await Department.findById(department);
    if (!deptExists) {
      return res.status(404).json({
        success: false,
        message: 'Department not found.'
      });
    }

    const officerProfileExists = await Officer.findOne({ user });
    if (officerProfileExists) {
      return res.status(409).json({
        success: false,
        message: 'An officer profile is already registered for this user.'
      });
    }

    const officer = await Officer.create({
      user,
      department,
      availability: availability !== undefined ? availability : true
    });

    return res.status(201).json({
      success: true,
      message: 'Officer profile registered and linked successfully',
      data: officer
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all officers with user profile details and department details
 * @route   GET /api/admin/officers
 * @access  Private (Admin Only)
 */
const getOfficers = async (req, res, next) => {
  try {
    const officers = await Officer.find()
      .populate('user', 'name email phone')
      .populate('department', 'name status')
      .sort('-createdAt');

    return res.status(200).json({
      success: true,
      count: officers.length,
      data: officers
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 5. ANALYTICS (MongoDB Aggregates)
// ==========================================

/**
 * @desc    Get operational system statistics and breakdown graphs
 * @route   GET /api/admin/analytics
 * @access  Private (Admin Only)
 */
const getAnalytics = async (req, res, next) => {
  try {
    // A. Count totals by operational status
    const statusStats = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // B. Count totals by priority levels
    const priorityStats = await Complaint.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    // C. Count totals by department
    const departmentStats = await Complaint.aggregate([
      {
        $group: { _id: '$department', count: { $sum: 1 } }
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'dept'
        }
      },
      { $unwind: '$dept' },
      {
        $project: {
          _id: 1,
          name: '$dept.name',
          count: 1
        }
      }
    ]);

    // D. General count metrics
    const totalComplaints = await Complaint.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalOfficers = await Officer.countDocuments();

    // Format aggregate arrays into clean key-value structures
    const statusBreakdown = {};
    statusStats.forEach(item => {
      statusBreakdown[item._id] = item.count;
    });

    const priorityBreakdown = {};
    priorityStats.forEach(item => {
      priorityBreakdown[item._id] = item.count;
    });

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalComplaints,
          totalUsers,
          totalOfficers
        },
        breakdowns: {
          status: statusBreakdown,
          priority: priorityBreakdown,
          department: departmentStats
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 6. REPORTS (Search, filters, pagination, sorting, export)
// ==========================================

const formatComplaintForExport = (complaint) => ({
  complaintId: complaint.complaintId,
  title: complaint.title,
  status: complaint.status,
  priority: complaint.priority,
  department: complaint.department?.name || 'N/A',
  category: complaint.complaintType?.name || 'N/A',
  user: complaint.user?.name || complaint.user?.email || 'Anonymous',
  userEmail: complaint.user?.email || 'N/A',
  assignedOfficer: complaint.assignedOfficer?.name || 'Unassigned',
  createdAt: complaint.createdAt ? complaint.createdAt.toISOString().split('T')[0] : 'N/A',
  updatedAt: complaint.updatedAt ? complaint.updatedAt.toISOString().split('T')[0] : 'N/A'
});

const buildWorkbook = async (complaints) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Complaint Report');

  sheet.columns = [
    { header: 'Complaint ID', key: 'complaintId', width: 18 },
    { header: 'Title', key: 'title', width: 32 },
    { header: 'Status', key: 'status', width: 16 },
    { header: 'Priority', key: 'priority', width: 12 },
    { header: 'Department', key: 'department', width: 20 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'User', key: 'user', width: 22 },
    { header: 'User Email', key: 'userEmail', width: 28 },
    { header: 'Assigned Officer', key: 'assignedOfficer', width: 24 },
    { header: 'Created Date', key: 'createdAt', width: 16 },
    { header: 'Updated Date', key: 'updatedAt', width: 16 }
  ];

  complaints.forEach((complaint) => sheet.addRow(formatComplaintForExport(complaint)));
  sheet.getRow(1).font = { bold: true };
  return workbook;
};

const renderPdfReport = (res, complaints) => {
  const doc = new PDFDocument({ size: 'A4', margin: 36 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="complaint-report.pdf"');

  doc.pipe(res);

  doc.fontSize(18).text('Complaint Report', { underline: true });
  doc.moveDown(0.5);
  doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`);
  doc.moveDown(1);

  const headers = ['Complaint ID', 'Status', 'Priority', 'Department', 'Category', 'User', 'Assigned Officer', 'Created At'];

  headers.forEach((header, index) => {
    doc.font('Helvetica-Bold').fontSize(9).text(header, { continued: index < headers.length - 1 });
    if (index < headers.length - 1) doc.text('  ');
  });
  doc.moveDown(0.5);

  complaints.forEach((complaint) => {
    const row = formatComplaintForExport(complaint);
    const rowValues = [row.complaintId, row.status, row.priority, row.department, row.category, row.user, row.assignedOfficer, row.createdAt];
    rowValues.forEach((value, index) => {
      doc.font('Helvetica').fontSize(9).text(value || 'N/A', { continued: index < rowValues.length - 1 });
      if (index < rowValues.length - 1) doc.text('  ');
    });
    doc.moveDown(0.5);
  });

  doc.end();
};

/**
 * @desc    Fetch logs of complaints with search, filters, pagination, sorting, export
 * @route   GET /api/admin/reports
 * @access  Private (Admin Only)
 */
const getReportData = async (req, res, next) => {
  const {
    search,
    complaintId,
    status,
    priority,
    category,
    department,
    user,
    startDate,
    endDate,
    sort,
    page,
    limit,
    format
  } = req.query;

  try {
    const { departmentId, categoryId, userIds } = await resolveReferenceIds({ department, category, user });
    const queryObj = {};

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), 'i');
      queryObj.$or = [
        { complaintId: searchRegex },
        { title: searchRegex },
        { description: searchRegex }
      ];
    }

    if (complaintId) {
      queryObj.complaintId = new RegExp(escapeRegex(complaintId), 'i');
    }

    if (status) {
      queryObj.status = status.toUpperCase();
    }

    if (priority) {
      queryObj.priority = priority.toUpperCase();
    }

    if (categoryId) {
      queryObj.complaintType = categoryId;
    } else if (category && isValidObjectId(category)) {
      queryObj.complaintType = category;
    }

    if (departmentId) {
      queryObj.department = departmentId;
    } else if (department && isValidObjectId(department)) {
      queryObj.department = department;
    }

    if (userIds && userIds.length) {
      queryObj.user = { $in: userIds };
    }

    if (startDate || endDate) {
      queryObj.createdAt = {};
      if (startDate) {
        queryObj.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        queryObj.createdAt.$lte = end;
      }
    }

    let complaintQuery = Complaint.find(queryObj)
      .populate('user', 'name email phone')
      .populate('department', 'name')
      .populate('complaintType', 'name')
      .populate('assignedOfficer', 'name email');

    // Sorting support
    if (sort) {
      const sortBy = sort
        .split(',')
        .map((field) => field.trim())
        .join(' ');
      complaintQuery = complaintQuery.sort(sortBy);
    } else {
      complaintQuery = complaintQuery.sort('-createdAt');
    }

    // Export path returns a generated file instead of JSON
    if (format && ['excel', 'pdf'].includes(format.toLowerCase())) {
      const complaints = await complaintQuery.exec();

      if (format.toLowerCase() === 'excel') {
        const workbook = await buildWorkbook(complaints);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="complaint-report.xlsx"');
        await workbook.xlsx.write(res);
        res.end();
        return;
      }

      if (format.toLowerCase() === 'pdf') {
        renderPdfReport(res, complaints);
        return;
      }
    }

    const parsedPage = parseInt(page, 10) || 1;
    const parsedLimit = parseInt(limit, 10) || 20;
    const skip = (parsedPage - 1) * parsedLimit;

    const [complaints, total] = await Promise.all([
      complaintQuery.skip(skip).limit(parsedLimit).exec(),
      Complaint.countDocuments(queryObj)
    ]);

    return res.status(200).json({
      success: true,
      count: complaints.length,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        pages: Math.ceil(total / parsedLimit)
      },
      data: complaints
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};

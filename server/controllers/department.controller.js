const Department = require("../models/department.model");

exports.getDepartments = async (req, res) => {
  try {
    const data = await Department.find();
    res.json(data);
  } catch (err) {
    res.status(500).json(err);
  }
};

exports.createDepartment = async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.json(dept);
  } catch (err) {
    res.status(500).json(err);
  }
};
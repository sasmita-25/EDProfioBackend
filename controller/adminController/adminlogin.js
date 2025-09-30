const Admin = require('../../models/adminloginschema');
const bcrypt = require('bcrypt');
const EmployerAdmin = require('../../models/employeradminSchema');
const EmployeeSchema = require("../../models/employeeschema")
const EmployerSchema = require("../../models/employerSchema")
exports.getAllEmployerAdmins = async (req, res) => {
  try {
    // Fetch all documents
    const admins = await EmployerAdmin.find();

    res.status(200).json({
      success: true,
      count: admins.length,
      data: admins
    });
  } catch (error) {
    console.error("Error fetching employer admins:", error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching employer admins'
    });
  }
};
exports.adminSignup = async (req, res) => {
  const { adminid, username, password } = req.body;

  // Validate input
  if (!adminid || !username || !password) {
    return res.status(400).json({ success: false, message: 'Admin ID, username, and password are required' });
  }

  try {
    // Check if adminid already exists
    const existingAdminId = await Admin.findOne({ adminid });
    if (existingAdminId) {
      return res.status(400).json({ success: false, message: 'Admin ID already exists' });
    }

    // Check if username already exists
    const existingUsername = await Admin.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ success: false, message: 'Username already taken' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new admin
    const newAdmin = new Admin({ adminid, username, password: hashedPassword });
    await newAdmin.save();

    res.status(201).json({
      success: true,
      message: 'Admin registered successfully',
      data: { adminid, username }
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.adminLogin = async (req, res) => {
  const { adminid, username, password } = req.body;

  if ((!adminid && !username) || !password) {
    return res.status(400).json({ success: false, message: 'Admin ID/Username and password are required' });
  }

  try {
    // Find by adminid or username
    const admin = await Admin.findOne({
      $or: [
        { adminid: adminid || '' },
        { username: username || '' }
      ]
    });

    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }

    // Compare hashed passwords
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { adminid: admin.adminid, username: admin.username }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


exports.deleteCandidate = async (req, res) => {
  try {
    const { candidateId } = req.params;
    console.log("candidateId:", candidateId);

    const empData = await EmployeeSchema.findByIdAndDelete(candidateId);

    if (!empData) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Candidate deleted successfully",
    });
  } catch (err) {
    console.error("Error in deleting the candidate:", err);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting candidate",
      error: err.message,
    });
  }
};

exports.deleteEmployee = async (req,res) => {
  try{
    const {employeeId} = req.params;
    console.log('employeeId:', employeeId)

    const empData = await EmployerSchema.findByIdAndDelete(employeeId);
    if(!empData){
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
    });

    } catch (err) {
    console.error("Error in deleting the employee:", err);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting candidate",
      error: err.message,
    });
  }
}

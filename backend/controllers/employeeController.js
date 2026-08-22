import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Attendance from '../models/Attendance.js';
import TimeOffRequest from '../models/TimeOffRequest.js';
import { generateLoginId, generateSystemPassword } from '../utils/idGenerator.js';
import { calculateSalaryBreakdown } from '../utils/salaryCalculator.js';

// Helper to calculate live status for a list of employees for today
async function computeLiveStatus(employees, companyId) {
  const today = new Date().toISOString().split('T')[0];

  // Fetch today's attendance records
  const attendances = await Attendance.find({
    companyId,
    date: today,
  });

  // Fetch approved time off requests spanning today
  const timeOffs = await TimeOffRequest.find({
    companyId,
    status: 'Approved',
    fromDate: { $lte: today },
    toDate: { $gte: today },
  });

  const attendanceMap = new Map();
  attendances.forEach((att) => {
    attendanceMap.set(String(att.employeeId), att);
  });

  const timeOffSet = new Set();
  timeOffs.forEach((to) => {
    timeOffSet.add(String(to.employeeId));
  });

  return employees.map((emp) => {
    const empObj = emp.toObject ? emp.toObject() : emp;
    const att = attendanceMap.get(String(emp._id));
    const onLeave = timeOffSet.has(String(emp._id));

    let status = 'absent';
    if (onLeave) {
      status = 'on_leave';
    } else if (att && att.checkInTime && !att.checkOutTime) {
      status = 'present';
    } else if (att && att.checkInTime && att.checkOutTime) {
      // Completed day
      status = 'present';
    } else {
      status = 'absent';
    }

    empObj.currentStatus = status;
    return empObj;
  });
}

// @desc    Get all employees for company (Landing page grid)
// @route   GET /api/employees
// @access  Private
export const getEmployees = async (req, res) => {
  try {
    const { search, department, status } = req.query;
    const companyId = req.user.companyId;

    let query = { companyId };

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { loginId: searchRegex },
        { 'profile.jobTitle': searchRegex },
        { 'profile.department': searchRegex },
        { 'profile.skills': searchRegex },
      ];
    }

    if (department && department !== 'All') {
      query['profile.department'] = department;
    }

    let employees = await User.find(query)
      .select('-password')
      .populate('companyId', 'name companyCode logoUrl')
      .sort({ createdAt: -1 });

    let employeesWithStatus = await computeLiveStatus(employees, companyId);

    if (status && status !== 'All') {
      employeesWithStatus = employeesWithStatus.filter((emp) => emp.currentStatus === status);
    }

    // If requester is not admin, remove salaryInfo from list response
    if (req.user.role !== 'admin') {
      employeesWithStatus = employeesWithStatus.map((emp) => {
        const copy = { ...emp };
        delete copy.salaryInfo;
        return copy;
      });
    }

    res.json({
      success: true,
      count: employeesWithStatus.length,
      employees: employeesWithStatus,
    });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch employees' });
  }
};

// @desc    Get single employee details
// @route   GET /api/employees/:id
// @access  Private
export const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).populate('companyId').select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const today = new Date().toISOString().split('T')[0];
    const todayAtt = await Attendance.findOne({ employeeId: user._id, date: today });
    const todayLeave = await TimeOffRequest.findOne({
      employeeId: user._id,
      status: 'Approved',
      fromDate: { $lte: today },
      toDate: { $gte: today },
    });

    let currentStatus = 'absent';
    if (todayLeave) {
      currentStatus = 'on_leave';
    } else if (todayAtt && todayAtt.checkInTime && !todayAtt.checkOutTime) {
      currentStatus = 'present';
    } else if (todayAtt && todayAtt.checkInTime) {
      currentStatus = 'present';
    }

    const userObj = user.toObject();
    userObj.currentStatus = currentStatus;

    // Check if requester is Admin or requesting own profile
    const isAdmin = req.user.role === 'admin';
    const isSelf = String(req.user._id) === String(user._id);

    // Hide salary info from non-admins (even for self in the profile view according to spec)
    if (!isAdmin) {
      delete userObj.salaryInfo;
    }

    res.json({
      success: true,
      employee: userObj,
      isAdmin,
      isSelf,
    });
  } catch (error) {
    console.error('Get employee by ID error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch employee profile' });
  }
};

// @desc    Create new employee (Admin/HR only)
// @route   POST /api/employees
// @access  Private (Admin only)
export const createEmployee = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      department,
      jobTitle,
      manager,
      monthWage,
      workingDaysPerWeek,
      basicTime,
      address,
      gender,
      dob,
      dateOfJoining,
      panNo,
      aadharNo,
      bankDetails,
      skills,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'An employee with this email already exists' });
    }

    const company = await Company.findById(req.user.companyId);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    const joiningYear = dateOfJoining ? new Date(dateOfJoining).getFullYear() : new Date().getFullYear();
    const { loginId, serialNumber } = await generateLoginId(company._id, company.name, name, joiningYear);

    // System-generated temporary password
    const temporaryPassword = generateSystemPassword();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(temporaryPassword, salt);

    // Initial Salary computation
    const wage = Number(monthWage) || 45000;
    const salaryData = calculateSalaryBreakdown({
      monthWage: wage,
      workingDaysPerWeek: workingDaysPerWeek || 5,
      basicTime: basicTime || '40 Hours / Week',
    });

    const parsedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string'
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : ['Problem Solving', 'Communication', 'Teamwork'];

    const newEmployee = await User.create({
      loginId,
      name,
      email: email.toLowerCase(),
      phone: phone || '',
      password: hashedPassword,
      rawGeneratedPassword: temporaryPassword, // Provided in response to Admin
      role: 'employee',
      companyId: company._id,
      mustChangePassword: true,
      currentStatus: 'absent',
      joiningYear,
      serialNumber,
      profile: {
        department: department || 'Engineering',
        jobTitle: jobTitle || 'Associate',
        manager: manager || req.user.name || 'HR Manager',
        profilePicture: '',
        about: `Employee at ${company.name} in the ${department || 'Engineering'} department.`,
        whatILove: 'Solving interesting problems and working with great colleagues.',
        interests: 'Technology, learning new skills, and creative problem solving.',
        skills: parsedSkills,
        certifications: [],
      },
      privateInfo: {
        address: address || 'Hyderabad, Telangana, India',
        personalEmail: email.toLowerCase(),
        personalMobile: phone || '',
        gender: gender || 'Male',
        maritalStatus: 'Single',
        dob: dob || '1996-01-01',
        panNo: panNo || 'ABCDE1234F',
        aadharNo: aadharNo || '9876 5432 1098',
        dateOfJoining: dateOfJoining || new Date().toISOString().split('T')[0],
        bankDetails: bankDetails || {
          accountNumber: '112233445566',
          bankName: 'HDFC Bank',
          ifscCode: 'HDFC0001234',
        },
      },
      salaryInfo: salaryData,
      leaveBalances: {
        paidTimeOff: 24,
        sickLeave: 7,
        unpaidLeaves: 0,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Employee created successfully with auto-generated Login ID and Password',
      employee: {
        _id: newEmployee._id,
        loginId: newEmployee.loginId,
        name: newEmployee.name,
        email: newEmployee.email,
        phone: newEmployee.phone,
        role: newEmployee.role,
        currentStatus: newEmployee.currentStatus,
        profile: newEmployee.profile,
        systemPassword: temporaryPassword, // Return so admin can view/copy
      },
      credentials: {
        loginId: newEmployee.loginId,
        temporaryPassword: temporaryPassword,
        email: newEmployee.email,
        name: newEmployee.name,
      },
    });
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to create employee' });
  }
};

// @desc    Update employee profile (Resume and Private Info)
// @route   PUT /api/employees/:id/profile
// @access  Private (Admin or Self)
export const updateProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user.role === 'admin';
    const isSelf = String(req.user._id) === String(id);

    if (!isAdmin && !isSelf) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this profile' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const { profile, privateInfo, name, phone } = req.body;

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;

    if (profile) {
      user.profile = {
        ...user.profile.toObject(),
        ...profile,
      };
    }

    if (privateInfo) {
      user.privateInfo = {
        ...user.privateInfo.toObject(),
        ...privateInfo,
      };
    }

    if (req.file) {
      user.profile.profilePicture = `/uploads/${req.file.filename}`;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      employee: user,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

// @desc    Update employee salary info (Admin only)
// @route   PUT /api/employees/:id/salary
// @access  Private (Admin only)
export const updateSalaryInfo = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const salaryInput = req.body;
    const calculatedSalary = calculateSalaryBreakdown(salaryInput);

    if (calculatedSalary.isExceedingWage) {
      return res.status(400).json({
        success: false,
        message: `Sum of salary components (₹${calculatedSalary.sumOfComponents.toLocaleString()}) exceeds total monthly wage (₹${calculatedSalary.monthWage.toLocaleString()}).`,
        calculatedSalary,
      });
    }

    user.salaryInfo = calculatedSalary;
    await user.save();

    res.json({
      success: true,
      message: 'Salary structure updated and recalculated successfully',
      salaryInfo: user.salaryInfo,
    });
  } catch (error) {
    console.error('Update salary error:', error);
    res.status(500).json({ success: false, message: 'Failed to update salary info' });
  }
};

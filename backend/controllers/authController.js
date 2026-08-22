import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Attendance from '../models/Attendance.js';
import { generateToken } from '../middleware/authMiddleware.js';
import { generateLoginId, getCompanyCode } from '../utils/idGenerator.js';
import { calculateSalaryBreakdown } from '../utils/salaryCalculator.js';

// @desc    Register a new Company and Admin User (Initial setup)
// @route   POST /api/auth/signup
// @access  Public
export const signup = async (req, res) => {
  try {
    const { companyName, name, email, phone, password, confirmPassword } = req.body;

    if (!companyName || !name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    let logoUrl = '';
    if (req.file) {
      logoUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.logoUrl) {
      logoUrl = req.body.logoUrl;
    }

    const companyCode = getCompanyCode(companyName);

    // Create Company
    const company = await Company.create({
      name: companyName,
      companyCode,
      logoUrl,
      email: email.toLowerCase(),
      phone: phone || '',
    });

    const currentYear = new Date().getFullYear();
    const { loginId, serialNumber } = await generateLoginId(company._id, companyName, name, currentYear);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Initial Salary computation for Admin
    const defaultSalary = calculateSalaryBreakdown({
      monthWage: 80000,
      workingDaysPerWeek: 5,
      basicTime: '40 Hours / Week',
    });

    const user = await User.create({
      loginId,
      name,
      email: email.toLowerCase(),
      phone: phone || '',
      password: hashedPassword,
      role: 'admin',
      companyId: company._id,
      mustChangePassword: false,
      currentStatus: 'absent',
      joiningYear: currentYear,
      serialNumber,
      profile: {
        department: 'Executive / HR Management',
        jobTitle: 'HR Director / Administrator',
        manager: 'Board of Directors',
        profilePicture: '',
        about: `System Administrator & HR Director at ${companyName}.`,
        skills: ['HR Operations', 'Talent Management', 'Payroll Administration', 'Strategic Planning', 'Leadership'],
        certifications: [
          {
            title: 'Certified HR Professional (SHRM-CP)',
            issuedBy: 'SHRM',
            year: `${currentYear - 2}`,
          },
        ],
      },
      salaryInfo: defaultSalary,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Company and Admin account created successfully',
      token,
      user: {
        _id: user._id,
        loginId: user.loginId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        companyId: user.companyId,
        mustChangePassword: user.mustChangePassword,
        currentStatus: user.currentStatus,
        profile: user.profile,
        leaveBalances: user.leaveBalances,
      },
      company: {
        _id: company._id,
        name: company.name,
        companyCode: company.companyCode,
        logoUrl: company.logoUrl,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error during signup' });
  }
};

// @desc    Sign In (Login via Login ID or Email)
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { loginIdentifier, password } = req.body;

    if (!loginIdentifier || !password) {
      return res.status(400).json({ success: false, message: 'Please provide Login ID/Email and password' });
    }

    const trimmed = loginIdentifier.trim();
    const user = await User.findOne({
      $or: [
        { email: trimmed.toLowerCase() },
        { loginId: trimmed.toUpperCase() },
      ],
    }).populate('companyId');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid Login ID or Password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid Login ID or Password' });
    }

    // Check today's attendance to sync current status
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = await Attendance.findOne({
      employeeId: user._id,
      date: today,
    });

    if (todayAttendance) {
      if (todayAttendance.checkInTime && !todayAttendance.checkOutTime) {
        user.currentStatus = 'present';
      } else if (todayAttendance.status === 'on_leave') {
        user.currentStatus = 'on_leave';
      } else {
        user.currentStatus = 'absent';
      }
      await user.save();
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        loginId: user.loginId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        companyId: user.companyId?._id || user.companyId,
        mustChangePassword: user.mustChangePassword,
        currentStatus: user.currentStatus,
        profile: user.profile,
        leaveBalances: user.leaveBalances,
      },
      company: user.companyId
        ? {
            _id: user.companyId._id,
            name: user.companyId.name,
            companyCode: user.companyId.companyCode,
            logoUrl: user.companyId.logoUrl,
          }
        : null,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// @desc    Change password (for Security tab)
// @route   POST /api/auth/change-password
// @access  Private
export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmNewPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide old and new passwords' });
    }

    if (confirmNewPassword && newPassword !== confirmNewPassword) {
      return res.status(400).json({ success: false, message: 'New passwords do not match' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.rawGeneratedPassword = ''; // Clear temporary password if any
    user.mustChangePassword = false;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully! You can now use your new password.',
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Server error changing password' });
  }
};

// @desc    Get currently logged in user profile & company
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('companyId').select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Sync status with today's attendance
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = await Attendance.findOne({
      employeeId: user._id,
      date: today,
    });

    let currentStatus = user.currentStatus;
    if (todayAttendance) {
      if (todayAttendance.checkInTime && !todayAttendance.checkOutTime) {
        currentStatus = 'present';
      } else if (todayAttendance.status === 'on_leave') {
        currentStatus = 'on_leave';
      } else {
        currentStatus = 'absent';
      }
      if (currentStatus !== user.currentStatus) {
        user.currentStatus = currentStatus;
        await user.save();
      }
    }

    res.json({
      success: true,
      user,
      company: user.companyId,
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching user details' });
  }
};

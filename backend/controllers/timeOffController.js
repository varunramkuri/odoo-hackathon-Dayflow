import TimeOffRequest from '../models/TimeOffRequest.js';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';

/**
 * Calculate working days between two dates (inclusive)
 */
function calculateWorkingDays(startDateStr, endDateStr) {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);

  if (start > end) return 0;

  let count = 0;
  const current = new Date(start);

  while (current <= end) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      // Monday to Friday
      count++;
    }
    current.setDate(current.getDate() + 1);
  }

  // If date range is only on weekend, return at least 1 day or actual diff
  return Math.max(1, count);
}

// @desc    Apply for Time Off (Modal)
// @route   POST /api/timeoff/apply
// @access  Private
export const applyTimeOff = async (req, res) => {
  try {
    const { timeOffType, fromDate, toDate, reason } = req.body;
    const employeeId = req.user._id;
    const companyId = req.user.companyId;

    if (!timeOffType || !fromDate || !toDate) {
      return res.status(400).json({ success: false, message: 'Please provide time off type and valid date range' });
    }

    if (new Date(fromDate) > new Date(toDate)) {
      return res.status(400).json({ success: false, message: 'Start date cannot be after end date' });
    }

    let attachmentUrl = '';
    let attachmentName = '';

    if (req.file) {
      attachmentUrl = `/uploads/${req.file.filename}`;
      attachmentName = req.file.originalname;
    } else if (req.body.attachmentUrl) {
      attachmentUrl = req.body.attachmentUrl;
      attachmentName = req.body.attachmentName || 'Attachment';
    }

    // Business Rule: Attachment required for Sick Leave
    if (timeOffType === 'Sick Leave' && !attachmentUrl) {
      return res.status(400).json({
        success: false,
        message: 'Medical certificate / attachment is required when applying for Sick Leave.',
      });
    }

    const allocationDays = calculateWorkingDays(fromDate, toDate);

    // Check balance
    const user = await User.findById(employeeId);
    if (timeOffType === 'Paid Time Off' && user.leaveBalances.paidTimeOff < allocationDays) {
      return res.status(400).json({
        success: false,
        message: `Insufficient Paid Time Off balance. Available: ${user.leaveBalances.paidTimeOff} days, Requested: ${allocationDays} days.`,
      });
    }

    if (timeOffType === 'Sick Leave' && user.leaveBalances.sickLeave < allocationDays) {
      return res.status(400).json({
        success: false,
        message: `Insufficient Sick Leave balance. Available: ${user.leaveBalances.sickLeave} days, Requested: ${allocationDays} days.`,
      });
    }

    const newRequest = await TimeOffRequest.create({
      employeeId,
      companyId,
      timeOffType,
      fromDate,
      toDate,
      allocationDays,
      attachmentUrl,
      attachmentName,
      reason: reason || '',
      status: 'Pending',
    });

    res.status(201).json({
      success: true,
      message: 'Time off request submitted successfully and is pending approval.',
      request: newRequest,
    });
  } catch (error) {
    console.error('Apply time off error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit time off request' });
  }
};

// @desc    Get logged-in employee's own time off requests & calendar markers
// @route   GET /api/timeoff/my-requests
// @access  Private
export const getMyRequests = async (req, res) => {
  try {
    const employeeId = req.user._id;

    const user = await User.findById(employeeId).select('leaveBalances name');
    const requests = await TimeOffRequest.find({ employeeId }).sort({ createdAt: -1 });

    res.json({
      success: true,
      leaveBalances: user.leaveBalances,
      requests,
    });
  } catch (error) {
    console.error('Get my requests error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch time off records' });
  }
};

// @desc    Get all time off requests & allocations for Admin/HR
// @route   GET /api/timeoff/all
// @access  Private (Admin only)
export const getAllRequests = async (req, res) => {
  try {
    const companyId = req.user.companyId;
    const { search, status, type } = req.query;

    let query = { companyId };
    if (status && status !== 'All') {
      query.status = status;
    }
    if (type && type !== 'All') {
      query.timeOffType = type;
    }

    const requests = await TimeOffRequest.find(query)
      .populate('employeeId', 'name loginId email profile leaveBalances')
      .sort({ createdAt: -1 });

    let filtered = requests;
    if (search) {
      const regex = new RegExp(search, 'i');
      filtered = requests.filter((r) => {
        const empName = r.employeeId?.name || '';
        const empLogin = r.employeeId?.loginId || '';
        return regex.test(empName) || regex.test(empLogin) || regex.test(r.timeOffType);
      });
    }

    // Also get all employees for Allocation tab
    const employees = await User.find({ companyId })
      .select('name loginId email profile leaveBalances')
      .sort({ name: 1 });

    // Company wide summary
    let pendingCount = 0;
    let approvedCount = 0;
    let rejectedCount = 0;

    requests.forEach((r) => {
      if (r.status === 'Pending') pendingCount++;
      if (r.status === 'Approved') approvedCount++;
      if (r.status === 'Rejected') rejectedCount++;
    });

    res.json({
      success: true,
      summary: {
        pendingCount,
        approvedCount,
        rejectedCount,
        totalRequests: requests.length,
      },
      requests: filtered,
      allocations: employees,
    });
  } catch (error) {
    console.error('Get all time off requests error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch time off requests' });
  }
};

// @desc    Approve or Reject Time Off Request (Admin action)
// @route   PUT /api/timeoff/:id/action
// @access  Private (Admin only)
export const handleRequestAction = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, adminRemarks } = req.body; // action: 'Approved' | 'Rejected'

    if (!['Approved', 'Rejected'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action. Must be Approved or Rejected.' });
    }

    const request = await TimeOffRequest.findById(id).populate('employeeId');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Time off request not found' });
    }

    const user = await User.findById(request.employeeId._id);
    const previousStatus = request.status;

    // Handle Leave Balance adjustments
    if (action === 'Approved' && previousStatus !== 'Approved') {
      if (request.timeOffType === 'Paid Time Off') {
        user.leaveBalances.paidTimeOff = Math.max(0, user.leaveBalances.paidTimeOff - request.allocationDays);
      } else if (request.timeOffType === 'Sick Leave') {
        user.leaveBalances.sickLeave = Math.max(0, user.leaveBalances.sickLeave - request.allocationDays);
      } else if (request.timeOffType === 'Unpaid Leaves') {
        user.leaveBalances.unpaidLeaves = (user.leaveBalances.unpaidLeaves || 0) + request.allocationDays;
      }

      // Check if today falls in range to update live status
      const today = new Date().toISOString().split('T')[0];
      if (today >= request.fromDate && today <= request.toDate) {
        user.currentStatus = 'on_leave';
      }
    } else if (action === 'Rejected' && previousStatus === 'Approved') {
      // Refund if previously approved
      if (request.timeOffType === 'Paid Time Off') {
        user.leaveBalances.paidTimeOff += request.allocationDays;
      } else if (request.timeOffType === 'Sick Leave') {
        user.leaveBalances.sickLeave += request.allocationDays;
      } else if (request.timeOffType === 'Unpaid Leaves') {
        user.leaveBalances.unpaidLeaves = Math.max(0, (user.leaveBalances.unpaidLeaves || 0) - request.allocationDays);
      }
    }

    request.status = action;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    if (adminRemarks) request.adminRemarks = adminRemarks;

    await request.save();
    await user.save();

    res.json({
      success: true,
      message: `Time off request ${action.toLowerCase()} successfully.`,
      request,
      updatedBalances: user.leaveBalances,
    });
  } catch (error) {
    console.error('Handle request action error:', error);
    res.status(500).json({ success: false, message: 'Failed to update time off request' });
  }
};

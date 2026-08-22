import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import TimeOffRequest from '../models/TimeOffRequest.js';

// Helper to format ISO date to YYYY-MM-DD
const formatDate = (d) => (d ? new Date(d).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);

// @desc    Check In (Persistent Widget)
// @route   POST /api/attendance/checkin
// @access  Private
export const checkIn = async (req, res) => {
  try {
    const today = formatDate(new Date());
    const employeeId = req.user._id;
    const companyId = req.user.companyId;

    let attendance = await Attendance.findOne({ employeeId, date: today });

    if (attendance && attendance.checkInTime && !attendance.checkOutTime) {
      return res.status(400).json({ success: false, message: 'You are already checked in for today' });
    }

    const now = new Date();

    if (!attendance) {
      attendance = new Attendance({
        employeeId,
        companyId,
        date: today,
        checkInTime: now,
        status: 'present',
      });
    } else {
      // Re-checkin if checked out or reset
      attendance.checkInTime = now;
      attendance.checkOutTime = null;
      attendance.status = 'present';
    }

    await attendance.save();

    // Update user status
    await User.findByIdAndUpdate(employeeId, { currentStatus: 'present' });

    res.json({
      success: true,
      message: 'Checked in successfully! Work timer started.',
      attendance,
      currentStatus: 'present',
    });
  } catch (error) {
    console.error('CheckIn error:', error);
    res.status(500).json({ success: false, message: 'Failed to check in' });
  }
};

// @desc    Check Out (Persistent Widget)
// @route   POST /api/attendance/checkout
// @access  Private
export const checkOut = async (req, res) => {
  try {
    const today = formatDate(new Date());
    const employeeId = req.user._id;

    const attendance = await Attendance.findOne({ employeeId, date: today });

    if (!attendance || !attendance.checkInTime) {
      return res.status(400).json({ success: false, message: 'No active check-in found for today' });
    }

    if (attendance.checkOutTime) {
      return res.status(400).json({ success: false, message: 'You have already checked out for today' });
    }

    const now = new Date();
    attendance.checkOutTime = now;

    // Calculate work hours
    const diffMs = now.getTime() - new Date(attendance.checkInTime).getTime();
    const diffHours = Number((diffMs / (1000 * 60 * 60)).toFixed(2));
    attendance.workHours = diffHours;

    // Extra hours over standard 8 hours
    attendance.extraHours = diffHours > 8 ? Number((diffHours - 8).toFixed(2)) : 0;
    attendance.status = diffHours >= 4 ? 'present' : 'half_day';

    await attendance.save();

    // Update user status to absent (or day complete)
    await User.findByIdAndUpdate(employeeId, { currentStatus: 'absent' });

    res.json({
      success: true,
      message: `Checked out successfully! Total work time: ${diffHours} hrs`,
      attendance,
      currentStatus: 'absent',
    });
  } catch (error) {
    console.error('CheckOut error:', error);
    res.status(500).json({ success: false, message: 'Failed to check out' });
  }
};

// @desc    Get current user's live status & today's record
// @route   GET /api/attendance/today-status
// @access  Private
export const getTodayStatus = async (req, res) => {
  try {
    const today = formatDate(new Date());
    const employeeId = req.user._id;

    const attendance = await Attendance.findOne({ employeeId, date: today });
    const onLeave = await TimeOffRequest.findOne({
      employeeId,
      status: 'Approved',
      fromDate: { $lte: today },
      toDate: { $gte: today },
    });

    let isCheckedIn = false;
    let currentStatus = 'absent';

    if (onLeave) {
      currentStatus = 'on_leave';
    } else if (attendance && attendance.checkInTime && !attendance.checkOutTime) {
      isCheckedIn = true;
      currentStatus = 'present';
    } else if (attendance && attendance.checkInTime && attendance.checkOutTime) {
      isCheckedIn = false;
      currentStatus = 'absent';
    }

    res.json({
      success: true,
      isCheckedIn,
      currentStatus,
      attendance,
      onLeave: Boolean(onLeave),
    });
  } catch (error) {
    console.error('Get today status error:', error);
    res.status(500).json({ success: false, message: 'Failed to get today status' });
  }
};

// @desc    Get attendance for a specific day (Admin view)
// @route   GET /api/attendance/day
// @access  Private (Admin only)
export const getAttendanceForDay = async (req, res) => {
  try {
    const date = req.query.date || formatDate(new Date());
    const search = req.query.search || '';
    const companyId = req.user.companyId;

    let userQuery = { companyId };
    if (search) {
      const regex = new RegExp(search, 'i');
      userQuery.$or = [{ name: regex }, { loginId: regex }, { 'profile.department': regex }, { email: regex }];
    }

    const employees = await User.find(userQuery).select('name loginId email profile currentStatus role').sort({ name: 1 });

    const attendances = await Attendance.find({ companyId, date });
    const timeOffs = await TimeOffRequest.find({
      companyId,
      status: 'Approved',
      fromDate: { $lte: date },
      toDate: { $gte: date },
    });

    const attMap = new Map();
    attendances.forEach((a) => attMap.set(String(a.employeeId), a));

    const leaveMap = new Map();
    timeOffs.forEach((t) => leaveMap.set(String(t.employeeId), t));

    let presentCount = 0;
    let leaveCount = 0;
    let absentCount = 0;

    const list = employees.map((emp) => {
      const att = attMap.get(String(emp._id));
      const leave = leaveMap.get(String(emp._id));

      let dayStatus = 'absent';
      let checkInTime = null;
      let checkOutTime = null;
      let workHours = 0;
      let extraHours = 0;

      if (leave) {
        dayStatus = 'on_leave';
        leaveCount++;
      } else if (att && att.checkInTime) {
        dayStatus = 'present';
        checkInTime = att.checkInTime;
        checkOutTime = att.checkOutTime;
        workHours = att.workHours || 0;
        extraHours = att.extraHours || 0;
        presentCount++;
      } else {
        dayStatus = 'absent';
        absentCount++;
      }

      return {
        _id: att ? att._id : `virtual-${emp._id}`,
        employeeId: emp._id,
        name: emp.name,
        loginId: emp.loginId,
        department: emp.profile?.department || 'General',
        jobTitle: emp.profile?.jobTitle || 'Employee',
        date,
        checkInTime,
        checkOutTime,
        workHours,
        extraHours,
        status: dayStatus,
        timeOffType: leave ? leave.timeOffType : null,
      };
    });

    res.json({
      success: true,
      date,
      totalEmployees: employees.length,
      presentCount,
      leaveCount,
      absentCount,
      records: list,
    });
  } catch (error) {
    console.error('Get attendance for day error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch attendance for date' });
  }
};

// @desc    Get monthly attendance for logged in employee (Employee view)
// @route   GET /api/attendance/my-monthly
// @access  Private
export const getMyMonthlyAttendance = async (req, res) => {
  try {
    const employeeId = req.user._id;
    const companyId = req.user.companyId;

    const yearMonth = req.query.month || new Date().toISOString().substring(0, 7); // e.g. "2026-08"
    const [yearStr, monthStr] = yearMonth.split('-');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10); // 1-12

    const daysInMonth = new Date(year, month, 0).getDate();
    const todayStr = formatDate(new Date());

    // Fetch employee attendances for the selected month
    const startOfMonth = `${yearMonth}-01`;
    const endOfMonth = `${yearMonth}-${String(daysInMonth).padStart(2, '0')}`;

    const attendances = await Attendance.find({
      employeeId,
      date: { $gte: startOfMonth, $lte: endOfMonth },
    });

    const timeOffs = await TimeOffRequest.find({
      employeeId,
      status: 'Approved',
      $or: [
        { fromDate: { $gte: startOfMonth, $lte: endOfMonth } },
        { toDate: { $gte: startOfMonth, $lte: endOfMonth } },
        { fromDate: { $lte: startOfMonth }, toDate: { $gte: endOfMonth } },
      ],
    });

    const attMap = new Map();
    attendances.forEach((a) => attMap.set(a.date, a));

    // Construct full day-by-day record
    const records = [];
    let daysPresentCount = 0;
    let leavesCount = 0;
    let workingDaysTotal = 0;
    let absentDaysCount = 0;
    let unpaidLeavesCount = 0;

    const limitDay = yearMonth === todayStr.substring(0, 7) ? parseInt(todayStr.split('-')[2], 10) : daysInMonth;

    for (let d = 1; d <= daysInMonth; d++) {
      const dayDateStr = `${yearMonth}-${String(d).padStart(2, '0')}`;
      const dateObj = new Date(year, month - 1, d);
      const dayOfWeek = dateObj.getDay(); // 0 = Sun, 6 = Sat
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      if (!isWeekend) {
        workingDaysTotal++;
      }

      // Check if employee has approved leave on this date
      const activeLeave = timeOffs.find((t) => t.fromDate <= dayDateStr && t.toDate >= dayDateStr);
      const att = attMap.get(dayDateStr);

      let status = 'absent';
      let checkIn = null;
      let checkOut = null;
      let workHours = 0;
      let extraHours = 0;

      if (isWeekend) {
        status = 'weekend';
      } else if (activeLeave) {
        status = 'on_leave';
        if (d <= limitDay) {
          leavesCount++;
          if (activeLeave.timeOffType === 'Unpaid Leaves') {
            unpaidLeavesCount++;
          }
        }
      } else if (att && att.checkInTime) {
        status = 'present';
        checkIn = att.checkInTime;
        checkOut = att.checkOutTime;
        workHours = att.workHours || 0;
        extraHours = att.extraHours || 0;
        if (d <= limitDay) {
          daysPresentCount++;
        }
      } else {
        status = d <= limitDay ? 'absent' : 'upcoming';
        if (d <= limitDay && !isWeekend) {
          absentDaysCount++;
        }
      }

      records.push({
        date: dayDateStr,
        dayName: dateObj.toLocaleDateString('en-US', { weekday: 'short' }),
        checkIn,
        checkOut,
        workHours,
        extraHours,
        status,
        isWeekend,
        timeOffType: activeLeave ? activeLeave.timeOffType : null,
      });
    }

    // Rule: Total payable days = Total working days - unpaid leaves - absent days
    const totalPayableDays = Math.max(0, workingDaysTotal - absentDaysCount - unpaidLeavesCount);

    res.json({
      success: true,
      month: yearMonth,
      summary: {
        daysPresentCount,
        leavesCount,
        absentDaysCount,
        workingDaysTotal,
        totalPayableDays,
        unpaidLeavesCount,
      },
      records,
    });
  } catch (error) {
    console.error('Get monthly attendance error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch monthly attendance' });
  }
};

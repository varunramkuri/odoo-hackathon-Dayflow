import React, { useState, useEffect, useCallback } from 'react';
import { attendanceService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Clock,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle2,
  Plane,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Briefcase,
  UserCheck,
} from 'lucide-react';

export const AttendancePage = () => {
  const { user, isAdmin } = useAuth();

  // Admin state
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [searchTerm, setSearchTerm] = useState('');
  const [adminData, setAdminData] = useState({
    records: [],
    presentCount: 0,
    leaveCount: 0,
    absentCount: 0,
    totalEmployees: 0,
  });

  // Employee state
  const currentMonthStr = new Date().toISOString().substring(0, 7); // e.g. 2026-08
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [employeeData, setEmployeeData] = useState({
    records: [],
    summary: {
      daysPresentCount: 0,
      leavesCount: 0,
      absentDaysCount: 0,
      workingDaysTotal: 0,
      totalPayableDays: 0,
      unpaidLeavesCount: 0,
    },
  });

  const [loading, setLoading] = useState(true);

  // Fetch for Admin
  const fetchAdminAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await attendanceService.getDayAttendance({
        date: selectedDate,
        search: searchTerm,
      });
      if (res.data.success) {
        setAdminData({
          records: res.data.records,
          presentCount: res.data.presentCount,
          leaveCount: res.data.leaveCount,
          absentCount: res.data.absentCount,
          totalEmployees: res.data.totalEmployees,
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [selectedDate, searchTerm]);

  // Fetch for Employee
  const fetchEmployeeAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await attendanceService.getMyMonthlyAttendance({
        month: selectedMonth,
      });
      if (res.data.success) {
        setEmployeeData({
          records: res.data.records,
          summary: res.data.summary,
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth]);

  useEffect(() => {
    if (isAdmin) {
      fetchAdminAttendance();
    } else {
      fetchEmployeeAttendance();
    }
  }, [isAdmin, fetchAdminAttendance, fetchEmployeeAttendance]);

  // Admin date shift navigation
  const shiftDate = (days) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '—';
    return new Date(timeStr).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-28">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Clock className="w-7 h-7 text-cyan-400" />
            Attendance Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {isAdmin
              ? 'Organization-wide daily attendance logs & payroll verification'
              : 'Your monthly work logs, active durations, and payable days calculation'}
          </p>
        </div>
      </div>

      {/* ===================== ADMIN VIEW ===================== */}
      {isAdmin ? (
        <div className="space-y-6">
          {/* Daily Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-dark-900/80 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Total Staff
              </span>
              <span className="text-2xl font-bold font-mono text-white mt-1 block">
                {adminData.totalEmployees}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 neon-glow-emerald">
              <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Present Today
              </span>
              <span className="text-2xl font-bold font-mono text-emerald-300 mt-1 block">
                {adminData.presentCount}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/40 neon-glow-cyan">
              <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Plane className="w-3.5 h-3.5" />
                On Leave
              </span>
              <span className="text-2xl font-bold font-mono text-cyan-300 mt-1 block">
                {adminData.leaveCount}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 neon-glow-amber">
              <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Absent / Unmarked
              </span>
              <span className="text-2xl font-bold font-mono text-amber-300 mt-1 block">
                {adminData.absentCount}
              </span>
            </div>
          </div>

          {/* Date Controls & Search Filter Bar */}
          <div className="glass-panel p-4 flex flex-col md:flex-row items-center justify-between gap-4 border border-slate-800">
            {/* Date Navigation Controls */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => shiftDate(-1)}
                className="p-2 rounded-xl bg-dark-950 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40 transition-colors"
                title="Previous Day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-xs sm:text-sm font-semibold text-white focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>

              <button
                onClick={() => shiftDate(1)}
                className="p-2 rounded-xl bg-dark-950 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40 transition-colors"
                title="Next Day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setSelectedDate(todayStr)}
                className="px-3 py-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-xs font-bold text-cyan-300 hover:bg-cyan-900 transition-colors"
              >
                Today
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter by name, login ID, department..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-dark-950 border border-slate-800 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          {/* Admin All Employees Attendance Table */}
          <div className="glass-panel overflow-hidden border border-slate-800 shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-dark-950/90 text-slate-400 uppercase font-semibold text-[11px] tracking-wider">
                    <th className="py-3.5 px-5">Employee & ID</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4">Day</th>
                    <th className="py-3.5 px-4">Check In</th>
                    <th className="py-3.5 px-4">Check Out</th>
                    <th className="py-3.5 px-4">Work Hours</th>
                    <th className="py-3.5 px-4">Extra Hours</th>
                    <th className="py-3.5 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="py-12 text-center text-slate-500">
                        <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                        Loading daily attendance records...
                      </td>
                    </tr>
                  ) : adminData.records.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-10 text-center text-slate-500">
                        No attendance records found for this date.
                      </td>
                    </tr>
                  ) : (
                    adminData.records.map((row) => (
                      <tr key={row._id} className="hover:bg-dark-850/60 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-white">{row.name}</div>
                          <div className="text-[11px] font-mono text-cyan-400">{row.loginId}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">{row.department}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-400">{row.date}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-200">
                          {formatTime(row.checkInTime)}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-200">
                          {formatTime(row.checkOutTime)}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                          {row.workHours ? `${row.workHours} hrs` : '—'}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-purple-300">
                          {row.extraHours > 0 ? `+${row.extraHours} hrs` : '0 hrs'}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          {row.status === 'present' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              Present
                            </span>
                          ) : row.status === 'on_leave' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-[11px] font-semibold">
                              <Plane className="w-3 h-3" />
                              {row.timeOffType || 'On Leave'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-[11px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                              Absent
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ===================== EMPLOYEE VIEW ===================== */
        <div className="space-y-6">
          {/* Employee Monthly Summary Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-dark-900/80 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Total Working Days
              </span>
              <span className="text-2xl font-bold font-mono text-white mt-1 block">
                {employeeData.summary.workingDaysTotal}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 neon-glow-emerald">
              <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" />
                Count of Days Present
              </span>
              <span className="text-2xl font-bold font-mono text-emerald-300 mt-1 block">
                {employeeData.summary.daysPresentCount}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/40 neon-glow-cyan">
              <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Plane className="w-3.5 h-3.5" />
                Leaves Count
              </span>
              <span className="text-2xl font-bold font-mono text-cyan-300 mt-1 block">
                {employeeData.summary.leavesCount}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-500/50 neon-glow-purple">
              <span className="text-[11px] font-semibold text-purple-300 uppercase font-bold tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-purple-400" />
                Total Payable Days
              </span>
              <span className="text-2xl font-bold font-mono text-purple-300 mt-1 block">
                {employeeData.summary.totalPayableDays}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                (Basis for Payroll Generation)
              </span>
            </div>
          </div>

          {/* Month Selector Bar */}
          <div className="glass-panel p-4 flex items-center justify-between gap-4 border border-slate-800">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-cyan-400" />
              <div>
                <span className="text-xs font-semibold text-white">Select Month View</span>
                <p className="text-[11px] text-slate-400">Review your daily timestamps and duration</p>
              </div>
            </div>

            <div>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-xs sm:text-sm font-semibold text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          {/* Employee Monthly Day-Wise Table */}
          <div className="glass-panel overflow-hidden border border-slate-800 shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-dark-950/90 text-slate-400 uppercase font-semibold text-[11px] tracking-wider">
                    <th className="py-3.5 px-5">Date</th>
                    <th className="py-3.5 px-4">Day</th>
                    <th className="py-3.5 px-4">Check In</th>
                    <th className="py-3.5 px-4">Check Out</th>
                    <th className="py-3.5 px-4">Work Hours</th>
                    <th className="py-3.5 px-4">Extra Hours</th>
                    <th className="py-3.5 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-500">
                        <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                        Loading monthly logs...
                      </td>
                    </tr>
                  ) : (
                    employeeData.records.map((row) => (
                      <tr
                        key={row.date}
                        className={`transition-colors ${
                          row.isWeekend ? 'bg-dark-950/40 opacity-60' : 'hover:bg-dark-850/60'
                        }`}
                      >
                        <td className="py-3.5 px-5 font-mono text-white font-bold">{row.date}</td>
                        <td className="py-3.5 px-4 text-slate-400">{row.dayName}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-200">{formatTime(row.checkIn)}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-200">{formatTime(row.checkOut)}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                          {row.workHours ? `${row.workHours} hrs` : '—'}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-purple-300">
                          {row.extraHours > 0 ? `+${row.extraHours} hrs` : '0 hrs'}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          {row.status === 'present' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              Present
                            </span>
                          ) : row.status === 'on_leave' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-[11px] font-semibold">
                              <Plane className="w-3 h-3" />
                              {row.timeOffType || 'Leave'}
                            </span>
                          ) : row.isWeekend ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-900 text-slate-500 text-[10px]">
                              Weekend
                            </span>
                          ) : row.status === 'upcoming' ? (
                            <span className="text-slate-600 text-[11px]">Upcoming</span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-[11px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                              Absent
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { timeOffService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { TimeOffModal } from '../../components/TimeOffModal';
import {
  CalendarCheck,
  Calendar as CalendarIcon,
  Check,
  X,
  Plus,
  Search,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plane,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Sparkles,
  PieChart,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const TimeOffPage = () => {
  const { user, isAdmin } = useAuth();

  // Admin state
  const [adminSubTab, setAdminSubTab] = useState('timeoff'); // 'timeoff' | 'allocation'
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [allRequests, setAllRequests] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [summary, setSummary] = useState({ pendingCount: 0, approvedCount: 0, rejectedCount: 0, totalRequests: 0 });

  // Employee state
  const [myRequests, setMyRequests] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState({ paidTimeOff: 24, sickLeave: 7, unpaidLeaves: 0 });
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  // Fetch for Admin
  const fetchAdminTimeOff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await timeOffService.getAllRequests({
        search: searchTerm,
        status: statusFilter,
        type: typeFilter,
      });
      if (res.data.success) {
        setAllRequests(res.data.requests);
        setAllocations(res.data.allocations || []);
        setSummary(res.data.summary);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter, typeFilter]);

  // Fetch for Employee
  const fetchEmployeeTimeOff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await timeOffService.getMyRequests();
      if (res.data.success) {
        setMyRequests(res.data.requests);
        setLeaveBalances(res.data.leaveBalances);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchAdminTimeOff();
    } else {
      fetchEmployeeTimeOff();
    }
  }, [isAdmin, fetchAdminTimeOff, fetchEmployeeTimeOff]);

  // Handle Approve / Reject action
  const handleAction = async (requestId, action) => {
    setActionLoading(requestId);
    try {
      const res = await timeOffService.handleAction(requestId, { action });
      if (res.data.success) {
        if (action === 'Approved') {
          confetti({
            particleCount: 70,
            spread: 50,
            origin: { y: 0.6 },
            colors: ['#00f0ff', '#10b981'],
          });
        }
        fetchAdminTimeOff();
      }
    } catch (err) {
      console.error('Error handling time off action:', err);
    } finally {
      setActionLoading(null);
    }
  };

  // Helper for Calendar Grid rendering for Employee
  const renderCalendar = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth(); // 0-11
    const firstDay = new Date(year, month, 1).getDay(); // 0 Sun - 6 Sat
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Map approved / pending leaves by date
    const leaveMap = new Map();
    myRequests.forEach((req) => {
      const start = new Date(req.fromDate);
      const end = new Date(req.toDate);
      const cur = new Date(start);
      while (cur <= end) {
        const dateStr = cur.toISOString().split('T')[0];
        leaveMap.set(dateStr, req);
        cur.setDate(cur.getDate() + 1);
      }
    });

    const calendarCells = [];
    // Leading empty cells
    for (let i = 0; i < firstDay; i++) {
      calendarCells.push(
        <div key={`empty-${i}`} className="h-20 bg-dark-950/30 border border-slate-900/60 rounded-lg" />
      );
    }

    const todayStr = new Date().toISOString().split('T')[0];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const leave = leaveMap.get(dateStr);
      const isToday = dateStr === todayStr;

      let cellBg = 'bg-dark-950 border-slate-800/80';
      let leaveBadge = null;

      if (leave) {
        if (leave.status === 'Approved') {
          cellBg = 'bg-cyan-950/40 border-cyan-500/60 shadow-neon-cyan';
          leaveBadge = (
            <div className="mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 truncate">
              {leave.timeOffType}
            </div>
          );
        } else if (leave.status === 'Pending') {
          cellBg = 'bg-amber-950/30 border-amber-500/40';
          leaveBadge = (
            <div className="mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 truncate">
              Pending: {leave.timeOffType}
            </div>
          );
        }
      }

      calendarCells.push(
        <div
          key={day}
          className={`h-20 p-2 rounded-xl border flex flex-col justify-between transition-all ${cellBg} ${
            isToday ? 'ring-1 ring-cyan-400' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-bold font-mono ${
                isToday ? 'text-cyan-400 font-extrabold' : 'text-slate-300'
              }`}
            >
              {day}
            </span>
            {isToday && (
              <span className="text-[9px] font-bold uppercase bg-cyan-400 text-dark-950 px-1 rounded">
                Today
              </span>
            )}
          </div>
          {leaveBadge}
        </div>
      );
    }

    return calendarCells;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-28">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <CalendarCheck className="w-7 h-7 text-cyan-400" />
            Time Off & Leave Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {isAdmin
              ? 'Review employee leave requests and allocate organizational quotas'
              : 'Apply for time off, view your available quotas, and track approval status'}
          </p>
        </div>

        {/* Employee Apply Time Off Button */}
        {!isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-cyan-400 to-purple-600 font-bold text-sm text-dark-950 hover:opacity-90 transition-all shadow-neon-cyan active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Request Time Off</span>
          </button>
        )}
      </div>

      {/* ===================== ADMIN VIEW ===================== */}
      {isAdmin ? (
        <div className="space-y-6">
          {/* Leave Balance Summary Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/40 neon-glow-cyan">
              <span className="text-[11px] font-semibold text-cyan-300 uppercase tracking-wider block">
                Paid Time Off Balance
              </span>
              <span className="text-2xl font-bold font-mono text-cyan-300 mt-1 block">24 Days Available</span>
            </div>

            <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/40 neon-glow-purple">
              <span className="text-[11px] font-semibold text-purple-300 uppercase tracking-wider block">
                Sick Time Off Balance
              </span>
              <span className="text-2xl font-bold font-mono text-purple-300 mt-1 block">07 Days Available</span>
            </div>

            <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 neon-glow-amber">
              <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider block">
                Pending Requests
              </span>
              <span className="text-2xl font-bold font-mono text-amber-300 mt-1 block">
                {summary.pendingCount}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 neon-glow-emerald">
              <span className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider block">
                Approved Leaves
              </span>
              <span className="text-2xl font-bold font-mono text-emerald-300 mt-1 block">
                {summary.approvedCount}
              </span>
            </div>
          </div>

          {/* Sub-Tabs: Time Off | Allocation */}
          <div className="flex items-center gap-2 p-1 rounded-xl bg-dark-900 border border-slate-800 w-fit">
            <button
              onClick={() => setAdminSubTab('timeoff')}
              className={`px-5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                adminSubTab === 'timeoff'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-neon-cyan'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Time Off Requests
            </button>
            <button
              onClick={() => setAdminSubTab('allocation')}
              className={`px-5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                adminSubTab === 'allocation'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-neon-cyan'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Quota Allocation
            </button>
          </div>

          {adminSubTab === 'timeoff' ? (
            /* Sub-Tab 1: Time Off Requests Table */
            <div className="space-y-4">
              {/* Search & Filter Bar */}
              <div className="glass-panel p-4 flex flex-col md:flex-row items-center justify-between gap-4 border border-slate-800">
                <div className="relative w-full md:w-80">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name, login ID..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-dark-950 border border-slate-800 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-xs font-semibold text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-xs font-semibold text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="All">All Leave Types</option>
                    <option value="Paid Time Off">Paid Time Off</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Unpaid Leaves">Unpaid Leaves</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="glass-panel overflow-hidden border border-slate-800 shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 bg-dark-950/90 text-slate-400 uppercase font-semibold text-[11px] tracking-wider">
                        <th className="py-3.5 px-5">Name & ID</th>
                        <th className="py-3.5 px-4">Start Date</th>
                        <th className="py-3.5 px-4">End Date</th>
                        <th className="py-3.5 px-4">Time Off Type</th>
                        <th className="py-3.5 px-4">Allocation</th>
                        <th className="py-3.5 px-4">Attachment</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium">
                      {loading ? (
                        <tr>
                          <td colSpan="8" className="py-12 text-center text-slate-500">
                            <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            Loading requests...
                          </td>
                        </tr>
                      ) : allRequests.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="py-10 text-center text-slate-500">
                            No time off requests found.
                          </td>
                        </tr>
                      ) : (
                        allRequests.map((req) => (
                          <tr key={req._id} className="hover:bg-dark-850/60 transition-colors">
                            <td className="py-3.5 px-5">
                              <div className="font-bold text-white">{req.employeeId?.name || 'Staff Member'}</div>
                              <div className="text-[11px] font-mono text-cyan-400">
                                {req.employeeId?.loginId || 'ID'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-slate-300">{req.fromDate}</td>
                            <td className="py-3.5 px-4 font-mono text-slate-300">{req.toDate}</td>
                            <td className="py-3.5 px-4 text-purple-300 font-semibold">{req.timeOffType}</td>
                            <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">
                              {String(req.allocationDays).padStart(2, '0')}.00 Days
                            </td>
                            <td className="py-3.5 px-4">
                              {req.attachmentUrl ? (
                                <a
                                  href={req.attachmentUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-700 text-xs text-cyan-300 hover:border-cyan-500 transition-colors"
                                >
                                  <FileText className="w-3 h-3 text-cyan-400" />
                                  <span>View Certificate</span>
                                </a>
                              ) : (
                                <span className="text-slate-600 text-xs">—</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {req.status === 'Approved' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Approved
                                </span>
                              ) : req.status === 'Rejected' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300 text-[11px] font-semibold">
                                  <XCircle className="w-3 h-3" />
                                  Rejected
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-[11px] font-semibold">
                                  <Clock className="w-3 h-3" />
                                  Pending
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleAction(req._id, 'Approved')}
                                  disabled={actionLoading === req._id || req.status === 'Approved'}
                                  className="p-1.5 rounded-lg bg-emerald-950 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                  title="Approve Request"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleAction(req._id, 'Rejected')}
                                  disabled={actionLoading === req._id || req.status === 'Rejected'}
                                  className="p-1.5 rounded-lg bg-rose-950 border border-rose-500/40 text-rose-400 hover:bg-rose-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                  title="Reject Request"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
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
            /* Sub-Tab 2: Quota Allocation Overview */
            <div className="glass-panel overflow-hidden border border-slate-800 shadow-2xl">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-cyan-400" />
                  Employee Leave Balances & Annual Quotas
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-dark-950/90 text-slate-400 uppercase font-semibold text-[11px] tracking-wider">
                      <th className="py-3.5 px-5">Employee</th>
                      <th className="py-3.5 px-4">Department</th>
                      <th className="py-3.5 px-4">Paid Time Off (Annual 24)</th>
                      <th className="py-3.5 px-4">Sick Leave (Annual 7)</th>
                      <th className="py-3.5 px-4">Unpaid Leaves Taken</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium">
                    {allocations.map((emp) => (
                      <tr key={emp._id} className="hover:bg-dark-850/60 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-white">{emp.name}</div>
                          <div className="text-[11px] font-mono text-cyan-400">{emp.loginId}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">{emp.profile?.department || 'Staff'}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">
                          {emp.leaveBalances?.paidTimeOff || 0} Days Available
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-purple-300">
                          {emp.leaveBalances?.sickLeave || 0} Days Available
                        </td>
                        <td className="py-3.5 px-4 font-mono text-amber-400">
                          {emp.leaveBalances?.unpaidLeaves || 0} Days
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ===================== EMPLOYEE VIEW ===================== */
        <div className="space-y-6">
          {/* Leave Balances Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-panel p-5 border border-cyan-500/40 shadow-neon-cyan">
              <span className="text-[11px] font-semibold text-cyan-300 uppercase tracking-wider block">
                Paid Time Off
              </span>
              <div className="text-2xl sm:text-3xl font-mono font-extrabold text-cyan-300 mt-1">
                {String(leaveBalances.paidTimeOff).padStart(2, '0')} Days
              </div>
              <span className="text-xs text-slate-400 mt-1 block">Available for planned leaves</span>
            </div>

            <div className="glass-panel p-5 border border-purple-500/40 shadow-neon-purple">
              <span className="text-[11px] font-semibold text-purple-300 uppercase tracking-wider block">
                Sick Time Off
              </span>
              <div className="text-2xl sm:text-3xl font-mono font-extrabold text-purple-300 mt-1">
                {String(leaveBalances.sickLeave).padStart(2, '0')} Days
              </div>
              <span className="text-xs text-slate-400 mt-1 block">Medical certificate required</span>
            </div>

            <div className="glass-panel p-5 border border-amber-500/40">
              <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider block">
                Unpaid Leaves Taken
              </span>
              <div className="text-2xl sm:text-3xl font-mono font-extrabold text-amber-300 mt-1">
                {String(leaveBalances.unpaidLeaves || 0).padStart(2, '0')} Days
              </div>
              <span className="text-xs text-slate-400 mt-1 block">Reduces monthly payable days</span>
            </div>
          </div>

          {/* Interactive Monthly Calendar View */}
          <div className="glass-panel p-6 border border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <CalendarIcon className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">
                  {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const prev = new Date(calendarMonth);
                    prev.setMonth(prev.getMonth() - 1);
                    setCalendarMonth(prev);
                  }}
                  className="p-2 rounded-xl bg-dark-950 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCalendarMonth(new Date())}
                  className="px-3 py-1.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-xs font-bold text-cyan-300"
                >
                  Current Month
                </button>
                <button
                  onClick={() => {
                    const next = new Date(calendarMonth);
                    next.setMonth(next.getMonth() + 1);
                    setCalendarMonth(next);
                  }}
                  className="p-2 rounded-xl bg-dark-950 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Days of Week Header */}
            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[11px] font-bold text-slate-400 uppercase">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">{renderCalendar()}</div>
          </div>

          {/* Employee Request History Table */}
          <div className="glass-panel overflow-hidden border border-slate-800 shadow-2xl">
            <div className="p-4 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">My Submitted Requests</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-dark-950/90 text-slate-400 uppercase font-semibold text-[11px] tracking-wider">
                    <th className="py-3.5 px-5">Type</th>
                    <th className="py-3.5 px-4">Start Date</th>
                    <th className="py-3.5 px-4">End Date</th>
                    <th className="py-3.5 px-4">Allocation</th>
                    <th className="py-3.5 px-4">Attachment</th>
                    <th className="py-3.5 px-4">Reason</th>
                    <th className="py-3.5 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {myRequests.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-10 text-center text-slate-500">
                        You have not submitted any time off requests yet.
                      </td>
                    </tr>
                  ) : (
                    myRequests.map((r) => (
                      <tr key={r._id} className="hover:bg-dark-850/60 transition-colors">
                        <td className="py-3.5 px-5 font-bold text-cyan-300">{r.timeOffType}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-300">{r.fromDate}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-300">{r.toDate}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-white">
                          {String(r.allocationDays).padStart(2, '0')}.00 Days
                        </td>
                        <td className="py-3.5 px-4">
                          {r.attachmentUrl ? (
                            <a
                              href={r.attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-cyan-400 hover:underline flex items-center gap-1 text-xs"
                            >
                              <FileText className="w-3 h-3" />
                              View
                            </a>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">{r.reason || '—'}</td>
                        <td className="py-3.5 px-5 text-right">
                          {r.status === 'Approved' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold">
                              <CheckCircle2 className="w-3 h-3" />
                              Approved
                            </span>
                          ) : r.status === 'Rejected' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300 text-[11px] font-semibold">
                              <XCircle className="w-3 h-3" />
                              Rejected
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-[11px] font-semibold">
                              <Clock className="w-3 h-3" />
                              Pending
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

      {/* Time Off Modal */}
      <TimeOffModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRequestSubmitted={fetchEmployeeTimeOff}
      />
    </div>
  );
};

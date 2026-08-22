import React, { useState, useEffect, useCallback } from 'react';
import { employeeService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { EmployeeCard } from '../../components/EmployeeCard';
import { AddEmployeeModal } from '../../components/AddEmployeeModal';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Sparkles,
  Plane,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';

export const EmployeesPage = () => {
  const { user, isAdmin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employeeService.getAll({
        search: searchTerm,
        department: selectedDept,
        status: selectedStatus,
      });
      if (res.data.success) {
        setEmployees(res.data.employees);
      }
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedDept, selectedStatus]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchEmployees();
    }, 250);
    return () => clearTimeout(delayDebounce);
  }, [fetchEmployees]);

  const departments = [
    'All',
    'Engineering',
    'Product & Design',
    'DevOps & Infrastructure',
    'Quality Assurance',
    'Marketing & Sales',
    'Human Resources',
    'Finance & Operations',
  ];

  // Live status count counters
  const presentCount = employees.filter((e) => e.currentStatus === 'present').length;
  const leaveCount = employees.filter((e) => e.currentStatus === 'on_leave').length;
  const absentCount = employees.filter((e) => e.currentStatus === 'absent').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-28">
      {/* Top Banner / Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Users className="w-7 h-7 text-cyan-400" />
            Employees Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time workplace overview and employee records
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Refresh button */}
          <button
            onClick={fetchEmployees}
            className="p-2.5 rounded-xl bg-dark-900 border border-slate-800 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/40 transition-all"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* New Employee Button (Admin only) */}
          {isAdmin && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-cyan-400 to-purple-600 font-bold text-sm text-dark-950 hover:opacity-90 transition-all shadow-neon-cyan active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>New</span>
            </button>
          )}
        </div>
      </div>

      {/* Status Summary Pill Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setSelectedStatus('All')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            selectedStatus === 'All'
              ? 'bg-dark-850 border-cyan-500/50 shadow-neon-cyan'
              : 'bg-dark-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
            Total Members
          </span>
          <span className="text-xl font-bold font-mono text-white mt-0.5 block">{employees.length}</span>
        </button>

        <button
          onClick={() => setSelectedStatus('present')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            selectedStatus === 'present'
              ? 'bg-emerald-950/40 border-emerald-500/60 shadow-neon-emerald'
              : 'bg-dark-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Present in Office
          </span>
          <span className="text-xl font-bold font-mono text-emerald-300 mt-0.5 block">{presentCount}</span>
        </button>

        <button
          onClick={() => setSelectedStatus('on_leave')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            selectedStatus === 'on_leave'
              ? 'bg-cyan-950/40 border-cyan-500/60 shadow-neon-cyan'
              : 'bg-dark-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
            <Plane className="w-3.5 h-3.5" />
            On Leave
          </span>
          <span className="text-xl font-bold font-mono text-cyan-300 mt-0.5 block">{leaveCount}</span>
        </button>

        <button
          onClick={() => setSelectedStatus('absent')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            selectedStatus === 'absent'
              ? 'bg-amber-950/40 border-amber-500/60 shadow-neon-amber'
              : 'bg-dark-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Absent
          </span>
          <span className="text-xl font-bold font-mono text-amber-300 mt-0.5 block">{absentCount}</span>
        </button>
      </div>

      {/* Search & Department Filters */}
      <div className="glass-panel p-4 flex flex-col md:flex-row items-center justify-between gap-4 border border-slate-800">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, login ID, skills, title..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        {/* Department Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full md:w-auto px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-xs font-semibold text-slate-300 focus:outline-none focus:border-cyan-500 transition-colors"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employee Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-dark-900/60 border border-slate-800/60 animate-pulse p-5" />
          ))}
        </div>
      ) : employees.length === 0 ? (
        <div className="glass-panel p-12 text-center border border-slate-800/80">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No employees found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search filters or add a new employee if you are an Administrator.
          </p>
          {isAdmin && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="mt-4 px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-bold hover:bg-cyan-500/30 transition-colors"
            >
              Add First Employee
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {employees.map((emp) => (
            <EmployeeCard key={emp._id} employee={emp} />
          ))}
        </div>
      )}

      {/* Add Employee Modal (Admin Only) */}
      {isAdmin && (
        <AddEmployeeModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onEmployeeCreated={fetchEmployees}
        />
      )}
    </div>
  );
};

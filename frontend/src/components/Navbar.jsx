import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAttendance } from '../context/AttendanceContext';
import {
  Users,
  Clock,
  CalendarCheck,
  User,
  LogOut,
  ChevronDown,
  Building2,
  Menu,
  X,
  Plane,
  ShieldCheck,
} from 'lucide-react';

export const Navbar = () => {
  const { user, company, logout } = useAuth();
  const { isCheckedIn, currentStatus } = useAttendance();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  const navLinks = [
    { to: '/employees', label: 'Employees', icon: Users },
    { to: '/attendance', label: 'Attendance', icon: Clock },
    { to: '/timeoff', label: 'Time Off', icon: CalendarCheck },
  ];

  // Status dot style determination
  const getStatusIndicator = () => {
    if (currentStatus === 'on_leave') {
      return {
        bg: 'bg-cyan-500 shadow-[0_0_12px_#00f0ff]',
        label: 'On Leave',
        icon: Plane,
      };
    }
    if (isCheckedIn || currentStatus === 'present') {
      return {
        bg: 'bg-emerald-400 shadow-[0_0_12px_#10b981]',
        label: 'Present (Checked In)',
        icon: null,
      };
    }
    return {
      bg: 'bg-amber-400 shadow-[0_0_12px_#f59e0b]',
      label: 'Absent (Not Checked In)',
      icon: null,
    };
  };

  const statusInfo = getStatusIndicator();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-dark-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Company Logo & Brand */}
          <div className="flex items-center gap-3">
            <NavLink to="/employees" className="flex items-center gap-3 group">
              {company?.logoUrl ? (
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-cyan-500/30 p-0.5 bg-dark-900 group-hover:border-cyan-400 transition-all">
                  <img
                    src={company.logoUrl}
                    alt={company?.name || 'Company Logo'}
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-600/30 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold tracking-wider shadow-neon-cyan">
                  {company?.companyCode || 'HR'}
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-base sm:text-lg font-bold tracking-tight text-white group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  {company?.name || 'HRMS Portal'}
                </span>
                <span className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                  HR Management System
                </span>
              </div>
            </NavLink>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-dark-900/90 border border-slate-800">
            {navLinks.map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500/20 to-purple-600/20 text-cyan-300 border border-cyan-500/40 shadow-neon-cyan'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Side: Status Indicator Dot & User Avatar Dropdown */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Live Status Indicator Dot with Tooltip */}
            <div
              className="group relative flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark-900 border border-slate-800 cursor-pointer transition-colors hover:border-slate-700"
              title={`Your Status: ${statusInfo.label}`}
            >
              <div className="relative flex items-center justify-center">
                <span className={`w-2.5 h-2.5 rounded-full ${statusInfo.bg} animate-pulse`} />
                <span className={`absolute w-3.5 h-3.5 rounded-full ${statusInfo.bg} opacity-40 animate-ping`} />
              </div>
              <span className="hidden lg:inline-block text-xs font-medium text-slate-300">
                {isCheckedIn ? 'Checked In' : currentStatus === 'on_leave' ? 'On Leave' : 'Checked Out'}
              </span>
            </div>

            {/* User Avatar Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-dark-900 border border-slate-800 hover:border-cyan-500/40 transition-all focus:outline-none"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 p-[1.5px] shadow-sm">
                  <div className="w-full h-full bg-dark-950 rounded-[7px] overflow-hidden flex items-center justify-center text-xs font-bold text-cyan-300">
                    {user?.profile?.profilePicture ? (
                      <img
                        src={user.profile.profilePicture}
                        alt={user?.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user?.name?.charAt(0).toUpperCase() || 'U'
                    )}
                  </div>
                </div>

                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-200 leading-tight flex items-center gap-1">
                    {user?.name || 'User'}
                    {user?.role === 'admin' && (
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" title="HR Admin" />
                    )}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono tracking-tight">
                    {user?.loginId || user?.email}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180 text-cyan-400' : ''
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-dark-900/95 backdrop-blur-2xl border border-slate-800 shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2.5 border-b border-slate-800">
                    <p className="text-xs text-slate-400">Signed in as</p>
                    <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                    <p className="text-[11px] font-mono text-cyan-400">{user?.loginId}</p>
                    <span className="mt-1 inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/30">
                      {user?.role === 'admin' ? 'Admin / HR Officer' : 'Employee'}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        navigate(`/profile/${user?._id}`);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-300 hover:text-cyan-300 hover:bg-slate-800/60 transition-colors text-left"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      My Profile
                    </button>
                  </div>

                  <div className="border-t border-slate-800 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-400 hover:bg-rose-950/40 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 text-rose-400" />
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu hamburger button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-dark-900 border border-slate-800 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-dark-950/95 backdrop-blur-2xl px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </NavLink>
            );
          })}
        </div>
      )}
    </header>
  );
};

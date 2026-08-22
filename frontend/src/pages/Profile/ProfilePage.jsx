import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employeeService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ResumeTab } from './ResumeTab';
import { PrivateInfoTab } from './PrivateInfoTab';
import { SalaryInfoTab } from './SalaryInfoTab';
import { SecurityTab } from './SecurityTab';
import {
  User,
  Building,
  Hash,
  Briefcase,
  Phone,
  Mail,
  Shield,
  FileText,
  DollarSign,
  Lock,
  ArrowLeft,
  Plane,
  Edit3,
  CheckCircle,
} from 'lucide-react';

export const ProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: authUser, isAdmin: isAuthAdmin } = useAuth();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('resume');

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employeeService.getById(id);
      if (res.data.success) {
        setEmployee(res.data.employee);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load employee profile');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-400">Loading employee profile...</p>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="glass-panel p-8 border border-rose-500/40">
          <h2 className="text-xl font-bold text-white mb-2">Profile Not Found</h2>
          <p className="text-xs text-rose-300 mb-6">{error || 'Unable to locate employee details.'}</p>
          <button
            onClick={() => navigate('/employees')}
            className="px-4 py-2 rounded-xl bg-cyan-500 text-dark-950 font-bold text-xs"
          >
            Back to Employees Directory
          </button>
        </div>
      </div>
    );
  }

  const isSelf = String(authUser?._id) === String(employee._id);
  const isAdminViewing = isAuthAdmin;

  // Determine available tabs based on role:
  // Admin sees: Resume | Private Info | Salary Info
  // Employee viewing own profile sees: Resume | Private Info | Security
  // If Admin is viewing their own profile: Resume | Private Info | Salary Info | Security
  const tabs = [];
  tabs.push({ id: 'resume', label: 'Resume', icon: FileText });
  tabs.push({ id: 'private', label: 'Private Info', icon: User });

  if (isAdminViewing) {
    tabs.push({ id: 'salary', label: 'Salary Info', icon: DollarSign });
  }

  if (isSelf) {
    tabs.push({ id: 'security', label: 'Security', icon: Lock });
  }

  const handleSaveProfile = async (updatePayload) => {
    const res = await employeeService.updateProfile(employee._id, updatePayload);
    if (res.data.success) {
      setEmployee(res.data.employee);
    }
  };

  const handleSaveSalary = async (salaryPayload) => {
    const res = await employeeService.updateSalary(employee._id, salaryPayload);
    if (res.data.success) {
      setEmployee((prev) => ({ ...prev, salaryInfo: res.data.salaryInfo }));
    }
  };

  const getStatusBadge = () => {
    switch (employee.currentStatus) {
      case 'present':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-semibold neon-glow-emerald">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Present in Office
          </span>
        );
      case 'on_leave':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 text-xs font-semibold neon-glow-cyan">
            <Plane className="w-3.5 h-3.5" />
            On Approved Leave
          </span>
        );
      case 'absent':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/50 text-amber-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Absent
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-28">
      {/* Back Button */}
      <button
        onClick={() => navigate('/employees')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-cyan-300 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Employees</span>
      </button>

      {/* Profile Header Card */}
      <div className="glass-panel p-6 sm:p-8 border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Avatar & Basic Identifiers */}
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-cyan-500/30 to-purple-600/40 border-2 border-cyan-500/40 p-0.5 shadow-neon-cyan shrink-0">
              {employee.profile?.profilePicture ? (
                <img
                  src={employee.profile.profilePicture}
                  alt={employee.name}
                  className="w-full h-full object-cover rounded-[14px]"
                />
              ) : (
                <div className="w-full h-full bg-dark-950 rounded-[14px] flex items-center justify-center text-3xl font-extrabold text-cyan-300">
                  {employee.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{employee.name}</h1>
                {getStatusBadge()}
              </div>

              <p className="text-sm font-semibold text-purple-300 mt-1 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-purple-400 shrink-0" />
                {employee.profile?.jobTitle || 'Team Member'}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-cyan-400" />
                  {employee.companyId?.name || 'Company'}
                </span>
                <span className="flex items-center gap-1 font-mono text-cyan-300 bg-dark-950 px-2 py-0.5 rounded border border-slate-800">
                  <Hash className="w-3 h-3 text-cyan-500" />
                  {employee.loginId}
                </span>
                <span className="text-slate-500">•</span>
                <span>Dept: {employee.profile?.department || 'Engineering'}</span>
                <span className="text-slate-500">•</span>
                <span>Manager: {employee.profile?.manager || 'HR Manager'}</span>
                {employee.phone && (
                  <>
                    <span className="text-slate-500">•</span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {employee.phone}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Role badge */}
          <div className="flex flex-col items-start md:items-end">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
              {employee.role === 'admin' ? 'HR Administrator' : 'Staff Member'}
            </span>
            <span className="text-[11px] text-slate-400 mt-2">
              Joined: {employee.privateInfo?.dateOfJoining || '2025'}
            </span>
          </div>
        </div>
      </div>

      {/* Profile Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-dark-900/90 border border-slate-800 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all duration-200 shrink-0 ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-purple-600/20 text-cyan-300 border border-cyan-500/40 shadow-neon-cyan'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Rendering */}
      <div>
        {activeTab === 'resume' && (
          <ResumeTab
            employee={employee}
            isEditable={isAdminViewing || isSelf}
            onSaveProfile={handleSaveProfile}
          />
        )}

        {activeTab === 'private' && (
          <PrivateInfoTab
            employee={employee}
            isEditable={isAdminViewing || isSelf}
            onSaveProfile={handleSaveProfile}
          />
        )}

        {activeTab === 'salary' && isAdminViewing && (
          <SalaryInfoTab employee={employee} onSaveSalary={handleSaveSalary} />
        )}

        {activeTab === 'security' && isSelf && <SecurityTab />}
      </div>
    </div>
  );
};

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Mail, Briefcase, ChevronRight, Hash } from 'lucide-react';

export const EmployeeCard = ({ employee }) => {
  const navigate = useNavigate();

  const getStatusBadge = () => {
    switch (employee.currentStatus) {
      case 'present':
        return (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold tracking-wide neon-glow-emerald"
            title="Present in Office"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]" />
            <span>Present</span>
          </div>
        );
      case 'on_leave':
        return (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-[11px] font-semibold tracking-wide neon-glow-cyan"
            title="On Approved Leave"
          >
            <Plane className="w-3.5 h-3.5 text-cyan-400 animate-bounce-short" />
            <span>On Leave</span>
          </div>
        );
      case 'absent':
      default:
        return (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-[11px] font-semibold tracking-wide"
            title="Absent from Office"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#f59e0b]" />
            <span>Absent</span>
          </div>
        );
    }
  };

  return (
    <div
      onClick={() => navigate(`/profile/${employee._id}`)}
      className="group relative cursor-pointer rounded-2xl bg-dark-900/80 backdrop-blur-md border border-slate-800/80 p-5 transition-all duration-300 hover:border-cyan-500/50 hover:bg-dark-850/90 hover:shadow-neon-cyan hover:-translate-y-1"
    >
      {/* Top Section: Status Badge & ID */}
      <div className="flex items-start justify-between gap-2 mb-4">
        <div className="flex items-center gap-1 text-[11px] font-mono text-cyan-400/90 bg-dark-950 px-2 py-0.5 rounded-md border border-slate-800">
          <Hash className="w-3 h-3 text-cyan-500" />
          <span>{employee.loginId}</span>
        </div>
        <div>{getStatusBadge()}</div>
      </div>

      {/* Center: Profile Picture & Basic Info */}
      <div className="flex items-center gap-4">
        <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-gradient-to-br from-cyan-500/20 to-purple-600/30 border border-cyan-500/30 p-0.5 group-hover:border-cyan-400 transition-colors shadow-sm shrink-0">
          {employee.profile?.profilePicture ? (
            <img
              src={employee.profile.profilePicture}
              alt={employee.name}
              className="w-full h-full object-cover rounded-[14px]"
            />
          ) : (
            <div className="w-full h-full bg-dark-950 rounded-[14px] flex items-center justify-center text-lg font-bold text-cyan-300">
              {employee.name?.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
            {employee.name}
          </h3>
          <p className="text-xs font-medium text-purple-300/90 truncate flex items-center gap-1 mt-0.5">
            <Briefcase className="w-3 h-3 shrink-0 text-purple-400" />
            {employee.profile?.jobTitle || 'Team Member'}
          </p>
          <p className="text-[11px] text-slate-400 truncate mt-0.5">
            {employee.profile?.department || 'General'}
          </p>
        </div>
      </div>

      {/* Bottom Info: Skills & Email */}
      <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1.5 truncate max-w-[80%]">
          <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="truncate">{employee.email}</span>
        </div>
        <div className="text-cyan-400 group-hover:translate-x-1 transition-transform">
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};

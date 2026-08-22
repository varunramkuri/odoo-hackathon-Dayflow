import React, { useState, useEffect } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { Clock, Play, Square, Sparkles, ChevronDown, ChevronUp, CheckCircle, ShieldAlert } from 'lucide-react';

export const CheckInWidget = () => {
  const { isCheckedIn, currentStatus, todayAttendance, elapsedSeconds, checkIn, checkOut, loading } = useAttendance();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [minimized, setMinimized] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Live Digital Clock Ticker
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatElapsed = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleAction = async () => {
    setErrorMsg('');
    try {
      if (isCheckedIn) {
        await checkOut();
      } else {
        await checkIn();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Action failed');
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  const formattedDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedTime = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return (
    <div className="fixed bottom-5 left-5 z-40 transition-all duration-300">
      <div className="bg-dark-900/90 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-2xl overflow-hidden max-w-[280px] sm:max-w-[320px] transition-all duration-300 hover:border-slate-700">
        {/* Header with Minimize Toggle */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dark-950/80 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isCheckedIn ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]' : 'bg-amber-400'
              }`}
            />
            <span className="text-xs font-semibold text-slate-300">Daily Attendance</span>
          </div>
          <button
            onClick={() => setMinimized(!minimized)}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            title={minimized ? 'Expand' : 'Minimize'}
          >
            {minimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Content Body */}
        {!minimized && (
          <div className="p-4 space-y-3.5">
            {/* Live Clock & Date */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xl sm:text-2xl font-mono font-bold tracking-tight text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-cyan-400" />
                  {formattedTime}
                </div>
                <div className="text-[11px] text-slate-400 font-medium tracking-wide">{formattedDate}</div>
              </div>

              {/* Status Badge */}
              <div className="text-right">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    isCheckedIn
                      ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 neon-glow-emerald'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {isCheckedIn ? 'Present' : 'Not Checked In'}
                </span>
              </div>
            </div>

            {/* Active Elapsed Work Time if Checked In */}
            {isCheckedIn && (
              <div className="px-3 py-2 rounded-xl bg-emerald-950/30 border border-emerald-500/20 flex items-center justify-between">
                <span className="text-xs text-emerald-300 font-medium flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  Active Work Duration:
                </span>
                <span className="text-sm font-mono font-bold text-emerald-400">{formatElapsed(elapsedSeconds)}</span>
              </div>
            )}

            {/* Error Message Toast if any */}
            {errorMsg && (
              <div className="px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-[11px] text-rose-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Check In / Check Out Button */}
            <button
              onClick={handleAction}
              disabled={loading}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 ${
                isCheckedIn
                  ? 'bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white shadow-neon-rose border border-rose-400/40'
                  : 'bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-dark-950 shadow-neon-cyan border border-cyan-400/50'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : isCheckedIn ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  Check Out
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Check In
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

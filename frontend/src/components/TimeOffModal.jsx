import React, { useState, useEffect } from 'react';
import { timeOffService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { X, Calendar, Upload, FileText, AlertCircle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export const TimeOffModal = ({ isOpen, onClose, onRequestSubmitted }) => {
  const { user } = useAuth();

  const todayStr = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    timeOffType: 'Paid Time Off',
    fromDate: todayStr,
    toDate: todayStr,
    reason: '',
  });

  const [allocationDays, setAllocationDays] = useState(1);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-calculate working days allocation
  useEffect(() => {
    if (formData.fromDate && formData.toDate) {
      const start = new Date(formData.fromDate);
      const end = new Date(formData.toDate);
      if (start <= end) {
        let count = 0;
        const current = new Date(start);
        while (current <= end) {
          const day = current.getDay();
          if (day !== 0 && day !== 6) {
            count++;
          }
          current.setDate(current.getDate() + 1);
        }
        setAllocationDays(Math.max(1, count));
      } else {
        setAllocationDays(0);
      }
    }
  }, [formData.fromDate, formData.toDate]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.timeOffType === 'Sick Leave' && !selectedFile) {
      setError('Medical certificate / attachment is mandatory when requesting Sick Leave.');
      return;
    }

    if (new Date(formData.fromDate) > new Date(formData.toDate)) {
      setError('Start date cannot be after end date.');
      return;
    }

    setLoading(true);

    try {
      const submissionData = new FormData();
      submissionData.append('timeOffType', formData.timeOffType);
      submissionData.append('fromDate', formData.fromDate);
      submissionData.append('toDate', formData.toDate);
      submissionData.append('reason', formData.reason);
      if (selectedFile) {
        submissionData.append('attachment', selectedFile);
      }

      const res = await timeOffService.apply(submissionData);
      if (res.data.success) {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#00f0ff', '#10b981'],
        });
        if (onRequestSubmitted) onRequestSubmitted();
        handleClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit time off request');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    setSelectedFile(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-dark-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-neon-cyan">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Time Off Type Request</h3>
              <p className="text-xs text-slate-400">Submit a leave request for manager approval</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Employee Name (Auto-filled) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Employee</label>
            <input
              type="text"
              readOnly
              value={`${user?.name || ''} (${user?.loginId || ''})`}
              className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-slate-400 cursor-not-allowed"
            />
          </div>

          {/* Time Off Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Time Off Type <span className="text-rose-400">*</span>
            </label>
            <select
              name="timeOffType"
              value={formData.timeOffType}
              onChange={handleChange}
              className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
            >
              <option value="Paid Time Off">Paid Time Off (24 Days / Year)</option>
              <option value="Sick Leave">Sick Leave (Medical Certificate Required)</option>
              <option value="Unpaid Leaves">Unpaid Leaves</option>
            </select>
          </div>

          {/* Validity Period: From & To */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">From Date</label>
              <input
                type="date"
                name="fromDate"
                required
                value={formData.fromDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">To Date</label>
              <input
                type="date"
                name="toDate"
                required
                value={formData.toDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          {/* Allocation (Auto-calculated Days) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Allocation</label>
            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-cyan-950/30 border border-cyan-500/30">
              <span className="text-xs text-cyan-300 font-medium">Calculated Leave Duration:</span>
              <span className="text-sm font-mono font-bold text-cyan-400">
                {String(allocationDays).padStart(2, '0')}.00 Days
              </span>
            </div>
          </div>

          {/* Attachment (File Upload) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
              <span>
                Attachment{' '}
                {formData.timeOffType === 'Sick Leave' && (
                  <span className="text-rose-400 font-bold">(Mandatory for Sick Leave)</span>
                )}
              </span>
              <span className="text-[11px] text-slate-400">PDF, JPG, PNG</span>
            </label>
            <div className="relative">
              <input
                type="file"
                id="file-upload"
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                className="hidden"
              />
              <label
                htmlFor="file-upload"
                className="flex items-center justify-center gap-2 w-full p-3 rounded-xl border border-dashed border-slate-700 hover:border-cyan-500 bg-dark-950 cursor-pointer transition-colors text-xs text-slate-400 hover:text-cyan-300"
              >
                <Upload className="w-4 h-4 text-cyan-400" />
                <span>{selectedFile ? selectedFile.name : 'Choose file or drag & drop...'}</span>
              </label>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Reason / Remarks</label>
            <textarea
              name="reason"
              rows="2"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Brief reason for time off request..."
              className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2 rounded-xl border border-slate-800 text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Discard
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-sm text-dark-950 hover:opacity-90 transition-opacity shadow-neon-cyan disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Submit Request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

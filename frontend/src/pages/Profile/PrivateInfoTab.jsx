import React, { useState } from 'react';
import {
  MapPin,
  Mail,
  Phone,
  User,
  Calendar,
  CreditCard,
  FileText,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export const PrivateInfoTab = ({ employee, isEditable, onSaveProfile }) => {
  const privateData = employee.privateInfo || {};

  const [formData, setFormData] = useState({
    address: privateData.address || '',
    personalEmail: privateData.personalEmail || '',
    personalMobile: privateData.personalMobile || '',
    gender: privateData.gender || 'Male',
    maritalStatus: privateData.maritalStatus || 'Single',
    dob: privateData.dob || '',
    panNo: privateData.panNo || '',
    aadharNo: privateData.aadharNo || '',
    dateOfJoining: privateData.dateOfJoining || '',
    bankDetails: {
      accountNumber: privateData.bankDetails?.accountNumber || '',
      bankName: privateData.bankDetails?.bankName || '',
      ifscCode: privateData.bankDetails?.ifscCode || '',
    },
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBankChange = (e) => {
    setFormData({
      ...formData,
      bankDetails: {
        ...formData.bankDetails,
        [e.target.name]: e.target.value,
      },
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    try {
      await onSaveProfile({ privateInfo: formData });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Personal Contact & Demographics */}
      <div className="glass-panel p-6 border border-slate-800">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-cyan-400" />
          Personal Contact & Demographics
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Personal Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Personal Email</label>
            {isEditable ? (
              <input
                type="email"
                name="personalEmail"
                value={formData.personalEmail}
                onChange={handleChange}
                placeholder="personal@gmail.com"
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            ) : (
              <p className="text-sm font-medium text-slate-200">{formData.personalEmail || '—'}</p>
            )}
          </div>

          {/* Personal Mobile */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Personal Mobile</label>
            {isEditable ? (
              <input
                type="text"
                name="personalMobile"
                value={formData.personalMobile}
                onChange={handleChange}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            ) : (
              <p className="text-sm font-medium text-slate-200">{formData.personalMobile || '—'}</p>
            )}
          </div>

          {/* Gender */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Gender</label>
            {isEditable ? (
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            ) : (
              <p className="text-sm font-medium text-slate-200">{formData.gender || '—'}</p>
            )}
          </div>

          {/* Marital Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Marital Status</label>
            {isEditable ? (
              <select
                name="maritalStatus"
                value={formData.maritalStatus}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
              </select>
            ) : (
              <p className="text-sm font-medium text-slate-200">{formData.maritalStatus || '—'}</p>
            )}
          </div>

          {/* Date of Birth */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Date of Birth</label>
            {isEditable ? (
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            ) : (
              <p className="text-sm font-medium text-slate-200">{formData.dob || '—'}</p>
            )}
          </div>

          {/* Date of Joining */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Date of Joining</label>
            {isEditable ? (
              <input
                type="date"
                name="dateOfJoining"
                value={formData.dateOfJoining}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            ) : (
              <p className="text-sm font-medium text-slate-200">{formData.dateOfJoining || '—'}</p>
            )}
          </div>

          {/* Residential Address */}
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-400 mb-1">Residential Address</label>
            {isEditable ? (
              <textarea
                rows="2"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Complete street address, city, state, postal code..."
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            ) : (
              <p className="text-sm font-medium text-slate-200">{formData.address || '—'}</p>
            )}
          </div>
        </div>
      </div>

      {/* Statutory Government Identifiers */}
      <div className="glass-panel p-6 border border-slate-800">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4 text-purple-400" />
          Government Identifiers & Taxes
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* PAN No */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Permanent Account Number (PAN)</label>
            {isEditable ? (
              <input
                type="text"
                name="panNo"
                value={formData.panNo}
                onChange={handleChange}
                placeholder="ABCDE1234F"
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white uppercase focus:outline-none focus:border-cyan-500 font-mono"
              />
            ) : (
              <p className="text-sm font-mono font-bold text-cyan-300">{formData.panNo || '—'}</p>
            )}
          </div>

          {/* Aadhaar No */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Aadhaar Card Number</label>
            {isEditable ? (
              <input
                type="text"
                name="aadharNo"
                value={formData.aadharNo}
                onChange={handleChange}
                placeholder="1234 5678 9012"
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            ) : (
              <p className="text-sm font-mono font-bold text-purple-300">{formData.aadharNo || '—'}</p>
            )}
          </div>
        </div>
      </div>

      {/* Bank Account Details */}
      <div className="glass-panel p-6 border border-slate-800">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-emerald-400" />
          Bank Account Details for Payroll
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Bank Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Bank Name</label>
            {isEditable ? (
              <input
                type="text"
                name="bankName"
                value={formData.bankDetails.bankName}
                onChange={handleBankChange}
                placeholder="e.g. HDFC Bank"
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            ) : (
              <p className="text-sm font-medium text-slate-200">{formData.bankDetails.bankName || '—'}</p>
            )}
          </div>

          {/* Account Number */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Account Number</label>
            {isEditable ? (
              <input
                type="text"
                name="accountNumber"
                value={formData.bankDetails.accountNumber}
                onChange={handleBankChange}
                placeholder="987654321098"
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            ) : (
              <p className="text-sm font-mono font-medium text-slate-200">
                {formData.bankDetails.accountNumber || '—'}
              </p>
            )}
          </div>

          {/* IFSC Code */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">IFSC Code</label>
            {isEditable ? (
              <input
                type="text"
                name="ifscCode"
                value={formData.bankDetails.ifscCode}
                onChange={handleBankChange}
                placeholder="HDFC0001234"
                className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white uppercase focus:outline-none focus:border-cyan-500 font-mono"
              />
            ) : (
              <p className="text-sm font-mono font-medium text-slate-200">
                {formData.bankDetails.ifscCode || '—'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Save Button */}
      {isEditable && (
        <div className="flex items-center justify-end gap-3 pt-2">
          {savedSuccess && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Private information saved!
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-sm text-dark-950 hover:opacity-90 transition-opacity shadow-neon-cyan disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Private Info'}
          </button>
        </div>
      )}
    </form>
  );
};

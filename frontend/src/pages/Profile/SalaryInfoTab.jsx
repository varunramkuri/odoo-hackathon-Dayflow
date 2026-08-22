import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Calculator,
  Percent,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Building,
  Sparkles,
  Layers,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const SalaryInfoTab = ({ employee, onSaveSalary }) => {
  const initialSalary = employee.salaryInfo || {};

  const [wageType, setWageType] = useState(initialSalary.wageType || 'monthly');
  const [salaryType, setSalaryType] = useState(initialSalary.salaryType || 'fixed');
  const [monthWage, setMonthWage] = useState(initialSalary.monthWage || 50000);
  const [workingDaysPerWeek, setWorkingDaysPerWeek] = useState(initialSalary.workingDaysPerWeek || 5);
  const [basicTime, setBasicTime] = useState(initialSalary.basicTime || '40 Hours / Week');

  // Components state
  const rawComp = initialSalary.components || {};
  const [components, setComponents] = useState({
    basicSalary: {
      type: rawComp.basicSalary?.computationType || 'percentage',
      value: rawComp.basicSalary?.value !== undefined ? rawComp.basicSalary.value : 50,
    },
    hra: {
      type: rawComp.hra?.computationType || 'percentage',
      value: rawComp.hra?.value !== undefined ? rawComp.hra.value : 50,
    },
    standardAllowance: {
      type: rawComp.standardAllowance?.computationType || 'fixed',
      value: rawComp.standardAllowance?.value !== undefined ? rawComp.standardAllowance.value : 4166,
    },
    performanceBonus: {
      type: rawComp.performanceBonus?.computationType || 'fixed',
      value: rawComp.performanceBonus?.value !== undefined ? rawComp.performanceBonus.value : 3334,
    },
    leaveTravelAllowance: {
      type: rawComp.leaveTravelAllowance?.computationType || 'fixed',
      value: rawComp.leaveTravelAllowance?.value !== undefined ? rawComp.leaveTravelAllowance.value : 2500,
    },
    fixedAllowance: {
      type: rawComp.fixedAllowance?.computationType || 'fixed',
      value: rawComp.fixedAllowance?.value !== undefined ? rawComp.fixedAllowance.value : 2500,
    },
  });

  // Rates
  const [employeePfRate, setEmployeePfRate] = useState(
    initialSalary.pfContribution?.employeeRate !== undefined ? initialSalary.pfContribution.employeeRate : 12
  );
  const [employerPfRate, setEmployerPfRate] = useState(
    initialSalary.pfContribution?.employerRate !== undefined ? initialSalary.pfContribution.employerRate : 12
  );
  const [professionalTax, setProfessionalTax] = useState(
    initialSalary.taxDeductions?.professionalTax !== undefined ? initialSalary.taxDeductions.professionalTax : 200
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Live dynamic calculation
  const wage = Number(monthWage) || 0;
  const yearlyWage = wage * 12;

  // 1. Basic
  let calculatedBasic = 0;
  if (components.basicSalary.type === 'percentage') {
    calculatedBasic = Math.round((wage * (Number(components.basicSalary.value) || 0)) / 100);
  } else {
    calculatedBasic = Math.round(Number(components.basicSalary.value) || 0);
  }

  // 2. HRA (percentage of Basic or Fixed)
  let calculatedHra = 0;
  if (components.hra.type === 'percentage') {
    calculatedHra = Math.round((calculatedBasic * (Number(components.hra.value) || 0)) / 100);
  } else {
    calculatedHra = Math.round(Number(components.hra.value) || 0);
  }

  // 3. Standard Allowance
  let calculatedStd = 0;
  if (components.standardAllowance.type === 'percentage') {
    calculatedStd = Math.round((wage * (Number(components.standardAllowance.value) || 0)) / 100);
  } else {
    calculatedStd = Math.round(Number(components.standardAllowance.value) || 0);
  }

  // 4. Performance Bonus
  let calculatedBonus = 0;
  if (components.performanceBonus.type === 'percentage') {
    calculatedBonus = Math.round((wage * (Number(components.performanceBonus.value) || 0)) / 100);
  } else {
    calculatedBonus = Math.round(Number(components.performanceBonus.value) || 0);
  }

  // 5. Leave Travel Allowance
  let calculatedLta = 0;
  if (components.leaveTravelAllowance.type === 'percentage') {
    calculatedLta = Math.round((wage * (Number(components.leaveTravelAllowance.value) || 0)) / 100);
  } else {
    calculatedLta = Math.round(Number(components.leaveTravelAllowance.value) || 0);
  }

  // 6. Fixed Allowance
  let calculatedFixed = 0;
  if (components.fixedAllowance.type === 'percentage') {
    calculatedFixed = Math.round((wage * (Number(components.fixedAllowance.value) || 0)) / 100);
  } else {
    calculatedFixed = Math.round(Number(components.fixedAllowance.value) || 0);
  }

  const sumOfComponents =
    calculatedBasic + calculatedHra + calculatedStd + calculatedBonus + calculatedLta + calculatedFixed;

  const isExceeding = sumOfComponents > wage;

  // Deductions
  const employeePfAmount = Math.round((calculatedBasic * (Number(employeePfRate) || 0)) / 100);
  const employerPfAmount = Math.round((calculatedBasic * (Number(employerPfRate) || 0)) / 100);
  const profTaxAmount = Number(professionalTax) || 0;

  const netSalary = Math.max(0, sumOfComponents - employeePfAmount - profTaxAmount);

  const handleComponentChange = (key, field, val) => {
    setComponents((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: val,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (isExceeding) {
      setError(
        `Component sum (₹${sumOfComponents.toLocaleString()}) exceeds total monthly wage (₹${wage.toLocaleString()}). Please adjust component values.`
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        wageType,
        salaryType,
        monthWage: wage,
        yearlyWage,
        workingDaysPerWeek: Number(workingDaysPerWeek),
        basicTime,
        components: {
          basicSalary: { computationType: components.basicSalary.type, value: Number(components.basicSalary.value) },
          hra: { computationType: components.hra.type, value: Number(components.hra.value) },
          standardAllowance: {
            computationType: components.standardAllowance.type,
            value: Number(components.standardAllowance.value),
          },
          performanceBonus: {
            computationType: components.performanceBonus.type,
            value: Number(components.performanceBonus.value),
          },
          leaveTravelAllowance: {
            computationType: components.leaveTravelAllowance.type,
            value: Number(components.leaveTravelAllowance.value),
          },
          fixedAllowance: {
            computationType: components.fixedAllowance.type,
            value: Number(components.fixedAllowance.value),
          },
        },
        pfContribution: {
          employeeRate: Number(employeePfRate),
          employerRate: Number(employerPfRate),
        },
        taxDeductions: {
          professionalTax: Number(professionalTax),
        },
      };

      await onSaveSalary(payload);
      setSavedSuccess(true);
      confetti({
        particleCount: 70,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#00f0ff', '#10b981'],
      });
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save salary configuration');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Admin Notice Banner */}
      <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-500/40 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-bold text-white">Administrator Restricted Zone</h4>
          <p className="text-xs text-purple-300/90 mt-0.5">
            Salary parameters and breakdown calculations are strictly confidential and visible only to HR Admins.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-500/50 text-xs text-rose-200 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Wage Overview & Work Schedule Card */}
      <div className="glass-panel p-6 border border-slate-800">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          Wage Overview & Work Structure
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Month Wage */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Monthly Total Wage (₹) <span className="text-rose-400">*</span>
            </label>
            <input
              type="number"
              required
              value={monthWage}
              onChange={(e) => setMonthWage(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm font-mono font-bold text-emerald-300 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Yearly Wage (Auto-calculated) */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Yearly Wage (Auto)</label>
            <input
              type="text"
              readOnly
              value={`₹ ${yearlyWage.toLocaleString()}`}
              className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm font-mono font-bold text-slate-400 cursor-not-allowed"
            />
          </div>

          {/* Wage Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Wage Type</label>
            <select
              value={wageType}
              onChange={(e) => setWageType(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="monthly">Monthly Fixed</option>
              <option value="hourly">Hourly Contract</option>
              <option value="daily">Daily Wage</option>
            </select>
          </div>

          {/* Salary Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Salary Type</label>
            <select
              value={salaryType}
              onChange={(e) => setSalaryType(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="fixed">Fixed Permanent</option>
              <option value="contract">Consultant / Contractor</option>
            </select>
          </div>

          {/* Working Days per Week */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Working Days / Week</label>
            <input
              type="number"
              min="1"
              max="7"
              value={workingDaysPerWeek}
              onChange={(e) => setWorkingDaysPerWeek(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Basic Time */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Basic Time Allocation</label>
            <input
              type="text"
              value={basicTime}
              onChange={(e) => setBasicTime(e.target.value)}
              placeholder="e.g. 40 Hours / Week"
              className="w-full px-3.5 py-2 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Dynamic Salary Components Section */}
      <div className="glass-panel p-6 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-cyan-400" />
              Salary Components Breakdown
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Configured dynamically — recalculated in real time from wage changes
            </p>
          </div>

          {/* Sum Validation Indicator */}
          <div
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 ${
              isExceeding
                ? 'bg-rose-950/80 border-rose-500/60 text-rose-300 neon-glow-rose'
                : 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300 neon-glow-emerald'
            }`}
          >
            <span>Total Components: ₹{sumOfComponents.toLocaleString()} / ₹{wage.toLocaleString()}</span>
          </div>
        </div>

        {/* Table of Components */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="pb-3">Component Name</th>
                <th className="pb-3">Computation Type</th>
                <th className="pb-3">Config Value</th>
                <th className="pb-3 text-right">Computed Amount (₹/mo)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {/* Basic Salary */}
              <tr>
                <td className="py-3 text-white font-bold">Basic Salary</td>
                <td className="py-3">
                  <select
                    value={components.basicSalary.type}
                    onChange={(e) => handleComponentChange('basicSalary', 'type', e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white"
                  >
                    <option value="percentage">% of Monthly Wage</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </td>
                <td className="py-3">
                  <input
                    type="number"
                    value={components.basicSalary.value}
                    onChange={(e) => handleComponentChange('basicSalary', 'value', e.target.value)}
                    className="w-24 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white font-mono"
                  />
                  <span className="ml-1.5 text-slate-500">
                    {components.basicSalary.type === 'percentage' ? '%' : '₹'}
                  </span>
                </td>
                <td className="py-3 text-right font-mono font-bold text-cyan-300">
                  ₹ {calculatedBasic.toLocaleString()}
                </td>
              </tr>

              {/* HRA */}
              <tr>
                <td className="py-3 text-white font-bold">House Rent Allowance (HRA)</td>
                <td className="py-3">
                  <select
                    value={components.hra.type}
                    onChange={(e) => handleComponentChange('hra', 'type', e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white"
                  >
                    <option value="percentage">% of Basic Salary</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </td>
                <td className="py-3">
                  <input
                    type="number"
                    value={components.hra.value}
                    onChange={(e) => handleComponentChange('hra', 'value', e.target.value)}
                    className="w-24 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white font-mono"
                  />
                  <span className="ml-1.5 text-slate-500">
                    {components.hra.type === 'percentage' ? '%' : '₹'}
                  </span>
                </td>
                <td className="py-3 text-right font-mono font-bold text-cyan-300">
                  ₹ {calculatedHra.toLocaleString()}
                </td>
              </tr>

              {/* Standard Allowance */}
              <tr>
                <td className="py-3 text-white">Standard Allowance</td>
                <td className="py-3">
                  <select
                    value={components.standardAllowance.type}
                    onChange={(e) => handleComponentChange('standardAllowance', 'type', e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white"
                  >
                    <option value="fixed">Fixed Amount (₹)</option>
                    <option value="percentage">% of Monthly Wage</option>
                  </select>
                </td>
                <td className="py-3">
                  <input
                    type="number"
                    value={components.standardAllowance.value}
                    onChange={(e) => handleComponentChange('standardAllowance', 'value', e.target.value)}
                    className="w-24 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white font-mono"
                  />
                  <span className="ml-1.5 text-slate-500">
                    {components.standardAllowance.type === 'percentage' ? '%' : '₹'}
                  </span>
                </td>
                <td className="py-3 text-right font-mono text-slate-200">
                  ₹ {calculatedStd.toLocaleString()}
                </td>
              </tr>

              {/* Performance Bonus */}
              <tr>
                <td className="py-3 text-white">Performance Bonus</td>
                <td className="py-3">
                  <select
                    value={components.performanceBonus.type}
                    onChange={(e) => handleComponentChange('performanceBonus', 'type', e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white"
                  >
                    <option value="fixed">Fixed Amount (₹)</option>
                    <option value="percentage">% of Monthly Wage</option>
                  </select>
                </td>
                <td className="py-3">
                  <input
                    type="number"
                    value={components.performanceBonus.value}
                    onChange={(e) => handleComponentChange('performanceBonus', 'value', e.target.value)}
                    className="w-24 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white font-mono"
                  />
                  <span className="ml-1.5 text-slate-500">
                    {components.performanceBonus.type === 'percentage' ? '%' : '₹'}
                  </span>
                </td>
                <td className="py-3 text-right font-mono text-slate-200">
                  ₹ {calculatedBonus.toLocaleString()}
                </td>
              </tr>

              {/* Leave Travel Allowance */}
              <tr>
                <td className="py-3 text-white">Leave Travel Allowance (LTA)</td>
                <td className="py-3">
                  <select
                    value={components.leaveTravelAllowance.type}
                    onChange={(e) => handleComponentChange('leaveTravelAllowance', 'type', e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white"
                  >
                    <option value="fixed">Fixed Amount (₹)</option>
                    <option value="percentage">% of Monthly Wage</option>
                  </select>
                </td>
                <td className="py-3">
                  <input
                    type="number"
                    value={components.leaveTravelAllowance.value}
                    onChange={(e) => handleComponentChange('leaveTravelAllowance', 'value', e.target.value)}
                    className="w-24 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white font-mono"
                  />
                  <span className="ml-1.5 text-slate-500">
                    {components.leaveTravelAllowance.type === 'percentage' ? '%' : '₹'}
                  </span>
                </td>
                <td className="py-3 text-right font-mono text-slate-200">
                  ₹ {calculatedLta.toLocaleString()}
                </td>
              </tr>

              {/* Fixed Allowance */}
              <tr>
                <td className="py-3 text-white">Fixed Allowance</td>
                <td className="py-3">
                  <select
                    value={components.fixedAllowance.type}
                    onChange={(e) => handleComponentChange('fixedAllowance', 'type', e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white"
                  >
                    <option value="fixed">Fixed Amount (₹)</option>
                    <option value="percentage">% of Monthly Wage</option>
                  </select>
                </td>
                <td className="py-3">
                  <input
                    type="number"
                    value={components.fixedAllowance.value}
                    onChange={(e) => handleComponentChange('fixedAllowance', 'value', e.target.value)}
                    className="w-24 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white font-mono"
                  />
                  <span className="ml-1.5 text-slate-500">
                    {components.fixedAllowance.type === 'percentage' ? '%' : '₹'}
                  </span>
                </td>
                <td className="py-3 text-right font-mono text-slate-200">
                  ₹ {calculatedFixed.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Statutory Deductions & PF Configuration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Provident Fund (PF) */}
        <div className="glass-panel p-6 border border-slate-800">
          <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <Building className="w-4 h-4 text-purple-400" />
            Provident Fund (PF) Contribution
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <label className="text-slate-300 font-semibold">Employee Contribution (% of Basic)</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={employeePfRate}
                  onChange={(e) => setEmployeePfRate(e.target.value)}
                  className="w-16 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white text-right font-mono"
                />
                <span className="text-slate-500">%</span>
              </div>
            </div>
            <div className="text-right font-mono text-purple-300">
              ₹ {employeePfAmount.toLocaleString()} / month
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <label className="text-slate-300 font-semibold">Employer Contribution (% of Basic)</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={employerPfRate}
                  onChange={(e) => setEmployerPfRate(e.target.value)}
                  className="w-16 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white text-right font-mono"
                />
                <span className="text-slate-500">%</span>
              </div>
            </div>
            <div className="text-right font-mono text-purple-300">
              ₹ {employerPfAmount.toLocaleString()} / month
            </div>
          </div>
        </div>

        {/* Tax Deductions & Net Salary Computation */}
        <div className="glass-panel p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <Percent className="w-4 h-4 text-rose-400" />
              Tax Deductions
            </h3>

            <div className="flex items-center justify-between text-xs mb-2">
              <label className="text-slate-300 font-semibold">Professional Tax (PT)</label>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">₹</span>
                <input
                  type="number"
                  value={professionalTax}
                  onChange={(e) => setProfessionalTax(e.target.value)}
                  className="w-20 px-2.5 py-1 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white text-right font-mono"
                />
              </div>
            </div>
          </div>

          {/* Final Net Salary Highlight Box */}
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-emerald-950/80 to-cyan-950/80 border border-emerald-500/50 shadow-neon-emerald">
            <span className="text-[11px] text-emerald-300 uppercase font-bold tracking-wider block">
              Computed Net Take-Home Salary
            </span>
            <div className="text-2xl font-mono font-extrabold text-emerald-400 mt-1">
              ₹ {netSalary.toLocaleString()} <span className="text-xs text-emerald-200 font-normal">/ month</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-1">
              Gross Earnings (₹{sumOfComponents.toLocaleString()}) - PF (₹{employeePfAmount.toLocaleString()}) - PT (₹{profTaxAmount.toLocaleString()})
            </span>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {savedSuccess && (
          <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Salary structure updated and recalculated!
          </span>
        )}
        <button
          type="submit"
          disabled={saving || isExceeding}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-sm text-dark-950 hover:opacity-90 transition-opacity shadow-neon-cyan disabled:opacity-50"
        >
          {saving ? 'Calculating & Saving...' : 'Save & Recalculate Salary'}
        </button>
      </div>
    </form>
  );
};

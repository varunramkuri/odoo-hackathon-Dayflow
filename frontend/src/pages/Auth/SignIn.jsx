import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogIn, Lock, User, Sparkles, Building2, ShieldCheck, UserCheck } from 'lucide-react';

export const SignIn = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(loginIdentifier, password);
      navigate('/employees');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid Login ID or Password');
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo fill buttons for smooth testing
  const setDemoCredentials = (id, pass) => {
    setLoginIdentifier(id);
    setPassword(pass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-dark-950 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 p-0.5 shadow-neon-cyan mb-4">
            <div className="w-full h-full bg-dark-950 rounded-[14px] flex items-center justify-center">
              <Building2 className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">HRMS Portal</h1>
          <p className="text-sm text-slate-400 mt-1.5">Sign in to your organization workspace</p>
        </div>

        {/* Sign In Card */}
        <div className="glass-panel p-6 sm:p-8 shadow-2xl border border-slate-800/90 relative">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Login ID / Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Login ID or Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="e.g. AGAH20250001 or admin@apex.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-cyan-400 to-purple-600 font-bold text-sm text-dark-950 hover:opacity-90 transition-opacity shadow-neon-cyan flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Fill Buttons */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2 text-center">
              Quick Test Accounts (Click to Fill)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDemoCredentials('admin@apex.com', 'Admin@123')}
                className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-dark-950 border border-cyan-500/30 text-xs font-semibold text-cyan-300 hover:bg-cyan-950/40 hover:border-cyan-400 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>HR Admin</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoCredentials('elena.rostova@apex.com', 'Pass#8392')}
                className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-dark-950 border border-purple-500/30 text-xs font-semibold text-purple-300 hover:bg-purple-950/40 hover:border-purple-400 transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>Employee</span>
              </button>
            </div>
          </div>

          {/* Sign Up Link */}
          <div className="mt-6 text-center text-xs text-slate-400">
            <span>Don't have an account? </span>
            <Link to="/signup" className="text-cyan-400 font-semibold hover:underline">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

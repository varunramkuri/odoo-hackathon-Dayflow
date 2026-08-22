import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AttendanceProvider } from './context/AttendanceContext';
import { Navbar } from './components/Navbar';
import { CheckInWidget } from './components/CheckInWidget';

import { SignIn } from './pages/Auth/SignIn';
import { SignUp } from './pages/Auth/SignUp';
import { EmployeesPage } from './pages/Employees/EmployeesPage';
import { ProfilePage } from './pages/Profile/ProfilePage';
import { AttendancePage } from './pages/Attendance/AttendancePage';
import { TimeOffPage } from './pages/TimeOff/TimeOffPage';

// Protected Route Wrapper
const ProtectedLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-400 font-medium">Authenticating session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col relative selection:bg-cyan-500 selection:text-black">
      {/* Top Global Navigation Bar */}
      <Navbar />

      {/* Main Page Area */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Navigate to="/employees" replace />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/timeoff" element={<TimeOffPage />} />
          <Route path="*" element={<Navigate to="/employees" replace />} />
        </Routes>
      </main>

      {/* Persistent Bottom-Left Attendance Clock & Check-In Widget */}
      <CheckInWidget />
    </div>
  );
};

// Public Route Guard (redirects to /employees if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/employees" replace /> : children;
};

export const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AttendanceProvider>
          <Routes>
            <Route
              path="/signin"
              element={
                <PublicRoute>
                  <SignIn />
                </PublicRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicRoute>
                  <SignUp />
                </PublicRoute>
              }
            />
            <Route path="/*" element={<ProtectedLayout />} />
          </Routes>
        </AttendanceProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;

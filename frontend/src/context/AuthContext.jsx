import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hrms_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [company, setCompany] = useState(() => {
    const saved = localStorage.getItem('hrms_company');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('hrms_token'));
  const [loading, setLoading] = useState(true);

  // Load user profile on init if token exists
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await authService.getMe();
          if (res.data.success) {
            setUser(res.data.user);
            setCompany(res.data.company);
            localStorage.setItem('hrms_user', JSON.stringify(res.data.user));
            if (res.data.company) {
              localStorage.setItem('hrms_company', JSON.stringify(res.data.company));
            }
          }
        } catch (error) {
          console.error('Session restore failed:', error);
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  const login = async (loginIdentifier, password) => {
    const res = await authService.login({ loginIdentifier, password });
    if (res.data.success) {
      const { token: newToken, user: newUser, company: newCompany } = res.data;
      setToken(newToken);
      setUser(newUser);
      setCompany(newCompany);
      localStorage.setItem('hrms_token', newToken);
      localStorage.setItem('hrms_user', JSON.stringify(newUser));
      if (newCompany) {
        localStorage.setItem('hrms_company', JSON.stringify(newCompany));
      }
      return res.data;
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const signup = async (formData) => {
    const res = await authService.signup(formData);
    if (res.data.success) {
      const { token: newToken, user: newUser, company: newCompany } = res.data;
      setToken(newToken);
      setUser(newUser);
      setCompany(newCompany);
      localStorage.setItem('hrms_token', newToken);
      localStorage.setItem('hrms_user', JSON.stringify(newUser));
      if (newCompany) {
        localStorage.setItem('hrms_company', JSON.stringify(newCompany));
      }
      return res.data;
    }
    throw new Error(res.data.message || 'Signup failed');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setCompany(null);
    localStorage.removeItem('hrms_token');
    localStorage.removeItem('hrms_user');
    localStorage.removeItem('hrms_company');
  };

  const updateUser = (updated) => {
    setUser((prev) => {
      const merged = { ...prev, ...updated };
      localStorage.setItem('hrms_user', JSON.stringify(merged));
      return merged;
    });
  };

  const refreshUser = async () => {
    try {
      const res = await authService.getMe();
      if (res.data.success) {
        setUser(res.data.user);
        setCompany(res.data.company);
        localStorage.setItem('hrms_user', JSON.stringify(res.data.user));
      }
    } catch (e) {
      console.error('Refresh user error:', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        company,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        isAdmin: user?.role === 'admin',
        login,
        signup,
        logout,
        updateUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

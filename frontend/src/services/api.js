import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hrms_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token expiry / 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized and not on login page, clear token
      if (!window.location.pathname.includes('/signin') && !window.location.pathname.includes('/signup')) {
        localStorage.removeItem('hrms_token');
        localStorage.removeItem('hrms_user');
        localStorage.removeItem('hrms_company');
        window.location.href = '/signin';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  login: (data) => api.post('/auth/login', data),
  signup: (formData) =>
    api.post('/auth/signup', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  changePassword: (data) => api.post('/auth/change-password', data),
  getMe: () => api.get('/auth/me'),
};

// Employee Services
export const employeeService = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  updateProfile: (id, formData) =>
    api.put(`/employees/${id}/profile`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateSalary: (id, data) => api.put(`/employees/${id}/salary`, data),
};

// Attendance Services
export const attendanceService = {
  checkIn: () => api.post('/attendance/checkin'),
  checkOut: () => api.post('/attendance/checkout'),
  getTodayStatus: () => api.get('/attendance/today-status'),
  getDayAttendance: (params) => api.get('/attendance/day', { params }),
  getMyMonthlyAttendance: (params) => api.get('/attendance/my-monthly', { params }),
};

// Time Off Services
export const timeOffService = {
  apply: (formData) =>
    api.post('/timeoff/apply', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMyRequests: () => api.get('/timeoff/my-requests'),
  getAllRequests: (params) => api.get('/timeoff/all', { params }),
  handleAction: (id, data) => api.put(`/timeoff/${id}/action`, data),
};

export default api;

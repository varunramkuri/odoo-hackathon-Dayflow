# Dayflow HRMS — Auth & Dashboard Module ⚡

This branch (`feature/auth-dashboard`) implements the **Authentication Flow**, **Global Dashboard Shell**, **Glassmorphic Navigation Bar**, **Live Status Indicators**, **Persistent Check-In/Check-Out Widget**, and **Daily Attendance Log Engine** for the Dayflow HRMS.

---

## 🌟 Key Features in this Branch

### 1. 🔐 Authentication System
- **Company Sign-Up (`pages/Auth/SignUp.jsx`)**:
  - Organization registration with logo upload, company code generation, and HR Admin root account provisioning.
- **Unified Sign-In (`pages/Auth/SignIn.jsx`)**:
  - Multi-mode sign-in supporting both corporate auto-generated Login ID (`AGAH20250001`) and standard Work Email (`admin@apex.com`).
- **Auth Context & Session Management (`context/AuthContext.jsx`)**:
  - Persistent JWT session storage in `localStorage`.
  - Global `useAuth()` hook providing user credentials, role-based checks (`isAdmin`), and live status.

### 2. 🧭 Global Dashboard Navigation (`components/Navbar.jsx`)
- Sleek dark glassmorphic top navigation bar with quick tabs:
  - **Employees**
  - **Attendance**
  - **Time Off**
- Real-time work status indicator dot with color badges:
  - 🟢 **Present in Office**
  - ✈️ **On Approved Leave**
  - 🟡 **Absent**
- User profile quick-menu with direct link to profile and 1-click Log Out.

### 3. ⏱️ Persistent Check-In / Check-Out Widget (`components/CheckInWidget.jsx`)
- Floats persistently at the bottom-left corner across all dashboard views.
- **Live Digital Clock**: Real-time ticker displaying current time (HH:MM:SS AM/PM) and date.
- **Dynamic Check-In / Check-Out Toggle**:
  - Instantly toggles status between Absent / Present with glowing neon indicators.
  - Live active duration ticker calculating work hours in real-time.
- Connected to `AttendanceContext.jsx` for global cross-component reactivity.

### 4. 📊 Attendance Tracking & Daily Logs (`pages/Attendance/AttendancePage.jsx`)
- **Admin View**:
  - Interactive Date Navigator (Prev / Next / Today / Custom Date Picker).
  - Comprehensive all-employee attendance grid displaying Check In, Check Out, Total Hours, Overtime, and Status.
- **Employee View**:
  - Monthly work summary metrics: Days Present, Leaves Count, Total Working Days, and Total Payable Days (basis for monthly payroll).
  - Day-wise punch history with timestamps and break durations.

### 5. 🌐 Backend Server & Attendance Engine
- `backend/server.js`: Central Express server with CORS, JSON parsing, error handling, and API routing.
- `backend/controllers/attendanceController.js`:
  - `POST /api/attendance/check-in`: Record punch-in timestamp & update live status to 'present'.
  - `POST /api/attendance/check-out`: Record punch-out, compute work hours, overtime (>8h), and calculate daily balance.
  - `GET /api/attendance/today`: Real-time status for check-in widget.
  - `GET /api/attendance/my-logs`: Personal monthly attendance history for staff.
  - `GET /api/attendance/daily-report`: Organization-wide attendance sheet for HR admins.

---

## 🚀 Running this Branch Locally

### 1. Backend Server
```bash
cd backend
npm install
node server.js
```
Runs API server on `http://localhost:5000`.

### 2. Frontend Dashboard
```bash
cd frontend
npm install
npm run dev
```
Starts Vite development server on `http://localhost:3000`.

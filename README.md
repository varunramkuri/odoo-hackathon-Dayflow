# odoo-hackathon-Dayflow
# Dayflow HRMS — Full-Stack Human Resource Management System 🚀

A modern, responsive, glassmorphic Human Resource Management System (HRMS) built for the **Odoo Hackathon** with the **MERN Stack** (MongoDB, Express, React, Node.js, Tailwind CSS).

---

## 🌟 Complete Feature Suite

1. **Authentication & Multi-Tenant Setup**:
   - Company Sign-up with logo upload & auto-generated company codes.
   - Dual-mode Sign-in with structured Login ID (`AGAH20250001`) or Work Email.
   - Mandatory first-time password reset & JWT token authentication.

2. **Global Navigation & Live Status**:
   - Responsive navbar with tabs: **Employees**, **Attendance**, **Time Off**.
   - Real-time work status indicators (🟢 Present, ✈️ On Leave, 🟡 Absent).
   - Quick user dropdown menu with profile shortcut and logout.

3. **Persistent Check-In / Check-Out Widget**:
   - Floating at bottom-left corner with real-time digital clock and day/date.
   - Dynamic 1-click Check-In/Check-Out toggle.
   - Live work duration elapsed timer ticker.

4. **Employee Directory & Profile Management**:
   - Interactive glassmorphic employee cards with search & department filters.
   - Admin employee creation modal with auto-generated Login ID & secure temporary password.
   - Complete Profile Hub: Resume tab (Skills, Certifications, Bio), Private Info tab (PAN, Aadhaar, Bank Details), Security tab (Password change), and Salary Info tab (Admin only).

5. **Attendance Module**:
   - **Admin View**: All-employee daily attendance sheet with Check-in/out timestamps, total work hours, overtime, and date picker navigation.
   - **Employee View**: Personal monthly calendar summary, Days Present, Leaves, Total Working Days, and Total Payable Days for payroll.

6. **Time Off & Leave Management**:
   - Balance cards: Paid Time Off (24d), Sick Leave (7d), Unpaid Leaves.
   - Interactive monthly leave calendar and leave application modal with auto working days count and mandatory medical certificate upload.
   - Admin approval queue with 1-click Approve / Reject actions and automatic balance deduction.

7. **Salary & Payroll Engine (Admin View)**:
   - Dynamic auto-recalculating salary components (Basic 50%, HRA 50% of Basic, Standard Allowance, Bonus, LTA, Fixed Allowance).
   - Component sum validation (prevents exceeding total wage).
   - Configurable PF rate (12%) and Professional Tax (₹200).
   - Net take-home salary computation.

---

## 🚀 How to Run Locally

### Prerequisites
- **Node.js** (v18+)
- **MongoDB** (running locally on `mongodb://127.0.0.1:27017`)

### 1. Backend Server Setup
```bash
cd backend
npm install
node seed.js    # Pre-loads demo organization, admin, employees, and 30-day attendance history
node server.js  # Starts API server on http://localhost:5000
```

### 2. Frontend Web App Setup
```bash
cd frontend
npm install
npm run dev     # Starts Vite development server on http://localhost:3000
```

---

## 🔑 Demo Login Credentials (Seeded)

| Role | Email / Login ID | Password | Access Privileges |
|---|---|---|---|
| **HR Admin** | `admin@apex.com` / `AGAH20250001` | `Admin@123` | Full HR Admin Privileges (Add employees, Salary Info, Approve Leaves, Daily Logs) |
| **Employee 1** | `elena.rostova@apex.com` / `AGER20250002` | `Pass#8392` | Staff Member (Checked In today, Profile, Monthly Attendance, Time Off) |
| **Employee 2** | `david.kim@apex.com` / `AGDK20250003` | `Pass#4491` | Staff Member (On Approved Leave today ✈️) |
| **Employee 3** | `priya.sharma@apex.com` / `AGPS20250004` | `Pass#9120` | Staff Member (Absent 🟡, Pending Sick Leave Request) |

# Dayflow HRMS — Leave & Payroll Management Module 🏖️💰

This branch (`feature/leave-payroll`) implements the complete **Time Off & Leave Management Workflow**, **Medical Certificate Attachments**, **Leave Balance Allocation Ledger**, and the **Dynamic Salary & Payroll Calculator** for the Dayflow HRMS.

---

## 🌟 Key Features in this Branch

### 1. 🏖️ Time Off & Leave Management (`pages/TimeOff/TimeOffPage.jsx`)
- **Leave Balance Overview Cards**:
  - 🌴 **Paid Time Off**: 24 days default balance.
  - 🏥 **Sick Leave**: 7 days default balance (requires medical proof).
  - ⏳ **Unpaid Leaves**: Tracked separately for salary deductions.
- **Interactive Leave Calendar**:
  - Full-month interactive visual calendar highlighting pending, approved, and past leave dates.
- **Leave Application History**:
  - Real-time status badges for submitted requests (🟡 Pending, 🟢 Approved, 🔴 Rejected).
  - Displays dates, days count, leave type, admin remarks, and reviewed timestamp.

### 2. 📝 Time Off Request Modal (`components/TimeOffModal.jsx`)
- **Auto-Calculated Working Days**:
  - Automatically calculates total working days excluding weekends when selecting From Date and To Date.
- **Medical Certificate Upload**:
  - Mandatory file upload / medical proof attachment for Sick Leave requests.
- **Reason & Notes Input**:
  - Clean validation ensuring sufficient balance before submission.

### 3. 🛡️ HR Admin Approval Workflow
- **Pending Requests Queue**:
  - Dedicated admin view listing all incoming employee leave requests.
  - 1-click **Approve** and **Reject** actions with custom administrative remarks.
  - Automated leave balance deduction upon approval.

### 4. 💵 Dynamic Salary & Payroll Engine (`pages/Profile/SalaryInfoTab.jsx`)
- **Admin-Only Salary Configuration**:
  - Multi-wage options: Monthly Wage, Yearly Wage, Hourly, Daily.
  - Working days/week (default 5 days) and weekly basic time hours.
- **Dynamic Component Breakdown (Auto-Calculated)**:
  - **Basic Salary**: 50% of monthly wage.
  - **House Rent Allowance (HRA)**: 50% of Basic salary.
  - **Standard Allowance**: Structured fixed monthly allowance.
  - **Performance Bonus & LTA**: Leave Travel Allowance & Variable incentives.
  - **Fixed Allowance**: Balancing component ensuring total matches 100% of wage without exceeding.
- **Statutory Deductions & Net Pay**:
  - **Provident Fund (PF)**: Employee Contribution (12% of Basic) and Employer Contribution (12% of Basic).
  - **Professional Tax**: Statutory deduction (₹200).
  - **Net Take-Home Salary**: Real-time computed net salary credited to employee account.

---

## 🌐 Backend API Endpoints

- `POST /api/timeoff/apply`: Apply for new leave with attachment upload.
- `GET /api/timeoff/my-requests`: Fetch personal leave applications and current balances.
- `GET /api/timeoff/all-requests`: Admin view of all organization leave requests.
- `PUT /api/timeoff/:id/review`: Approve or reject leave request and update employee balances.

---

## 🚀 Running this Branch Locally

### 1. Backend Server
```bash
cd backend
npm install
node server.js
```
Runs API server on `http://localhost:5000`.

### 2. Frontend Application
```bash
cd frontend
npm install
npm run dev
```
Runs Vite development server on `http://localhost:3000`.

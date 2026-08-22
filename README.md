# Dayflow HRMS — Database Layer 🗄️

This branch (`features/database`) contains the complete **MongoDB Schema Architecture**, **Mongoose Models**, **Validation Rules**, **Data Dictionary**, **ID Generators**, and **Database Seeder** for the Dayflow Human Resource Management System.

---

## 🏗️ Database Architecture & Schemas

The database layer is powered by **MongoDB** with **Mongoose ODM**. It consists of 4 primary collections designed for high consistency, relational integrity, and rapid querying:

### 1. `companies` Collection (`models/Company.js`)
Stores organization metadata, identity codes, and company settings.
- `name` (String, required): Organization legal name.
- `companyCode` (String, required, uppercase): Unique 2-letter prefix used in ID generation (e.g. `AG`, `OD`).
- `logoUrl` (String): URL or path to organization logo.
- `email`, `phone`, `website`, `address`: Contact and location information.
- `timestamps`: `createdAt`, `updatedAt`.

### 2. `users` Collection (`models/User.js`)
Central employee and administrator profile schema with comprehensive sub-documents.
- **Identity & Authentication**:
  - `loginId` (String, unique, uppercase): Auto-generated unique identifier in format `[Company 2][Employee 2][Year][Serial 4]` (e.g. `AGAH20250001`).
  - `name` (String, required): Full employee name.
  - `email` (String, unique, lowercase, required): Work email.
  - `password` (String, hashed with bcrypt): Secure credentials.
  - `role` (String, enum: `['admin', 'employee']`): Role-based access control.
  - `companyId` (ObjectId, ref: `Company`, required): Tenant association.
  - `mustChangePassword` (Boolean): Flag for mandatory password change on first login.
  - `currentStatus` (String, enum: `['present', 'absent', 'on_leave']`): Live work status.
- **Profile Sub-Document (`profile`)**:
  - `department`, `jobTitle`, `manager`, `profilePicture`, `about`, `whatILove`, `interests`, `skills` (Array of Strings).
  - `certifications` (Array of objects: `title`, `issuedBy`, `year`, `credentialUrl`).
- **Private Information Sub-Document (`privateInfo`)**:
  - `address`, `personalEmail`, `personalMobile`, `gender`, `maritalStatus`, `dob`, `panNo`, `aadharNo`, `dateOfJoining`, `bankDetails` (`accountNumber`, `bankName`, `ifscCode`).
- **Salary Information Sub-Document (`salaryInfo`)** *(Admin access)*:
  - `wageType`, `salaryType`, `monthWage`, `yearlyWage`, `workingDaysPerWeek`, `basicTime`.
  - `components`: `basicSalary` (50%), `hra` (50% of Basic), `standardAllowance`, `performanceBonus`, `leaveTravelAllowance`, `fixedAllowance`.
  - `pfContribution`: Employee (12%) and Employer (12%) rates and amounts.
  - `taxDeductions`: Professional Tax (₹200) and statutory deductions.
  - `netSalary`: Auto-calculated net take-home salary.
- **Leave Balances Sub-Document (`leaveBalances`)**:
  - `paidTimeOff` (Number, default 24).
  - `sickLeave` (Number, default 7).
  - `unpaidLeaves` (Number, default 0).

### 3. `attendances` Collection (`models/Attendance.js`)
Tracks daily employee attendance, punch timestamps, and active work duration.
- `employeeId` (ObjectId, ref: `User`, required).
- `companyId` (ObjectId, ref: `Company`, required).
- `date` (String, format: `YYYY-MM-DD`, required).
- `checkInTime` (Date, timestamp of punch in).
- `checkOutTime` (Date, timestamp of punch out).
- `workHours` (Number, calculated duration in hours).
- `extraHours` (Number, overtime hours).
- `breaks` (Array of objects: `startTime`, `endTime`, `durationMinutes`).
- `status` (String, enum: `['present', 'absent', 'half_day', 'on_leave']`).
- **Index**: Compound unique index `{ employeeId: 1, date: 1 }` preventing duplicate daily logs.

### 4. `timeoffrequests` Collection (`models/TimeOffRequest.js`)
Manages leave applications, approval workflows, and balance deductions.
- `employeeId` (ObjectId, ref: `User`, required).
- `companyId` (ObjectId, ref: `Company`, required).
- `timeOffType` (String, enum: `['Paid Time Off', 'Sick Leave', 'Unpaid Leaves']`).
- `fromDate` (String, `YYYY-MM-DD`), `toDate` (String, `YYYY-MM-DD`).
- `allocationDays` (Number, working days count).
- `attachmentUrl`, `attachmentName`: Medical proof / leave certificate attachment.
- `reason` (String), `status` (enum: `['Pending', 'Approved', 'Rejected']`).
- `reviewedBy` (ObjectId, ref: `User`), `reviewedAt` (Date), `adminRemarks` (String).

---

## 🛠️ Database Utilities & Helpers

- **`utils/idGenerator.js`**:
  - `generateLoginId(companyCode, employeeName, joiningYear, serialNumber)`: Generates structured corporate Login IDs.
  - `generateTempPassword()`: Creates secure initial passwords for new employee records.
- **`utils/salaryCalculator.js`**:
  - `calculateSalaryBreakdown(salaryData)`: Mathematically computes and validates all components (Basic, HRA, Standard Allowance, PF deductions, Professional Tax, Net Salary).
- **`config/db.js`**:
  - MongoDB connection establishment with automatic reconnection and lifecycle logging.

---

## 🌱 Database Seeding

To initialize the database with demo enterprise data (Organization, HR Admin, Staff members, 30 days of attendance history, and sample leave requests):

```bash
cd backend
npm install
node seed.js
```

---

## 🔐 Credentials generated by Seed Script

| Role | Login ID | Email | Default Password |
|---|---|---|---|
| **HR Admin** | `AGAH20250001` | `admin@apex.com` | `Admin@123` |
| **Employee 1** | `AGER20250002` | `elena.rostova@apex.com` | `Pass#8392` |
| **Employee 2** | `AGDK20250003` | `david.kim@apex.com` | `Pass#4491` |
| **Employee 3** | `AGPS20250004` | `priya.sharma@apex.com` | `Pass#9120` |

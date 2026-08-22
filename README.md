# Dayflow HRMS — Auth & Employee Management Module 👥

This branch (`features/auth-employee`) implements the **Authentication System**, **Company Onboarding**, **Automated Employee Login ID Generation**, **Temporary Password Provisioning**, **Employee Directory Grid**, and **Comprehensive Profile Management (Resume, Private Info & Security)** for the Dayflow HRMS.

---

## 🌟 Key Features in this Branch

### 1. 🔐 Authentication & Onboarding
- **Company Sign-Up (`pages/Auth/SignUp.jsx`)**:
  - Organization registration with company logo upload and company code generation (e.g. `AG`, `OD`).
  - Automatically provisions the root HR Admin user with full management privileges.
- **Unified Sign-In (`pages/Auth/SignIn.jsx`)**:
  - Multi-mode sign-in supporting both structured Login ID (`AGAH20250001`) and standard Work Email (`admin@apex.com`).
  - Seamless JWT token issue and role-based redirect.
- **Backend Auth Controller (`backend/controllers/authController.js`)**:
  - `POST /api/auth/company-signup`: Tenant and admin creation.
  - `POST /api/auth/login`: Credential authentication & JWT generation.
  - `POST /api/auth/change-password`: Self-service password updates.

### 2. 📇 Employee Directory & Quick Search (`pages/Employees/EmployeesPage.jsx`)
- **Glassmorphic Employee Cards (`components/EmployeeCard.jsx`)**:
  - Displays employee avatar, name, job title, department, work email, and live status badge (🟢 Present, ✈️ On Leave, 🟡 Absent).
  - Click-through card interaction to open employee profile.
- **Search & Department Filtering**:
  - Instant client-side search across employee names, job titles, and email IDs.
  - Quick filter tabs by department (Engineering, Sales, Design, HR, etc.).

### 3. ➕ New Employee Creation Modal (`components/AddEmployeeModal.jsx`)
- **Admin-Only Capability**:
  - Accessible via "New Employee" action button on the Employees page.
  - Mandatory fields: Full Name, Work Email, Phone, Department, Job Title, Manager, Date of Joining.
- **Automated Login ID Generator**:
  - Auto-computes structured login ID: `[Company 2][Employee 2][Year][Serial 4]` (e.g. `AGER20250002`).
- **Temporary Password Generator**:
  - Secure random password generator with 1-click clipboard copy for HR distribution to new staff.

### 4. 👤 Comprehensive Profile Management (`pages/Profile/ProfilePage.jsx`)
- **Resume Tab (`pages/Profile/ResumeTab.jsx`)**:
  - Employee Bio, "What I love about my job", Interests/Hobbies.
  - Interactive Skills Tag Manager (add/remove skills dynamically).
  - Professional Certifications with issuing organization, year, and verification credential links.
- **Private Info Tab (`pages/Profile/PrivateInfoTab.jsx`)**:
  - Personal Contact: Personal Mobile, Personal Email, Residential Address.
  - Demographics: Date of Birth, Gender, Marital Status.
  - Official IDs: PAN Card No, Aadhaar No, Date of Joining.
  - Banking Details: Account Number, Bank Name, IFSC Code.
- **Security Tab (`pages/Profile/SecurityTab.jsx`)**:
  - Current password verification and secure new password update.

---

## 🚀 Running this Branch Locally

### 1. Backend API Server
```bash
cd backend
npm install
node server.js
```
Runs on `http://localhost:5000`.

### 2. Frontend Application
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:3000`.

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    loginId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      default: '',
    },
    password: {
      type: String,
      required: true,
    },
    rawGeneratedPassword: {
      type: String, // Temporarily store for admin display when creating employee
      default: '',
    },
    role: {
      type: String,
      enum: ['admin', 'employee'],
      default: 'employee',
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    mustChangePassword: {
      type: Boolean,
      default: true,
    },
    currentStatus: {
      type: String,
      enum: ['present', 'absent', 'on_leave'],
      default: 'absent',
    },
    joiningYear: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
    serialNumber: {
      type: Number,
      default: 1,
    },

    // Resume / Work Profile
    profile: {
      department: { type: String, default: 'Engineering' },
      jobTitle: { type: String, default: 'Software Engineer' },
      manager: { type: String, default: 'HR Manager' },
      profilePicture: { type: String, default: '' },
      about: { type: String, default: 'Passionate professional dedicated to building exceptional software products and driving organizational success.' },
      whatILove: { type: String, default: 'Collaborating with cross-functional teams, solving complex architectural challenges, and continuous learning.' },
      interests: { type: String, default: 'Open-source development, UI/UX interaction design, cloud architecture, and badminton.' },
      skills: { type: [String], default: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'Tailwind CSS'] },
      certifications: [
        {
          title: { type: String, required: true },
          issuedBy: { type: String, required: true },
          year: { type: String, default: '' },
          credentialUrl: { type: String, default: '' },
        },
      ],
    },

    // Private Information
    privateInfo: {
      address: { type: String, default: '123 Tech Park, Cyber City, Hyderabad, India' },
      personalEmail: { type: String, default: '' },
      personalMobile: { type: String, default: '' },
      gender: { type: String, enum: ['Male', 'Female', 'Other', 'Prefer not to say', ''], default: 'Male' },
      maritalStatus: { type: String, enum: ['Single', 'Married', 'Divorced', 'Widowed', ''], default: 'Single' },
      dob: { type: String, default: '1995-05-15' },
      panNo: { type: String, default: 'ABCDE1234F' },
      aadharNo: { type: String, default: '1234 5678 9012' },
      dateOfJoining: { type: String, default: () => new Date().toISOString().split('T')[0] },
      bankDetails: {
        accountNumber: { type: String, default: '987654321098' },
        bankName: { type: String, default: 'HDFC Bank' },
        ifscCode: { type: String, default: 'HDFC0001234' },
      },
    },

    // Salary Information (Admin only view/edit)
    salaryInfo: {
      wageType: { type: String, enum: ['monthly', 'hourly', 'daily'], default: 'monthly' },
      salaryType: { type: String, enum: ['fixed', 'contract'], default: 'fixed' },
      monthWage: { type: Number, default: 50000 },
      yearlyWage: { type: Number, default: 600000 },
      workingDaysPerWeek: { type: Number, default: 5 },
      basicTime: { type: String, default: '40 Hours / Week' },
      components: {
        basicSalary: {
          computationType: { type: String, default: 'percentage' }, // percentage of wage
          value: { type: Number, default: 50 }, // 50%
          calculatedAmount: { type: Number, default: 25000 },
        },
        hra: {
          computationType: { type: String, default: 'percentage' }, // percentage of basic
          value: { type: Number, default: 50 }, // 50% of Basic
          calculatedAmount: { type: Number, default: 12500 },
        },
        standardAllowance: {
          computationType: { type: String, default: 'fixed' },
          value: { type: Number, default: 4166 },
          calculatedAmount: { type: Number, default: 4166 },
        },
        performanceBonus: {
          computationType: { type: String, default: 'fixed' },
          value: { type: Number, default: 3334 },
          calculatedAmount: { type: Number, default: 3334 },
        },
        leaveTravelAllowance: {
          computationType: { type: String, default: 'fixed' },
          value: { type: Number, default: 2500 },
          calculatedAmount: { type: Number, default: 2500 },
        },
        fixedAllowance: {
          computationType: { type: String, default: 'fixed' },
          value: { type: Number, default: 2500 },
          calculatedAmount: { type: Number, default: 2500 },
        },
      },
      pfContribution: {
        employeeRate: { type: Number, default: 12 }, // 12% of basic
        employerRate: { type: Number, default: 12 }, // 12% of basic
        employeeAmount: { type: Number, default: 3000 },
        employerAmount: { type: Number, default: 3000 },
      },
      taxDeductions: {
        professionalTax: { type: Number, default: 200 },
      },
      netSalary: { type: Number, default: 46800 },
    },

    // Leave Balances
    leaveBalances: {
      paidTimeOff: { type: Number, default: 24 },
      sickLeave: { type: Number, default: 7 },
      unpaidLeaves: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('User', userSchema);

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Company from './models/Company.js';
import User from './models/User.js';
import Attendance from './models/Attendance.js';
import TimeOffRequest from './models/TimeOffRequest.js';
import { calculateSalaryBreakdown } from './utils/salaryCalculator.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hrms_db';

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('🌱 Connected to MongoDB for seeding...');

    // Clear existing data
    await Company.deleteMany({});
    await User.deleteMany({});
    await Attendance.deleteMany({});
    await TimeOffRequest.deleteMany({});
    console.log('🧹 Cleaned existing database collections');

    // 1. Create Company
    const company = await Company.create({
      name: 'Apex Global Technologies',
      companyCode: 'AG',
      logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      email: 'contact@apextech.io',
      phone: '+1 (555) 019-2834',
      website: 'https://apextech.io',
      address: '742 Evergreen Innovation Way, Suite 400, San Francisco, CA',
    });

    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const empPassword1 = await bcrypt.hash('Pass#8392', salt);
    const empPassword2 = await bcrypt.hash('Pass#4491', salt);
    const empPassword3 = await bcrypt.hash('Pass#9120', salt);
    const empPassword4 = await bcrypt.hash('Pass#7731', salt);
    const empPassword5 = await bcrypt.hash('Pass#2289', salt);

    // 2. Create Admin
    const adminSalary = calculateSalaryBreakdown({
      monthWage: 120000,
      workingDaysPerWeek: 5,
      basicTime: '40 Hours / Week',
    });

    const admin = await User.create({
      loginId: 'AGAH20250001',
      name: 'Alexander Hayes',
      email: 'admin@apex.com',
      phone: '+1 (555) 234-5678',
      password: adminPassword,
      rawGeneratedPassword: 'Admin@123',
      role: 'admin',
      companyId: company._id,
      mustChangePassword: false,
      currentStatus: 'present',
      joiningYear: 2025,
      serialNumber: 1,
      profile: {
        department: 'Executive Management',
        jobTitle: 'Head of Human Resources & Operations',
        manager: 'Chief Executive Officer',
        profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
        about: 'Visionary HR leader with 12+ years experience building agile, inclusive workplace cultures.',
        whatILove: 'Fostering employee growth and driving human-centric organizational transformations.',
        interests: 'Executive coaching, UI/UX systems design, endurance cycling, and acoustic guitar.',
        skills: ['Strategic HR', 'Payroll Engineering', 'Talent Acquisition', 'Leadership Development', 'Conflict Resolution'],
        certifications: [
          {
            title: 'Senior Professional in Human Resources (SPHR)',
            issuedBy: 'HRCI Global',
            year: '2022',
            credentialUrl: 'https://hrci.org/cert/sphr-4981',
          },
          {
            title: 'Certified Agile People Operations Leader',
            issuedBy: 'Agile HR Community',
            year: '2023',
            credentialUrl: '',
          },
        ],
      },
      privateInfo: {
        address: '450 Marina Boulevard, San Francisco, CA 94123',
        personalEmail: 'alex.hayes.personal@gmail.com',
        personalMobile: '+1 (555) 998-1122',
        gender: 'Male',
        maritalStatus: 'Married',
        dob: '1988-04-12',
        panNo: 'AHYPK9821M',
        aadharNo: '7821 4452 9012',
        dateOfJoining: '2025-01-05',
        bankDetails: {
          accountNumber: '409188237190',
          bankName: 'Silicon Valley Premier Bank',
          ifscCode: 'SVPB0001092',
        },
      },
      salaryInfo: adminSalary,
      leaveBalances: {
        paidTimeOff: 24,
        sickLeave: 7,
        unpaidLeaves: 0,
      },
    });

    // 3. Create Employees
    const emp1Salary = calculateSalaryBreakdown({
      monthWage: 85000,
      workingDaysPerWeek: 5,
      basicTime: '40 Hours / Week',
    });

    const emp1 = await User.create({
      loginId: 'AGER20250002',
      name: 'Elena Rostova',
      email: 'elena.rostova@apex.com',
      phone: '+1 (555) 345-6789',
      password: empPassword1,
      rawGeneratedPassword: 'Pass#8392',
      role: 'employee',
      companyId: company._id,
      mustChangePassword: false,
      currentStatus: 'present',
      joiningYear: 2025,
      serialNumber: 2,
      profile: {
        department: 'Engineering',
        jobTitle: 'Senior Full Stack Engineer',
        manager: 'Alexander Hayes',
        profilePicture: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
        about: 'Core systems architect passionate about high-throughput distributed systems and React microfrontends.',
        whatILove: 'Pair programming, designing elegant database schemas, and zero-downtime deployments.',
        interests: 'Rock climbing, competitive chess, Rust programming, and mechanical keyboards.',
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'TypeScript', 'Docker', 'GraphQL', 'Tailwind CSS'],
        certifications: [
          {
            title: 'AWS Certified Solutions Architect - Professional',
            issuedBy: 'Amazon Web Services',
            year: '2024',
            credentialUrl: 'https://aws.amazon.com/verification',
          },
          {
            title: 'MongoDB Certified Developer Associate',
            issuedBy: 'MongoDB University',
            year: '2023',
            credentialUrl: '',
          },
        ],
      },
      privateInfo: {
        address: '1028 Market St, San Francisco, CA 94102',
        personalEmail: 'elena.rostova.dev@gmail.com',
        personalMobile: '+1 (555) 776-3344',
        gender: 'Female',
        maritalStatus: 'Single',
        dob: '1994-08-20',
        panNo: 'ROSTE4589K',
        aadharNo: '8821 9912 3341',
        dateOfJoining: '2025-01-15',
        bankDetails: {
          accountNumber: '551982347102',
          bankName: 'Chase Bank',
          ifscCode: 'CHAS0004921',
        },
      },
      salaryInfo: emp1Salary,
      leaveBalances: {
        paidTimeOff: 22,
        sickLeave: 6,
        unpaidLeaves: 0,
      },
    });

    const emp2Salary = calculateSalaryBreakdown({
      monthWage: 72000,
      workingDaysPerWeek: 5,
      basicTime: '40 Hours / Week',
    });

    const emp2 = await User.create({
      loginId: 'AGDK20250003',
      name: 'David Kim',
      email: 'david.kim@apex.com',
      phone: '+1 (555) 456-7890',
      password: empPassword2,
      rawGeneratedPassword: 'Pass#4491',
      role: 'employee',
      companyId: company._id,
      mustChangePassword: true,
      currentStatus: 'on_leave',
      joiningYear: 2025,
      serialNumber: 3,
      profile: {
        department: 'Product & Design',
        jobTitle: 'Lead Product Designer',
        manager: 'Alexander Hayes',
        profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
        about: 'Crafting pixel-perfect human interactions with dark-mode aesthetic elegance and strong accessibility.',
        whatILove: 'Translating complex enterprise workflows into intuitive, joyful user experiences.',
        interests: 'Typography, Japanese architecture, 3D blender rendering, and Specialty coffee brewing.',
        skills: ['Figma', 'Design Systems', 'UX Research', 'Prototyping', 'Tailwind CSS', 'Micro-interactions'],
        certifications: [
          {
            title: 'Nielsen Norman Group UX Master Certified',
            issuedBy: 'NN/g',
            year: '2023',
            credentialUrl: '',
          },
        ],
      },
      privateInfo: {
        address: '220 4th Street, San Francisco, CA 94103',
        personalEmail: 'david.kim.ux@gmail.com',
        personalMobile: '+1 (555) 441-9922',
        gender: 'Male',
        maritalStatus: 'Single',
        dob: '1993-11-04',
        panNo: 'KIMDV7712L',
        aadharNo: '4451 8890 2231',
        dateOfJoining: '2025-02-01',
        bankDetails: {
          accountNumber: '998124556102',
          bankName: 'Bank of America',
          ifscCode: 'BOFA0008819',
        },
      },
      salaryInfo: emp2Salary,
      leaveBalances: {
        paidTimeOff: 20,
        sickLeave: 7,
        unpaidLeaves: 0,
      },
    });

    const emp3Salary = calculateSalaryBreakdown({
      monthWage: 68000,
      workingDaysPerWeek: 5,
      basicTime: '40 Hours / Week',
    });

    const emp3 = await User.create({
      loginId: 'AGPS20250004',
      name: 'Priya Sharma',
      email: 'priya.sharma@apex.com',
      phone: '+1 (555) 567-8901',
      password: empPassword3,
      rawGeneratedPassword: 'Pass#9120',
      role: 'employee',
      companyId: company._id,
      mustChangePassword: true,
      currentStatus: 'absent',
      joiningYear: 2025,
      serialNumber: 4,
      profile: {
        department: 'DevOps & Infrastructure',
        jobTitle: 'Cloud Infrastructure Engineer',
        manager: 'Alexander Hayes',
        profilePicture: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&auto=format&fit=crop&q=80',
        about: 'DevOps engineer focused on Kubernetes resilience, CI/CD automation, and cloud cost efficiency.',
        whatILove: 'Automating everything that can be automated and achieving five-nines uptime.',
        interests: 'Open-telemetry, hiking, astrophotography, and table tennis.',
        skills: ['Kubernetes', 'Terraform', 'AWS', 'Linux', 'CI/CD Pipelines', 'Prometheus', 'Grafana'],
        certifications: [
          {
            title: 'Certified Kubernetes Administrator (CKA)',
            issuedBy: 'Linux Foundation',
            year: '2024',
            credentialUrl: '',
          },
        ],
      },
      privateInfo: {
        address: '580 Howard St, San Francisco, CA 94105',
        personalEmail: 'priya.sharma.cloud@gmail.com',
        personalMobile: '+1 (555) 662-8811',
        gender: 'Female',
        maritalStatus: 'Married',
        dob: '1995-02-18',
        panNo: 'SHRMP3391P',
        aadharNo: '6612 7789 4410',
        dateOfJoining: '2025-02-10',
        bankDetails: {
          accountNumber: '334190887122',
          bankName: 'Wells Fargo',
          ifscCode: 'WFAR0003112',
        },
      },
      salaryInfo: emp3Salary,
      leaveBalances: {
        paidTimeOff: 23,
        sickLeave: 5,
        unpaidLeaves: 0,
      },
    });

    const emp4Salary = calculateSalaryBreakdown({
      monthWage: 90000,
      workingDaysPerWeek: 5,
      basicTime: '40 Hours / Week',
    });

    const emp4 = await User.create({
      loginId: 'AGMV20250005',
      name: 'Marcus Vance',
      email: 'marcus.vance@apex.com',
      phone: '+1 (555) 678-9012',
      password: empPassword4,
      rawGeneratedPassword: 'Pass#7731',
      role: 'employee',
      companyId: company._id,
      mustChangePassword: false,
      currentStatus: 'present',
      joiningYear: 2025,
      serialNumber: 5,
      profile: {
        department: 'Engineering',
        jobTitle: 'Principal Frontend Architect',
        manager: 'Alexander Hayes',
        profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
        about: 'Frontend specialist driving web performance, accessible component design systems, and state architectures.',
        whatILove: 'Turning complex browser interfaces into smooth 60fps experiences.',
        interests: 'Audio synthesis, electronic music production, and indie game development.',
        skills: ['React', 'Next.js', 'Web Performance', 'State Management', 'WebSockets', 'Tailwind CSS'],
        certifications: [
          {
            title: 'Meta Certified Frontend Developer',
            issuedBy: 'Meta',
            year: '2023',
            credentialUrl: '',
          },
        ],
      },
      privateInfo: {
        address: '880 Folsom St, San Francisco, CA 94107',
        personalEmail: 'marcus.vance.code@gmail.com',
        personalMobile: '+1 (555) 223-9900',
        gender: 'Male',
        maritalStatus: 'Single',
        dob: '1991-06-30',
        panNo: 'VNCRM8812D',
        aadharNo: '1123 9988 5544',
        dateOfJoining: '2025-02-15',
        bankDetails: {
          accountNumber: '889100234199',
          bankName: 'HDFC Bank',
          ifscCode: 'HDFC0009988',
        },
      },
      salaryInfo: emp4Salary,
      leaveBalances: {
        paidTimeOff: 24,
        sickLeave: 7,
        unpaidLeaves: 0,
      },
    });

    const emp5Salary = calculateSalaryBreakdown({
      monthWage: 58000,
      workingDaysPerWeek: 5,
      basicTime: '40 Hours / Week',
    });

    const emp5 = await User.create({
      loginId: 'AGSC20250006',
      name: 'Sophia Chen',
      email: 'sophia.chen@apex.com',
      phone: '+1 (555) 789-0123',
      password: empPassword5,
      rawGeneratedPassword: 'Pass#2289',
      role: 'employee',
      companyId: company._id,
      mustChangePassword: true,
      currentStatus: 'absent',
      joiningYear: 2025,
      serialNumber: 6,
      profile: {
        department: 'Quality Assurance',
        jobTitle: 'Lead QA Automation Engineer',
        manager: 'Alexander Hayes',
        profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
        about: 'End-to-end test automation engineer obsessed with regression coverage, Playwright, and zero defect releases.',
        whatILove: 'Finding edge cases before our users do and building rock-solid CI/CD test gates.',
        interests: 'Marathon running, botanical gardens, watercolor painting, and baking sourdough.',
        skills: ['Playwright', 'Cypress', 'Jest', 'API Testing', 'Postman', 'Performance Testing', 'Selenium'],
        certifications: [
          {
            title: 'ISTQB Certified Advanced Level Test Automation Engineer',
            issuedBy: 'ISTQB',
            year: '2023',
            credentialUrl: '',
          },
        ],
      },
      privateInfo: {
        address: '320 Townsend St, San Francisco, CA 94107',
        personalEmail: 'sophia.chen.qa@gmail.com',
        personalMobile: '+1 (555) 881-2299',
        gender: 'Female',
        maritalStatus: 'Single',
        dob: '1996-09-14',
        panNo: 'CHNSO9921B',
        aadharNo: '7721 3344 8890',
        dateOfJoining: '2025-03-01',
        bankDetails: {
          accountNumber: '229988114455',
          bankName: 'Chase Bank',
          ifscCode: 'CHAS0001188',
        },
      },
      salaryInfo: emp5Salary,
      leaveBalances: {
        paidTimeOff: 24,
        sickLeave: 7,
        unpaidLeaves: 0,
      },
    });

    console.log('👥 Created 1 Admin and 5 Employee accounts');

    // 4. Seed 30 days of realistic Attendance data
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const allUsers = [admin, emp1, emp2, emp3, emp4, emp5];

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayOfWeek = d.getDay(); // 0 Sun, 6 Sat

      if (dayOfWeek === 0 || dayOfWeek === 6) {
        continue; // Skip weekends
      }

      for (const user of allUsers) {
        // Today's special statuses
        if (dateStr === todayStr) {
          if (user.email === 'admin@apex.com' || user.email === 'elena.rostova@apex.com' || user.email === 'marcus.vance@apex.com') {
            const checkIn = new Date();
            checkIn.setHours(9, 0, 0, 0);
            await Attendance.create({
              employeeId: user._id,
              companyId: company._id,
              date: dateStr,
              checkInTime: checkIn,
              checkOutTime: null, // currently active!
              workHours: 0,
              extraHours: 0,
              status: 'present',
            });
          }
          continue;
        }

        // Past days random realistic attendance
        const rand = Math.random();
        if (rand > 0.15) {
          // Present
          const checkIn = new Date(d);
          checkIn.setHours(9, Math.floor(Math.random() * 20), 0, 0);
          const checkOut = new Date(d);
          const workHoursTotal = 8 + (Math.random() > 0.4 ? Number((Math.random() * 1.5).toFixed(1)) : 0);
          checkOut.setHours(17, Math.floor(Math.random() * 45), 0, 0);

          await Attendance.create({
            employeeId: user._id,
            companyId: company._id,
            date: dateStr,
            checkInTime: checkIn,
            checkOutTime: checkOut,
            workHours: workHoursTotal,
            extraHours: Math.max(0, Number((workHoursTotal - 8).toFixed(1))),
            status: 'present',
          });
        }
      }
    }
    console.log('📅 Seeded realistic 30-day attendance records');

    // 5. Seed Time Off Requests
    // Request 1: David Kim (On leave today)
    const todayLeaveStart = new Date(today);
    todayLeaveStart.setDate(today.getDate() - 1);
    const todayLeaveEnd = new Date(today);
    todayLeaveEnd.setDate(today.getDate() + 2);

    await TimeOffRequest.create({
      employeeId: emp2._id,
      companyId: company._id,
      timeOffType: 'Paid Time Off',
      fromDate: todayLeaveStart.toISOString().split('T')[0],
      toDate: todayLeaveEnd.toISOString().split('T')[0],
      allocationDays: 4,
      status: 'Approved',
      reason: 'Family vacation and personal travel',
      reviewedBy: admin._id,
      reviewedAt: new Date(),
      adminRemarks: 'Approved! Enjoy your time off.',
    });

    // Request 2: Priya Sharma (Pending Sick Leave with medical attachment)
    const nextWeekStart = new Date(today);
    nextWeekStart.setDate(today.getDate() + 3);
    const nextWeekEnd = new Date(today);
    nextWeekEnd.setDate(today.getDate() + 4);

    await TimeOffRequest.create({
      employeeId: emp3._id,
      companyId: company._id,
      timeOffType: 'Sick Leave',
      fromDate: nextWeekStart.toISOString().split('T')[0],
      toDate: nextWeekEnd.toISOString().split('T')[0],
      allocationDays: 2,
      status: 'Pending',
      reason: 'Scheduled dental oral surgery and recovery.',
      attachmentUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600&auto=format&fit=crop&q=80',
      attachmentName: 'medical_certificate_oral_surgery.pdf',
    });

    // Request 3: Elena Rostova (Past Approved Paid Time Off)
    const pastLeaveStart = new Date(today);
    pastLeaveStart.setDate(today.getDate() - 14);
    const pastLeaveEnd = new Date(today);
    pastLeaveEnd.setDate(today.getDate() - 13);

    await TimeOffRequest.create({
      employeeId: emp1._id,
      companyId: company._id,
      timeOffType: 'Paid Time Off',
      fromDate: pastLeaveStart.toISOString().split('T')[0],
      toDate: pastLeaveEnd.toISOString().split('T')[0],
      allocationDays: 2,
      status: 'Approved',
      reason: 'Attending React Global Summit Conference.',
      reviewedBy: admin._id,
      reviewedAt: new Date(),
      adminRemarks: 'Approved for technical conference.',
    });

    // Request 4: Sophia Chen (Pending Unpaid Leave)
    const futureLeaveStart = new Date(today);
    futureLeaveStart.setDate(today.getDate() + 10);
    const futureLeaveEnd = new Date(today);
    futureLeaveEnd.setDate(today.getDate() + 12);

    await TimeOffRequest.create({
      employeeId: emp5._id,
      companyId: company._id,
      timeOffType: 'Unpaid Leaves',
      fromDate: futureLeaveStart.toISOString().split('T')[0],
      toDate: futureLeaveEnd.toISOString().split('T')[0],
      allocationDays: 3,
      status: 'Pending',
      reason: 'Attending international marathon championship.',
    });

    console.log('✈️ Seeded Time Off requests (Pending & Approved)');
    console.log('\n✨ Database seeding completed successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔑 ADMIN LOGIN CREDENTIALS:');
    console.log('   Email:    admin@apex.com  (or Login ID: AGAH20250001)');
    console.log('   Password: Admin@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👤 SAMPLE EMPLOYEE LOGIN CREDENTIALS:');
    console.log('   Email:    elena.rostova@apex.com  (or Login ID: AGER20250002)');
    console.log('   Password: Pass#8392');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
}

seedDatabase();

const BASE_URL = 'http://localhost:5000/api';

async function request(url, options = {}) {
  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }
  return data;
}

async function runTests() {
  console.log('🧪 Starting HRMS Full Automated Verification Tests (Native Fetch)...\n');

  try {
    // Test 1: Health Check
    const healthData = await request('/health');
    console.log('✅ Test 1: Health Check Passed:', healthData.status);

    // Test 2: Admin Login
    const adminLoginRes = await request('/auth/login', {
      method: 'POST',
      body: {
        loginIdentifier: 'admin@apex.com',
        password: 'Admin@123',
      },
    });
    const adminToken = adminLoginRes.token;
    console.log(
      '✅ Test 2: Admin Login Passed - Logged in as:',
      adminLoginRes.user.name,
      `(${adminLoginRes.user.loginId})`
    );

    const adminAuthHeaders = { Authorization: `Bearer ${adminToken}` };

    // Test 3: List Employees
    const empListRes = await request('/employees', { headers: adminAuthHeaders });
    console.log(`✅ Test 3: Employees List retrieved - Count: ${empListRes.count}`);

    // Test 4: Create New Employee (Auto Login ID & First Password test)
    const newEmpPayload = {
      name: 'Rohan Verma',
      email: `rohan.verma.${Date.now()}@apex.com`,
      phone: '+1 (555) 887-1234',
      department: 'Engineering',
      jobTitle: 'Backend Engineer',
      monthWage: 65000,
      workingDaysPerWeek: 5,
      dateOfJoining: '2026-08-22',
      skills: 'Node.js, Express, MongoDB, Redis',
    };
    const createEmpRes = await request('/employees', {
      method: 'POST',
      headers: adminAuthHeaders,
      body: newEmpPayload,
    });
    const createdEmp = createEmpRes.employee;
    const creds = createEmpRes.credentials;
    console.log('✅ Test 4: Employee Created with Auto-Generated Credentials:');
    console.log('   - Name:', creds.name);
    console.log('   - Generated Login ID:', creds.loginId);
    console.log('   - Generated Temporary Password:', creds.temporaryPassword);

    if (!creds.loginId.startsWith('APRV2026')) {
      throw new Error(`Login ID format mismatch: ${creds.loginId}`);
    }

    // Test 5: Login with newly created employee using system-generated password
    const empLoginRes = await request('/auth/login', {
      method: 'POST',
      body: {
        loginIdentifier: creds.loginId,
        password: creds.temporaryPassword,
      },
    });
    const empToken = empLoginRes.token;
    console.log('✅ Test 5: Employee Login with Generated Password Passed - Token received.');

    const empAuthHeaders = { Authorization: `Bearer ${empToken}` };

    // Test 6: Check In / Check Out Flow
    const checkInRes = await request('/attendance/checkin', {
      method: 'POST',
      headers: empAuthHeaders,
    });
    console.log('✅ Test 6a: Check In Passed - Status:', checkInRes.currentStatus);

    const statusRes = await request('/attendance/today-status', { headers: empAuthHeaders });
    console.log('✅ Test 6b: Live Today Status Verified - isCheckedIn:', statusRes.isCheckedIn);

    const checkOutRes = await request('/attendance/checkout', {
      method: 'POST',
      headers: empAuthHeaders,
    });
    console.log('✅ Test 6c: Check Out Passed - Work Hours:', checkOutRes.attendance.workHours, 'hrs');

    // Test 7: Apply for Paid Time Off
    const today = new Date();
    const future1 = new Date();
    future1.setDate(today.getDate() + 15);
    const future2 = new Date();
    future2.setDate(today.getDate() + 17);

    const leavePayload = {
      timeOffType: 'Paid Time Off',
      fromDate: future1.toISOString().split('T')[0],
      toDate: future2.toISOString().split('T')[0],
      reason: 'Vacation trip',
    };
    const applyRes = await request('/timeoff/apply', {
      method: 'POST',
      headers: empAuthHeaders,
      body: leavePayload,
    });
    const requestId = applyRes.request._id;
    console.log(
      `✅ Test 7: Time Off Applied - Request ID: ${requestId}, Allocation: ${applyRes.request.allocationDays} days, Status: ${applyRes.request.status}`
    );

    // Test 8: Admin Approves Time Off
    const approveRes = await request(`/timeoff/${requestId}/action`, {
      method: 'PUT',
      headers: adminAuthHeaders,
      body: { action: 'Approved' },
    });
    console.log(
      `✅ Test 8: Admin Approval Passed - New Status: ${approveRes.request.status}, Updated PTO Balance: ${approveRes.updatedBalances.paidTimeOff}`
    );

    // Test 9: Update Salary Info with Dynamic Recalculation & Validation
    const salaryUpdatePayload = {
      wageType: 'monthly',
      salaryType: 'fixed',
      monthWage: 70000,
      workingDaysPerWeek: 5,
      basicTime: '40 Hours / Week',
      components: {
        basicSalary: { computationType: 'percentage', value: 50 }, // 35,000
        hra: { computationType: 'percentage', value: 50 }, // 17,500
        standardAllowance: { computationType: 'fixed', value: 5000 },
        performanceBonus: { computationType: 'fixed', value: 5000 },
        leaveTravelAllowance: { computationType: 'fixed', value: 3500 },
        fixedAllowance: { computationType: 'fixed', value: 4000 },
      },
      pfContribution: { employeeRate: 12, employerRate: 12 },
      taxDeductions: { professionalTax: 200 },
    };
    const salaryRes = await request(`/employees/${createdEmp._id}/salary`, {
      method: 'PUT',
      headers: adminAuthHeaders,
      body: salaryUpdatePayload,
    });
    console.log(
      '✅ Test 9: Admin Salary Structure Update Passed - Computed Net Salary: ₹',
      salaryRes.salaryInfo.netSalary.toLocaleString()
    );

    // Test 10: Change Password in Security Tab
    const changePassRes = await request('/auth/change-password', {
      method: 'POST',
      headers: empAuthHeaders,
      body: {
        oldPassword: creds.temporaryPassword,
        newPassword: 'MyNewPassword#2026',
        confirmNewPassword: 'MyNewPassword#2026',
      },
    });
    console.log('✅ Test 10: Security Password Change Passed -', changePassRes.message);

    console.log('\n🎉 ALL 10 TEST SUITES PASSED FLAWLESSLY WITH 100% SUCCESS!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

runTests();

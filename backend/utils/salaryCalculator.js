/**
 * Calculates complete salary breakdown from wage and component definitions
 */
export function calculateSalaryBreakdown(salaryData) {
  const monthWage = Number(salaryData.monthWage) || 0;
  const yearlyWage = monthWage * 12;

  const rawComp = salaryData.components || {};

  // 1. Basic Salary calculation (default 50% of month wage)
  const basicConfig = rawComp.basicSalary || { computationType: 'percentage', value: 50 };
  let basicSalary = 0;
  if (basicConfig.computationType === 'percentage') {
    basicSalary = (monthWage * (Number(basicConfig.value) || 0)) / 100;
  } else {
    basicSalary = Number(basicConfig.value) || 0;
  }
  basicSalary = Math.round(basicSalary);

  // 2. HRA calculation (default 50% of Basic Salary)
  const hraConfig = rawComp.hra || { computationType: 'percentage', value: 50 };
  let hra = 0;
  if (hraConfig.computationType === 'percentage') {
    hra = (basicSalary * (Number(hraConfig.value) || 0)) / 100;
  } else {
    hra = Number(hraConfig.value) || 0;
  }
  hra = Math.round(hra);

  // 3. Standard Allowance
  const stdConfig = rawComp.standardAllowance || { computationType: 'fixed', value: 4166 };
  let standardAllowance = 0;
  if (stdConfig.computationType === 'percentage') {
    standardAllowance = (monthWage * (Number(stdConfig.value) || 0)) / 100;
  } else {
    standardAllowance = Number(stdConfig.value) || 0;
  }
  standardAllowance = Math.round(standardAllowance);

  // 4. Performance Bonus
  const bonusConfig = rawComp.performanceBonus || { computationType: 'fixed', value: 3334 };
  let performanceBonus = 0;
  if (bonusConfig.computationType === 'percentage') {
    performanceBonus = (monthWage * (Number(bonusConfig.value) || 0)) / 100;
  } else {
    performanceBonus = Number(bonusConfig.value) || 0;
  }
  performanceBonus = Math.round(performanceBonus);

  // 5. Leave Travel Allowance (LTA)
  const ltaConfig = rawComp.leaveTravelAllowance || { computationType: 'fixed', value: 2500 };
  let leaveTravelAllowance = 0;
  if (ltaConfig.computationType === 'percentage') {
    leaveTravelAllowance = (monthWage * (Number(ltaConfig.value) || 0)) / 100;
  } else {
    leaveTravelAllowance = Number(ltaConfig.value) || 0;
  }
  leaveTravelAllowance = Math.round(leaveTravelAllowance);

  // 6. Fixed Allowance (Remaining balance or defined)
  const fixedConfig = rawComp.fixedAllowance || { computationType: 'fixed', value: 2500 };
  let fixedAllowance = 0;
  if (fixedConfig.computationType === 'percentage') {
    fixedAllowance = (monthWage * (Number(fixedConfig.value) || 0)) / 100;
  } else {
    fixedAllowance = Number(fixedConfig.value) || 0;
  }
  fixedAllowance = Math.round(fixedAllowance);

  // Sum of components
  const sumOfComponents = basicSalary + hra + standardAllowance + performanceBonus + leaveTravelAllowance + fixedAllowance;

  // PF Contribution (configurable rate, default 12% of basic)
  const pfData = salaryData.pfContribution || {};
  const employeePfRate = pfData.employeeRate !== undefined ? Number(pfData.employeeRate) : 12;
  const employerPfRate = pfData.employerRate !== undefined ? Number(pfData.employerRate) : 12;

  const employeePfAmount = Math.round((basicSalary * employeePfRate) / 100);
  const employerPfAmount = Math.round((basicSalary * employerPfRate) / 100);

  // Tax Deductions (Professional Tax configurable, default 200)
  const taxData = salaryData.taxDeductions || {};
  const professionalTax = taxData.professionalTax !== undefined ? Number(taxData.professionalTax) : 200;

  // Net Salary = Total Monthly Wage (or sum of components) - Employee PF - Professional Tax
  const netSalary = Math.max(0, sumOfComponents - employeePfAmount - professionalTax);

  return {
    wageType: salaryData.wageType || 'monthly',
    salaryType: salaryData.salaryType || 'fixed',
    monthWage,
    yearlyWage,
    workingDaysPerWeek: Number(salaryData.workingDaysPerWeek) || 5,
    basicTime: salaryData.basicTime || '40 Hours / Week',
    components: {
      basicSalary: {
        computationType: basicConfig.computationType || 'percentage',
        value: Number(basicConfig.value) || 50,
        calculatedAmount: basicSalary,
      },
      hra: {
        computationType: hraConfig.computationType || 'percentage',
        value: Number(hraConfig.value) || 50,
        calculatedAmount: hra,
      },
      standardAllowance: {
        computationType: stdConfig.computationType || 'fixed',
        value: Number(stdConfig.value) || standardAllowance,
        calculatedAmount: standardAllowance,
      },
      performanceBonus: {
        computationType: bonusConfig.computationType || 'fixed',
        value: Number(bonusConfig.value) || performanceBonus,
        calculatedAmount: performanceBonus,
      },
      leaveTravelAllowance: {
        computationType: ltaConfig.computationType || 'fixed',
        value: Number(ltaConfig.value) || leaveTravelAllowance,
        calculatedAmount: leaveTravelAllowance,
      },
      fixedAllowance: {
        computationType: fixedConfig.computationType || 'fixed',
        value: Number(fixedConfig.value) || fixedAllowance,
        calculatedAmount: fixedAllowance,
      },
    },
    sumOfComponents,
    isExceedingWage: sumOfComponents > monthWage,
    pfContribution: {
      employeeRate: employeePfRate,
      employerRate: employerPfRate,
      employeeAmount: employeePfAmount,
      employerAmount: employerPfAmount,
    },
    taxDeductions: {
      professionalTax,
    },
    netSalary,
  };
}

import User from '../models/User.js';

/**
 * Extracts initials from employee's full name.
 * Takes the first letter of the first word and first letter of the second word (or first two letters if single word).
 */
export function getNameCode(fullName) {
  if (!fullName) return 'EM';
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = parts[0].charAt(0).toUpperCase();
    const last = parts[parts.length - 1].charAt(0).toUpperCase();
    return `${first}${last}`;
  } else if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].substring(0, 2).toUpperCase();
  } else if (parts.length === 1) {
    return (parts[0].charAt(0) + 'X').toUpperCase();
  }
  return 'EM';
}

/**
 * Extracts first two letters of company name.
 */
export function getCompanyCode(companyName) {
  if (!companyName) return 'CO';
  const clean = companyName.replace(/[^a-zA-Z0-9]/g, '');
  if (clean.length >= 2) {
    return clean.substring(0, 2).toUpperCase();
  }
  return (clean.charAt(0) + 'X').toUpperCase();
}

/**
 * Generates next unique Login ID for a company and employee.
 * Format: [CompanyCode2][NameCode2][Year4][Serial4]
 * Example: OCJD20250001
 */
export async function generateLoginId(companyId, companyName, employeeName, joiningYear) {
  const compCode = getCompanyCode(companyName);
  const nameCode = getNameCode(employeeName);
  const year = joiningYear || new Date().getFullYear();

  // Find count of users in this company joining this year to determine serial
  const countThisYear = await User.countDocuments({
    companyId,
    joiningYear: year,
  });

  const nextSerial = countThisYear + 1;
  const serialStr = String(nextSerial).padStart(4, '0');

  let generatedId = `${compCode}${nameCode}${year}${serialStr}`;

  // Double check uniqueness just in case
  let exists = await User.findOne({ loginId: generatedId });
  let counter = nextSerial;
  while (exists) {
    counter++;
    generatedId = `${compCode}${nameCode}${year}${String(counter).padStart(4, '0')}`;
    exists = await User.findOne({ loginId: generatedId });
  }

  return {
    loginId: generatedId,
    serialNumber: counter,
    joiningYear: year,
  };
}

/**
 * Generates a clean, secure initial system password for new employee accounts.
 * Example: "Pass#7482"
 */
export function generateSystemPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const nums = '23456789';
  const specials = '@#$%&*!';

  const prefix = 'Pass';
  const special = specials.charAt(Math.floor(Math.random() * specials.length));
  const num1 = nums.charAt(Math.floor(Math.random() * nums.length));
  const num2 = nums.charAt(Math.floor(Math.random() * nums.length));
  const num3 = nums.charAt(Math.floor(Math.random() * nums.length));
  const num4 = nums.charAt(Math.floor(Math.random() * nums.length));

  return `${prefix}${special}${num1}${num2}${num3}${num4}`;
}

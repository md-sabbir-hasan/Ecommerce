// src/utils/bdPhone.js — Bangladesh mobile number normalization and validation

/**
 * Normalizes a Bangladesh mobile number to 11-digit local format (01XXXXXXXXX).
 * Accepts: 01XXXXXXXXX, +8801XXXXXXXXX, 8801XXXXXXXXX (with optional spaces/dashes).
 */
export function normalizeBdPhone(rawPhone) {
  if (typeof rawPhone !== 'string') return '';
  let digits = rawPhone.replace(/[\s\-()]/g, '');

  if (digits.startsWith('+880')) {
    digits = '0' + digits.slice(4);
  } else if (digits.startsWith('880')) {
    digits = '0' + digits.slice(3);
  }

  return digits;
}

/**
 * Validates normalized Bangladesh mobile numbers: 01[3-9] followed by 8 digits.
 */
export function isValidBdPhone(rawPhone) {
  const normalized = normalizeBdPhone(rawPhone);
  return /^01[3-9]\d{8}$/.test(normalized);
}

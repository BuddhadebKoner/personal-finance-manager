import { AppError } from '../utils/response.utils.js';
import { isValidObjectId } from '../utils/objectid.utils.js';
import { isValidDate } from '../utils/date.utils.js';

export function requireFields(data, fields) {
  for (const f of fields) {
    if (data[f] === undefined || data[f] === null || data[f] === '') {
      throw new AppError(`${f} is required`, 400);
    }
  }
}

export function validateObjectId(id, label = 'id') {
  if (!isValidObjectId(id)) throw new AppError(`Invalid ${label}`, 400);
  return id;
}

export function validateEnum(value, allowed, label) {
  if (!allowed.includes(value))
    throw new AppError(`${label} must be one of: ${allowed.join(', ')}`, 400);
  return value;
}

export function validatePositiveAmount(value, label = 'amount') {
  const n = parseFloat(value);
  if (isNaN(n) || n < 0) throw new AppError(`${label} must be a non-negative number`, 400);
  return n;
}

export function validateAmount(value, allowNegative = false, label = 'amount') {
  const n = parseFloat(value);
  if (isNaN(n)) throw new AppError(`${label} must be a number`, 400);
  if (!allowNegative && n < 0) throw new AppError(`${label} cannot be negative`, 400);
  return n;
}

export function validateDate(value, label = 'date') {
  if (!isValidDate(value)) throw new AppError(`Invalid ${label}`, 400);
  return new Date(value);
}

export function validateLocalDate(value, label = 'date') {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new AppError(`${label} must be YYYY-MM-DD`, 400);
  }
  const [year, month, day] = value.split('-').map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return value;
}

export function validateOptionalDate(value, label = 'date') {
  if (!value) return null;
  return validateDate(value, label);
}

export function validateMonthYear(query) {
  const month = parseInt(query.month);
  const year = parseInt(query.year);
  if (isNaN(month) || month < 1 || month > 12) throw new AppError('Invalid month (1-12)', 400);
  if (isNaN(year) || year < 2000 || year > 2100) throw new AppError('Invalid year', 400);
  return { month, year };
}

export function validatePagination(query) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

export function sanitizeString(str, maxLen = 500) {
  if (typeof str !== 'string') return str;
  return str.trim().slice(0, maxLen);
}

export function sanitizeObject(obj) {
  if (typeof obj !== 'object' || obj === null) return obj;
  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    if (!k.startsWith('$') && !k.includes('.')) {
      result[k] = typeof v === 'object' ? sanitizeObject(v) : v;
    }
  }
  return result;
}

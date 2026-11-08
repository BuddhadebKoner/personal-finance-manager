export const DEFAULT_FINANCIAL_TIMEZONE = 'Asia/Kolkata';
const TIMEZONE_OFFSETS = {
  UTC: 0,
  [DEFAULT_FINANCIAL_TIMEZONE]: 330,
};

function timezoneOffsetMinutes(timezone = DEFAULT_FINANCIAL_TIMEZONE) {
  return TIMEZONE_OFFSETS[timezone] ?? TIMEZONE_OFFSETS[DEFAULT_FINANCIAL_TIMEZONE];
}

function parseLocalDateParts(value, label = 'date') {
  if (value instanceof Date) {
    return {
      year: value.getUTCFullYear(),
      month: value.getUTCMonth() + 1,
      day: value.getUTCDate(),
    };
  }

  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`Invalid ${label}`);
  }

  const [year, month, day] = value.split('-').map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    throw new Error(`Invalid ${label}`);
  }

  return { year, month, day };
}

export function formatLocalDate(value, timezone = DEFAULT_FINANCIAL_TIMEZONE) {
  const offsetMs = timezoneOffsetMinutes(timezone) * 60 * 1000;
  return new Date(new Date(value).getTime() + offsetMs).toISOString().slice(0, 10);
}

export function addLocalDays(value, days, timezone = DEFAULT_FINANCIAL_TIMEZONE) {
  const { year, month, day } = parseLocalDateParts(value);
  const shiftedUtcMidnight = new Date(Date.UTC(year, month - 1, day + days));
  return formatLocalDate(shiftedUtcMidnight, 'UTC');
}

export function addLocalMonths(value, months) {
  const { year, month, day } = parseLocalDateParts(value);
  const targetIndex = month - 1 + months;
  const targetYear = year + Math.floor(targetIndex / 12);
  const targetMonth = ((targetIndex % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, lastDay);
  return `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

export function localDateToUtcStart(value, timezone = DEFAULT_FINANCIAL_TIMEZONE) {
  const { year, month, day } = parseLocalDateParts(value);
  const offsetMs = timezoneOffsetMinutes(timezone) * 60 * 1000;
  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0) - offsetMs);
}

export function getFinancialPeriodBoundaries(startDate, endDate, timezone = DEFAULT_FINANCIAL_TIMEZONE) {
  const periodStartDate = formatLocalDate(localDateToUtcStart(startDate, timezone), timezone);
  const scheduledEndDate = formatLocalDate(localDateToUtcStart(endDate, timezone), timezone);
  if (scheduledEndDate < periodStartDate) throw new Error('Period end date must be after start date');

  const endExclusiveDate = addLocalDays(scheduledEndDate, 1, timezone);
  return {
    timezone,
    periodStartDate,
    scheduledEndDate,
    effectiveEndDate: scheduledEndDate,
    periodStartUtc: localDateToUtcStart(periodStartDate, timezone),
    scheduledEndExclusiveUtc: localDateToUtcStart(endExclusiveDate, timezone),
    effectiveEndExclusiveUtc: localDateToUtcStart(endExclusiveDate, timezone),
  };
}

export function getMonthLocalPeriod(month, year, timezone = DEFAULT_FINANCIAL_TIMEZONE) {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  return getFinancialPeriodBoundaries(startDate, endDate, timezone);
}

export function getDateRangeMatch(start, endExclusive) {
  return { $gte: start, $lt: endExclusive };
}

export function getMonthBoundaries(month, year) {
  // month is 1-based
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
  return { start, end };
}

export function getYearBoundaries(year) {
  return {
    start: new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0)),
    end: new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999)),
  };
}

export function getDayBoundaries(date = new Date()) {
  const d = new Date(date);
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
  return { start, end };
}

export function getWeekBoundaries(date = new Date()) {
  const d = new Date(date);
  const day = d.getUTCDay(); // 0=Sun
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() + mondayOffset);
  monday.setUTCHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  sunday.setUTCHours(23, 59, 59, 999);
  return { start: monday, end: sunday };
}

export function getCurrentMonth() {
  const now = new Date();
  return { month: now.getUTCMonth() + 1, year: now.getUTCFullYear() };
}

export function formatMonthKey(month, year) {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function parseMonthKey(key) {
  const [year, month] = key.split('-').map(Number);
  return { month, year };
}

export function addMonths(date, n) {
  const d = new Date(date);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d;
}

export function isValidDate(value) {
  if (!value) return false;
  const d = new Date(value);
  return d instanceof Date && !isNaN(d.getTime());
}

export function normalizeDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

export function monthsAgo(n) {
  const { month, year } = getCurrentMonth();
  let m = month - n;
  let y = year;
  while (m <= 0) { m += 12; y--; }
  return { month: m, year: y };
}

export function getLast3Months() {
  const result = [];
  for (let i = 1; i <= 3; i++) result.push(monthsAgo(i));
  return result;
}

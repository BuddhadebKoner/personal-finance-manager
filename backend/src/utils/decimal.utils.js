/**
 * All monetary values are stored as integer paise (1 INR = 100 paise).
 * This avoids floating-point precision issues for typical amounts.
 * Max safe integer (2^53-1) supports ~90 trillion rupees — sufficient.
 */

export function toPaise(rupees) {
  if (rupees === null || rupees === undefined || rupees === '') return 0;
  return Math.round(parseFloat(rupees) * 100);
}

export function toRupees(paise) {
  if (paise === null || paise === undefined) return 0;
  return Math.round(Number(paise)) / 100;
}

// Shorter aliases used throughout services
export const p = toPaise;
export const r = toRupees;

export function addPaise(...values) {
  return values.reduce((sum, v) => sum + Math.round(Number(v) || 0), 0);
}

export function percentage(part, total, decimals = 2) {
  if (!total || total === 0) return 0;
  return parseFloat(((part / total) * 100).toFixed(decimals));
}

export function formatINR(paiseAmount) {
  const rupees = toRupees(paiseAmount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(rupees);
}

export function validateAmount(value, allowNegative = false) {
  const n = parseFloat(value);
  if (isNaN(n)) return null;
  if (!allowNegative && n < 0) return null;
  return n;
}
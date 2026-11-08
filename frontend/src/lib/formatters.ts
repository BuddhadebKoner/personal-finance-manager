import type { UnknownRecord } from "@/types/api.types";

export function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" ? (value as UnknownRecord) : {};
}

export function toNumber(value: unknown, fallback = 0) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

export function toStringValue(value: unknown, fallback = "") {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return fallback;
}

export function toId(value: unknown) {
  const record = asRecord(value);
  return toStringValue(record._id ?? record.id ?? value, "");
}

export function getRecord(value: unknown, key: string) {
  return asRecord(asRecord(value)[key]);
}

export function getArray<T = unknown>(value: unknown, key: string): T[] {
  const target = asRecord(value)[key];
  return Array.isArray(target) ? (target as T[]) : [];
}

export function getNumber(value: unknown, path: string, fallback = 0) {
  const keys = path.split(".");
  let cursor: unknown = value;

  for (const key of keys) {
    cursor = asRecord(cursor)[key];
  }

  return toNumber(cursor, fallback);
}

export function getString(value: unknown, path: string, fallback = "") {
  const keys = path.split(".");
  let cursor: unknown = value;

  for (const key of keys) {
    cursor = asRecord(cursor)[key];
  }

  return toStringValue(cursor, fallback);
}

export function formatCurrency(value: unknown) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(toNumber(value));
}

export function formatAccountOptionLabel(account: UnknownRecord) {
  const name = getString(account, "name", "Account");
  const balance = asRecord(account).currentBalance ?? asRecord(account).openingBalance ?? 0;

  return `${name} - ${formatCurrency(balance)}`;
}

export function formatNumber(value: unknown) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(toNumber(value));
}

export function formatPercent(value: unknown) {
  return `${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 1,
  }).format(toNumber(value))}%`;
}

export function formatDate(value: unknown) {
  const raw = toStringValue(value);
  if (!raw) return "No date";

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function currentMonthYear() {
  const date = new Date();
  return {
    month: date.getMonth() + 1,
    year: date.getFullYear(),
  };
}

export function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export function dateInputValue(value: unknown) {
  const raw = toStringValue(value);
  if (!raw) return "";

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw.slice(0, 10);

  return date.toISOString().slice(0, 10);
}

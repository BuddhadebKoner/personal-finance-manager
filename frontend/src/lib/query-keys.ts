import type { QueryParams } from "@/types/api.types";

const params = (value?: QueryParams) => value ?? {};

export const queryKeys = {
  health: {
    all: ["health"] as const,
    live: () => ["health", "live"] as const,
    ready: () => ["health", "ready"] as const,
  },
  auth: {
    all: ["auth"] as const,
    me: () => ["auth", "me"] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    overview: (value?: QueryParams) => ["dashboard", "overview", params(value)] as const,
    cashFlow: (value?: QueryParams) => ["dashboard", "cash-flow", params(value)] as const,
    budgetSummary: (value?: QueryParams) =>
      ["dashboard", "budget-summary", params(value)] as const,
    incomeExpense: (value?: QueryParams) =>
      ["dashboard", "income-expense", params(value)] as const,
    categoryBreakdown: (value?: QueryParams) =>
      ["dashboard", "category-breakdown", params(value)] as const,
    netWorth: (value?: QueryParams) => ["dashboard", "net-worth", params(value)] as const,
    financialPeriod: (value?: QueryParams) =>
      ["dashboard", "financial-period", params(value)] as const,
    financialHealth: (value?: QueryParams) =>
      ["dashboard", "financial-health", params(value)] as const,
  },
  calendar: {
    all: ["calendar"] as const,
    month: (value?: QueryParams) => ["calendar", "month", params(value)] as const,
    day: (value?: QueryParams) => ["calendar", "day", params(value)] as const,
  },
  accounts: {
    all: ["accounts"] as const,
    lists: () => ["accounts", "list"] as const,
    list: (value?: QueryParams) => ["accounts", "list", params(value)] as const,
    detail: (id: string) => ["accounts", "detail", id] as const,
    transactions: (id: string, value?: QueryParams) =>
      ["accounts", "transactions", id, params(value)] as const,
  },
  categories: {
    all: ["categories"] as const,
    lists: () => ["categories", "list"] as const,
    list: (value?: QueryParams) => ["categories", "list", params(value)] as const,
    tree: (value?: QueryParams) => ["categories", "tree", params(value)] as const,
    detail: (id: string) => ["categories", "detail", id] as const,
  },
  transactions: {
    all: ["transactions"] as const,
    lists: () => ["transactions", "list"] as const,
    list: (value?: QueryParams) => ["transactions", "list", params(value)] as const,
    detail: (id: string) => ["transactions", "detail", id] as const,
    summary: (value?: QueryParams) => ["transactions", "summary", params(value)] as const,
  },
  budgets: {
    all: ["budgets"] as const,
    lists: () => ["budgets", "list"] as const,
    list: (value?: QueryParams) => ["budgets", "list", params(value)] as const,
    active: () => ["budgets", "active"] as const,
    detail: (id: string) => ["budgets", "detail", id] as const,
    performance: (id: string, value?: QueryParams) =>
      ["budgets", "performance", id, params(value)] as const,
    carryForwardPreview: (id: string, value?: QueryParams) =>
      ["budgets", "carry-forward-preview", id, params(value)] as const,
    nextPreview: (value?: QueryParams) => ["budgets", "next-preview", params(value)] as const,
    allocations: (id: string) => ["budgets", "allocations", id] as const,
    forecast: (id: string, value?: QueryParams) =>
      ["budgets", "forecast", id, params(value)] as const,
  },
  budgetTemplates: {
    all: ["budget-templates"] as const,
    lists: () => ["budget-templates", "list"] as const,
    list: (value?: QueryParams) => ["budget-templates", "list", params(value)] as const,
    detail: (id: string) => ["budget-templates", "detail", id] as const,
  },
  loans: {
    all: ["loans"] as const,
    lists: () => ["loans", "list"] as const,
    list: (value?: QueryParams) => ["loans", "list", params(value)] as const,
    detail: (id: string) => ["loans", "detail", id] as const,
    transactions: (id: string, value?: QueryParams) =>
      ["loans", "transactions", id, params(value)] as const,
    summary: (id: string, value?: QueryParams) =>
      ["loans", "summary", id, params(value)] as const,
    amortization: (id: string, value?: QueryParams) =>
      ["loans", "amortization", id, params(value)] as const,
  },
  investments: {
    all: ["investments"] as const,
    lists: () => ["investments", "list"] as const,
    list: (value?: QueryParams) => ["investments", "list", params(value)] as const,
    detail: (id: string) => ["investments", "detail", id] as const,
    summary: (value?: QueryParams) => ["investments", "summary", params(value)] as const,
    transactions: (id: string, value?: QueryParams) =>
      ["investments", "transactions", id, params(value)] as const,
  },
  goals: {
    all: ["goals"] as const,
    lists: () => ["goals", "list"] as const,
    list: (value?: QueryParams) => ["goals", "list", params(value)] as const,
    detail: (id: string) => ["goals", "detail", id] as const,
    progress: (id: string, value?: QueryParams) =>
      ["goals", "progress", id, params(value)] as const,
    contributions: (id: string, value?: QueryParams) =>
      ["goals", "contributions", id, params(value)] as const,
  },
  recurring: {
    all: ["recurring"] as const,
    lists: () => ["recurring", "list"] as const,
    list: (value?: QueryParams) => ["recurring", "list", params(value)] as const,
    detail: (id: string) => ["recurring", "detail", id] as const,
  },
  reports: {
    all: ["reports"] as const,
    daily: (value?: QueryParams) => ["reports", "daily", params(value)] as const,
    monthly: (value?: QueryParams) => ["reports", "monthly", params(value)] as const,
    yearly: (value?: QueryParams) => ["reports", "yearly", params(value)] as const,
    category: (value?: QueryParams) => ["reports", "category", params(value)] as const,
    cashFlow: (value?: QueryParams) => ["reports", "cash-flow", params(value)] as const,
    loan: (value?: QueryParams) => ["reports", "loan", params(value)] as const,
    investments: (value?: QueryParams) =>
      ["reports", "investments", params(value)] as const,
    netWorth: (value?: QueryParams) => ["reports", "net-worth", params(value)] as const,
    history: (value?: QueryParams) => ["reports", "history", params(value)] as const,
  },
  exports: {
    all: ["exports"] as const,
    transactions: (value?: QueryParams) =>
      ["exports", "transactions", params(value)] as const,
    budgets: (value?: QueryParams) => ["exports", "budgets", params(value)] as const,
    monthlyReport: (value?: QueryParams) =>
      ["exports", "monthly-report", params(value)] as const,
    yearlyReport: (value?: QueryParams) =>
      ["exports", "yearly-report", params(value)] as const,
  },
  system: {
    all: ["system"] as const,
    status: () => ["system", "status"] as const,
    cache: () => ["system", "cache"] as const,
    auditLogs: (value?: QueryParams) => ["system", "audit-logs", params(value)] as const,
  },
};

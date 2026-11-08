const byId = (base: string, id: string) => `${base}/${encodeURIComponent(id)}`;

export const apiEndpoints = {
  health: {
    live: "/health",
    ready: "/health/ready",
  },
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    me: "/auth/me",
  },
  dashboard: {
    overview: "/dashboard/overview",
    cashFlow: "/dashboard/cash-flow",
    budgetSummary: "/dashboard/budget-summary",
    incomeExpense: "/dashboard/income-expense",
    categoryBreakdown: "/dashboard/category-breakdown",
    netWorth: "/dashboard/net-worth",
    financialHealth: "/dashboard/financial-health",
  },
  calendar: {
    month: "/calendar/month",
    day: "/calendar/day",
  },
  accounts: {
    list: "/accounts",
    detail: (id: string) => byId("/accounts", id),
    transactions: (id: string) => `${byId("/accounts", id)}/transactions`,
  },
  categories: {
    list: "/categories",
    tree: "/categories/tree",
    detail: (id: string) => byId("/categories", id),
  },
  transactions: {
    list: "/transactions",
    summary: "/transactions/summary",
    bulk: "/transactions/bulk",
    detail: (id: string) => byId("/transactions", id),
  },
  budgets: {
    list: "/budgets",
    resetMonth: "/budgets/reset-month",
    carryForward: "/budgets/carry-forward",
    detail: (id: string) => byId("/budgets", id),
    performance: (id: string) => `${byId("/budgets", id)}/performance`,
    allocations: (id: string) => `${byId("/budgets", id)}/allocations`,
    allocation: (id: string, allocationId: string) =>
      `${byId("/budgets", id)}/allocations/${encodeURIComponent(allocationId)}`,
    close: (id: string) => `${byId("/budgets", id)}/close`,
    forecast: (id: string) => `${byId("/budgets", id)}/forecast`,
  },
  budgetTemplates: {
    list: "/budget-templates",
    detail: (id: string) => byId("/budget-templates", id),
    apply: (id: string) => `${byId("/budget-templates", id)}/apply`,
  },
  loans: {
    list: "/loans",
    detail: (id: string) => byId("/loans", id),
    transactions: (id: string) => `${byId("/loans", id)}/transactions`,
    summary: (id: string) => `${byId("/loans", id)}/summary`,
    amortization: (id: string) => `${byId("/loans", id)}/amortization`,
  },
  investments: {
    list: "/investments",
    summary: "/investments/summary",
    detail: (id: string) => byId("/investments", id),
    transactions: (id: string) => `${byId("/investments", id)}/transactions`,
  },
  goals: {
    list: "/goals",
    detail: (id: string) => byId("/goals", id),
    contributions: (id: string) => `${byId("/goals", id)}/contributions`,
    progress: (id: string) => `${byId("/goals", id)}/progress`,
  },
  recurring: {
    list: "/recurring",
    detail: (id: string) => byId("/recurring", id),
    execute: (id: string) => `${byId("/recurring", id)}/execute`,
  },
  reports: {
    daily: "/reports/daily",
    monthly: "/reports/monthly",
    yearly: "/reports/yearly",
    category: "/reports/category",
    cashFlow: "/reports/cash-flow",
    loan: "/reports/loan",
    investments: "/reports/investments",
    netWorth: "/reports/net-worth",
    history: "/reports/history",
  },
  exports: {
    transactions: "/exports/transactions",
    budgets: "/exports/budgets",
    monthlyReport: "/exports/monthly-report",
    yearlyReport: "/exports/yearly-report",
  },
  system: {
    status: "/system/status",
    cache: "/system/cache",
    auditLogs: "/system/audit-logs",
  },
} as const;

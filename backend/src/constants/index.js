export const CATEGORY_TYPES = ['income', 'expense', 'savings', 'investment', 'debt', 'transfer'];

export const TRANSACTION_TYPES = [
  'income',
  'expense',
  'transfer',
  'savings',
  'investment',
  'loan-payment',
  'loan-disbursement',
];

export const ACCOUNT_TYPES = ['savings', 'current', 'salary', 'cash', 'wallet', 'other'];

export const PAYMENT_METHODS = ['upi', 'cash', 'card', 'netbanking', 'cheque', 'other'];

export const LOAN_TYPES = ['education', 'home', 'personal', 'vehicle', 'business', 'other'];

export const INTEREST_TYPES = ['fixed', 'floating'];

export const LOAN_TRANSACTION_TYPES = [
  'disbursement',
  'interest-charged',
  'interest-paid',
  'principal-repayment',
  'prepayment',
  'fee',
  'balance-adjustment',
  'moratorium-interest',
  'capitalization',
];

export const INVESTMENT_TYPES = ['mutual-fund', 'sip', 'stocks', 'fd', 'ppf', 'nps', 'other'];

export const INVESTMENT_TRANSACTION_TYPES = [
  'purchase',
  'redemption',
  'dividend',
  'valuation-update',
  'sip-installment',
];

export const GOAL_TRANSACTION_TYPES = ['contribution', 'withdrawal'];

export const RECURRING_FREQUENCIES = ['daily', 'weekly', 'monthly', 'yearly'];

export const ROLLOVER_MODES = ['none', 'positive', 'full'];

export const BUDGET_STATUSES = ['draft', 'active', 'closed'];

export const RECORD_STATUSES = ['active', 'archived'];

export const GOAL_STATUSES = ['active', 'completed', 'paused', 'cancelled'];

export const BUDGET_THRESHOLDS = {
  NORMAL: 50,
  MONITOR: 80,
  NEAR_LIMIT: 100,
};

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

export const AUDIT_OPERATIONS = ['create', 'update', 'delete', 'archive', 'close', 'apply'];

export const CACHE_KEYS = {
  ACCOUNTS: (uid) => `accounts:${uid}`,
  CATEGORIES: (uid) => `categories:${uid}`,
  CATEGORIES_TREE: (uid) => `categories-tree:${uid}`,
  DASHBOARD: (uid, m, y) => `dashboard:${uid}:${m}:${y}`,
  DASHBOARD_HEALTH: (uid, m, y) => `dashboard-health:${uid}:${m}:${y}`,
  CALENDAR_MONTH: (uid, m, y) => `calendar-month:${uid}:${m}:${y}`,
  CALENDAR_DAY: (uid, date) => `calendar-day:${uid}:${date}`,
  BUDGET: (uid, m, y) => `budget:${uid}:${m}:${y}`,
  NET_WORTH: (uid) => `net-worth:${uid}`,
};


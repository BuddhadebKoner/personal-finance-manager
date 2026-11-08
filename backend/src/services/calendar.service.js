import { AccountModel } from '../models/account.model.js';
import { BudgetModel } from '../models/budget.model.js';
import { CategoryModel } from '../models/category.model.js';
import { TransactionModel } from '../models/transaction.model.js';
import { BudgetService } from './budget.service.js';
import { CACHE_KEYS } from '../constants/index.js';
import { cache } from '../utils/cache.utils.js';
import { getCurrentMonth, getDayBoundaries, getMonthBoundaries, formatMonthKey } from '../utils/date.utils.js';
import { r } from '../utils/decimal.utils.js';
import { AppError } from '../utils/response.utils.js';
import { validateDate, validateMonthYear } from '../validators/common.validator.js';

const OUTFLOW_TYPES = ['expense', 'savings', 'investment', 'loan-payment'];

function periodFromQuery(query = {}) {
  if (query.month || query.year) return validateMonthYear(query);
  return getCurrentMonth();
}

function emptyTotals() {
  return {
    income: 0,
    expense: 0,
    savings: 0,
    investment: 0,
    loanPayment: 0,
    outflow: 0,
    net: 0,
  };
}

function addTypeTotal(totals, type, amount) {
  if (type === 'income') totals.income += amount;
  if (type === 'expense') totals.expense += amount;
  if (type === 'savings') totals.savings += amount;
  if (type === 'investment') totals.investment += amount;
  if (type === 'loan-payment') totals.loanPayment += amount;
  if (OUTFLOW_TYPES.includes(type)) totals.outflow += amount;
  totals.net = totals.income - totals.outflow;
}

function serializeTotals(totals) {
  return {
    income: r(totals.income),
    expense: r(totals.expense),
    savings: r(totals.savings),
    investment: r(totals.investment),
    loanPayment: r(totals.loanPayment),
    outflow: r(totals.outflow),
    net: r(totals.net),
  };
}

function monthDateString(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function createEmptyDay(year, month, day) {
  return {
    date: monthDateString(year, month, day),
    day,
    weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
    count: 0,
    totals: serializeTotals(emptyTotals()),
  };
}

function normalizeDayRows(rows, month, year) {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const byDate = new Map();
  const monthlyTotals = emptyTotals();
  let transactionCount = 0;

  for (const row of rows) {
    const totals = emptyTotals();
    for (const item of row.totals || []) {
      addTypeTotal(totals, item.type, item.total || 0);
      addTypeTotal(monthlyTotals, item.type, item.total || 0);
    }
    transactionCount += row.count || 0;
    const day = Number(String(row._id).slice(-2));
    byDate.set(row._id, {
      date: row._id,
      day,
      weekday: new Date(`${row._id}T00:00:00.000Z`).getUTCDay(),
      count: row.count || 0,
      totals: serializeTotals(totals),
    });
  }

  const days = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const key = monthDateString(year, month, day);
    days.push(byDate.get(key) || createEmptyDay(year, month, day));
  }

  return { days, monthlyTotals, transactionCount };
}

function entityMaps(accounts, categories) {
  return {
    accounts: new Map(accounts.map((account) => [account._id.toString(), account])),
    categories: new Map(categories.map((category) => [category._id.toString(), category])),
  };
}

function serializeTransaction(transaction, maps) {
  const accountId = transaction.accountId?.toString?.() || transaction.accountId || null;
  const toAccountId = transaction.toAccountId?.toString?.() || transaction.toAccountId || null;
  const categoryId = transaction.categoryId?.toString?.() || transaction.categoryId || null;
  const account = accountId ? maps.accounts.get(accountId) : null;
  const toAccount = toAccountId ? maps.accounts.get(toAccountId) : null;
  const category = categoryId ? maps.categories.get(categoryId) : null;

  return {
    ...transaction,
    _id: transaction._id?.toString?.() || transaction._id,
    accountId,
    toAccountId,
    categoryId,
    amount: r(transaction.amount || 0),
    accountName: account?.name || null,
    toAccountName: toAccount?.name || null,
    categoryName: category?.name || null,
    categoryType: category?.type || null,
  };
}

async function budgetSummary(userId, month, year) {
  const budget = await BudgetModel.findForMonth(userId, month, year);
  if (!budget) return null;

  const performance = await BudgetService.getPerformance(userId, budget._id.toString());
  return {
    budgetId: budget._id.toString(),
    allocated: performance.totals.planned,
    spent: performance.totals.actualSpent,
    remaining: performance.totals.remaining,
    utilization: performance.totals.utilization,
    unallocated: performance.totals.unallocated,
    overAllocated: performance.totals.overAllocated,
  };
}

export const CalendarService = {
  async month(userId, query = {}) {
    const { month, year } = periodFromQuery(query);
    const cacheKey = CACHE_KEYS.CALENDAR_MONTH(userId, month, year);
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    const { start, end } = getMonthBoundaries(month, year);
    const [rows, budget] = await Promise.all([
      TransactionModel.calendarMonthSummary(userId, start, end),
      budgetSummary(userId, month, year),
    ]);
    const { days, monthlyTotals, transactionCount } = normalizeDayRows(rows, month, year);
    const serializedTotals = serializeTotals(monthlyTotals);

    const result = {
      period: {
        month,
        year,
        monthKey: formatMonthKey(month, year),
        startDate: start.toISOString().slice(0, 10),
        endDate: end.toISOString().slice(0, 10),
      },
      stats: {
        ...serializedTotals,
        spend: serializedTotals.expense,
        rollForward: serializedTotals.net,
        transactionCount,
        budget,
      },
      days,
    };

    cache.set(cacheKey, result);
    return result;
  },

  async day(userId, query = {}) {
    if (!query.date) throw new AppError('date is required', 400);
    const date = validateDate(query.date, 'date');
    const dateKey = date.toISOString().slice(0, 10);
    const cacheKey = CACHE_KEYS.CALENDAR_DAY(userId, dateKey);
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    const { start, end } = getDayBoundaries(date);
    const transactions = await TransactionModel.findByDay(userId, start, end);
    const [accounts, categories] = await Promise.all([
      AccountModel.findAllForUser(userId, true),
      CategoryModel.findAllForUser(userId, null, true),
    ]);
    const maps = entityMaps(accounts, categories);
    const totals = emptyTotals();

    for (const transaction of transactions) {
      addTypeTotal(totals, transaction.type, transaction.amount || 0);
    }

    const result = {
      date: dateKey,
      count: transactions.length,
      totals: serializeTotals(totals),
      transactions: transactions.map((transaction) => serializeTransaction(transaction, maps)),
    };

    cache.set(cacheKey, result);
    return result;
  },
};

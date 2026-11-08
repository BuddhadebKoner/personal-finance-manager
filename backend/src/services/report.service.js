import { DashboardService } from './dashboard.service.js';
import { LoanService } from './loan.service.js';
import { InvestmentService } from './investment.service.js';
import { MonthlySnapshotModel } from '../models/monthlySnapshot.model.js';
import { TransactionModel } from '../models/transaction.model.js';
import { r } from '../utils/decimal.utils.js';
import {
  getDayBoundaries,
  getMonthBoundaries,
  getYearBoundaries,
  formatMonthKey,
} from '../utils/date.utils.js';
import { validateDate, validateMonthYear } from '../validators/common.validator.js';

function summarizeTransactions(transactions) {
  const totals = {};
  for (const transaction of transactions) {
    totals[transaction.type] = (totals[transaction.type] || 0) + transaction.amount;
  }
  return Object.fromEntries(Object.entries(totals).map(([type, total]) => [type, r(total)]));
}

export const ReportService = {
  async daily(userId, query = {}) {
    const date = query.date ? validateDate(query.date) : new Date();
    const { start, end } = getDayBoundaries(date);
    const transactions = await TransactionModel.findByDateRange(userId, start, end);
    return { date: start.toISOString().slice(0, 10), totals: summarizeTransactions(transactions), count: transactions.length };
  },

  async monthly(userId, query = {}) {
    const { month, year } = validateMonthYear(query);
    return DashboardService.overview(userId, { month, year });
  },

  async yearly(userId, query = {}) {
    const year = parseInt(query.year, 10);
    const { start, end } = getYearBoundaries(year);
    const transactions = await TransactionModel.findByDateRange(userId, start, end);
    return { year, totals: summarizeTransactions(transactions), count: transactions.length };
  },

  async category(userId, query = {}) {
    const { month, year } = validateMonthYear(query);
    return DashboardService.categoryBreakdown(userId, { month, year });
  },

  async cashFlow(userId, query = {}) {
    const { month, year } = validateMonthYear(query);
    return DashboardService.cashFlow(userId, { month, year });
  },

  async loan(userId, query = {}) {
    if (query.loanId) return LoanService.getSummary(userId, query.loanId);
    return { loans: await LoanService.getAll(userId) };
  },

  async investments(userId) {
    return InvestmentService.getSummary(userId);
  },

  async netWorth(userId) {
    return DashboardService.netWorth(userId);
  },

  async history(userId, query = {}) {
    const limit = Math.min(60, Math.max(1, parseInt(query.limit, 10) || 24));
    const snapshots = await MonthlySnapshotModel.findHistory(userId, limit);
    return snapshots.map((snapshot) => ({
      ...snapshot,
      monthKey: formatMonthKey(snapshot.month, snapshot.year),
    }));
  },

  async range(userId, query = {}) {
    const now = new Date();
    const start = query.from ? validateDate(query.from, 'from') : getMonthBoundaries(now.getUTCMonth() + 1, now.getUTCFullYear()).start;
    const end = query.to ? validateDate(query.to, 'to') : now;
    const transactions = await TransactionModel.findByDateRange(userId, start, end);
    return { from: start, to: end, totals: summarizeTransactions(transactions), count: transactions.length };
  },
};

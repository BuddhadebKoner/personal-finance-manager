import { AccountModel } from '../models/account.model.js';
import { BudgetModel } from '../models/budget.model.js';
import { CategoryModel } from '../models/category.model.js';
import { InvestmentModel } from '../models/investment.model.js';
import { LoanModel } from '../models/loan.model.js';
import { TransactionModel } from '../models/transaction.model.js';
import { BudgetService } from './budget.service.js';
import { r, percentage } from '../utils/decimal.utils.js';
import { getCurrentMonth, getMonthBoundaries, formatMonthKey, monthsAgo } from '../utils/date.utils.js';
import { validateMonthYear } from '../validators/common.validator.js';
import {
  calcDebtPayments,
  calcExpectedIncome,
  calcInvestmentContributions,
  calcNetWorth,
  calcReceivedIncome,
  calcSavingsContributions,
  calcTotalExpenses,
  calcTotalIncome,
} from './calculation.service.js';

function periodFromQuery(query = {}) {
  if (query.month || query.year) return validateMonthYear(query);
  return getCurrentMonth();
}

function externalOutflow(transactions) {
  return transactions
    .filter((t) => ['expense', 'savings', 'investment', 'loan-payment'].includes(t.type))
    .reduce((sum, t) => sum + t.amount, 0);
}

async function categoryRows(userId, start, end) {
  const [rows, categories] = await Promise.all([
    TransactionModel.sumByCategory(userId, start, end),
    CategoryModel.findAllForUser(userId, null, true),
  ]);
  const names = new Map(categories.map((c) => [c._id.toString(), c.name]));
  return rows.map((row) => ({
    categoryId: row._id?.toString?.() || 'uncategorised',
    categoryName: names.get(row._id?.toString?.()) || 'Uncategorised',
    total: r(row.total || 0),
  }));
}

export const DashboardService = {
  async overview(userId, query = {}) {
    const { month, year } = periodFromQuery(query);
    const { start, end } = getMonthBoundaries(month, year);
    const [transactions, budget, cashBalance, loanOutstanding, investments, recentTransactions] = await Promise.all([
      TransactionModel.findByDateRange(userId, start, end),
      BudgetModel.findForMonth(userId, month, year),
      AccountModel.sumAllBalances(userId),
      LoanModel.sumOutstanding(userId),
      InvestmentModel.totalValuation(userId),
      TransactionModel.findRecent(userId, 10),
    ]);

    const income = calcTotalIncome(transactions);
    const receivedIncome = calcReceivedIncome(transactions);
    const expectedIncome = calcExpectedIncome(transactions);
    const expenses = calcTotalExpenses(transactions);
    const debtPayments = calcDebtPayments(transactions);
    const savings = calcSavingsContributions(transactions);
    const investmentContributions = calcInvestmentContributions(transactions);
    const outflow = externalOutflow(transactions);
    const assets = [cashBalance, investments.currentValuation || 0];
    const liabilities = [(loanOutstanding.totalPrincipal || 0) + (loanOutstanding.totalUnpaidInterest || 0)];
    const netWorth = calcNetWorth(assets, liabilities);
    const budgetPerformance = budget ? await BudgetService.getPerformance(userId, budget._id.toString()) : null;

    return {
      period: { month, year, monthKey: formatMonthKey(month, year) },
      income: { total: r(income), received: r(receivedIncome), expected: r(expectedIncome) },
      expenses: { total: r(expenses), byCategory: await categoryRows(userId, start, end) },
      budget: budgetPerformance
        ? {
            allocated: budgetPerformance.totals.planned,
            spent: budgetPerformance.totals.actualSpent,
            remaining: budgetPerformance.totals.remaining,
            utilization: budgetPerformance.totals.utilization,
            unallocated: budgetPerformance.totals.unallocated,
            overAllocated: budgetPerformance.totals.overAllocated,
          }
        : null,
      savings: { total: r(savings), rate: percentage(savings, receivedIncome) },
      investments: {
        contributions: r(investmentContributions),
        currentValuation: r(investments.currentValuation || 0),
        totalInvested: r(investments.totalInvested || 0),
      },
      debt: {
        payments: r(debtPayments),
        totalOutstanding: r((loanOutstanding.totalPrincipal || 0) + (loanOutstanding.totalUnpaidInterest || 0)),
      },
      cashFlow: {
        openingBalance: 0,
        inflow: r(receivedIncome),
        outflow: r(outflow),
        closingBalance: r(receivedIncome - outflow),
        accountCashBalance: r(cashBalance),
      },
      netWorth: {
        totalAssets: r(netWorth.totalAssets),
        totalLiabilities: r(netWorth.totalLiabilities),
        netWorth: r(netWorth.netWorth),
      },
      recentTransactions: recentTransactions.map((t) => ({ ...t, amount: r(t.amount || 0) })),
    };
  },

  async cashFlow(userId, query = {}) {
    const overview = await this.overview(userId, query);
    return { period: overview.period, cashFlow: overview.cashFlow };
  },

  async budgetSummary(userId, query = {}) {
    const { month, year } = periodFromQuery(query);
    const budget = await BudgetModel.findForMonth(userId, month, year);
    if (!budget) return { period: { month, year }, budget: null };
    return BudgetService.getPerformance(userId, budget._id.toString());
  },

  async incomeExpense(userId, query = {}) {
    const { month, year } = periodFromQuery(query);
    const monthKeys = [];
    for (let i = 5; i >= 0; i--) {
      const m = i === 0 ? { month, year } : monthsAgo(i);
      monthKeys.push(formatMonthKey(m.month, m.year));
    }
    const rows = await TransactionModel.getMonthlyTotals(userId, monthKeys);
    const map = new Map();
    for (const key of monthKeys) map.set(key, { monthKey: key, income: 0, expenses: 0 });
    for (const row of rows) {
      const entry = map.get(row._id.month) || { monthKey: row._id.month, income: 0, expenses: 0 };
      if (row._id.type === 'income') entry.income += row.total;
      if (['expense', 'savings', 'investment', 'loan-payment'].includes(row._id.type)) entry.expenses += row.total;
      map.set(row._id.month, entry);
    }
    return [...map.values()].map((row) => ({ ...row, income: r(row.income), expenses: r(row.expenses) }));
  },

  async categoryBreakdown(userId, query = {}) {
    const { month, year } = periodFromQuery(query);
    const { start, end } = getMonthBoundaries(month, year);
    return { period: { month, year }, categories: await categoryRows(userId, start, end) };
  },

  async netWorth(userId) {
    const [cashBalance, loans, investments] = await Promise.all([
      AccountModel.sumAllBalances(userId),
      LoanModel.sumOutstanding(userId),
      InvestmentModel.totalValuation(userId),
    ]);
    const liabilities = (loans.totalPrincipal || 0) + (loans.totalUnpaidInterest || 0);
    const result = calcNetWorth([cashBalance, investments.currentValuation || 0], [liabilities]);
    return {
      assets: {
        cash: r(cashBalance),
        investments: r(investments.currentValuation || 0),
        total: r(result.totalAssets),
      },
      liabilities: { loans: r(liabilities), total: r(result.totalLiabilities) },
      netWorth: r(result.netWorth),
    };
  },

  async financialHealth(userId, query = {}) {
    const overview = await this.overview(userId, query);
    const warnings = [];
    if (overview.income.received > 0 && overview.expenses.total > overview.income.received) {
      warnings.push({ type: 'negative-cash-flow', message: 'Expenses exceed received income for this period' });
    }
    if (!overview.budget) warnings.push({ type: 'missing-budget', message: 'No budget is configured for this period' });
    if (overview.budget?.overAllocated) warnings.push({ type: 'over-allocation', message: 'Budget allocations exceed income allocation' });
    if (overview.netWorth.netWorth < 0) warnings.push({ type: 'negative-net-worth', message: 'Liabilities exceed assets' });
    return {
      period: overview.period,
      score: Math.max(0, 100 - warnings.length * 20),
      warnings,
      metrics: {
        savingsRate: overview.savings.rate,
        budgetUtilization: overview.budget?.utilization || 0,
        netWorth: overview.netWorth.netWorth,
      },
    };
  },
};

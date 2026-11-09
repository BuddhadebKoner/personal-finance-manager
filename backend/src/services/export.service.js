import { BudgetModel } from '../models/budget.model.js';
import { TransactionModel } from '../models/transaction.model.js';
import { DashboardService } from './dashboard.service.js';
import { r } from '../utils/decimal.utils.js';
import { getMonthBoundaries, getYearBoundaries } from '../utils/date.utils.js';
import { validateMonthYear } from '../validators/common.validator.js';

function transactionColumns() {
  return [
    { key: 'date', header: 'Date', value: (row) => row.date?.toISOString?.().slice(0, 10) || row.date },
    { key: 'type', header: 'Type' },
    { key: 'amount', header: 'Amount', value: (row) => r(row.amount || 0) },
    { key: 'paymentMethod', header: 'Payment Method' },
    { key: 'budgetMonth', header: 'Budget Month' },
    { key: 'description', header: 'Description' },
    { key: 'notes', header: 'Notes' },
  ];
}

export const ExportService = {
  async transactions(userId, query = {}) {
    let start = null;
    let end = null;
    if (query.month && query.year) ({ start, end } = getMonthBoundaries(parseInt(query.month, 10), parseInt(query.year, 10)));
    if (query.from) start = new Date(query.from);
    if (query.to) end = new Date(query.to);
    const transactions =
      start || end
        ? await TransactionModel.findByDateRange(userId, start || new Date(0), end || new Date())
        : await TransactionModel.findAll({ userId, status: { $ne: 'deleted' } }, { sort: { date: -1 } });
    return { filename: 'transactions.csv', rows: transactions, columns: transactionColumns() };
  },

  async budgets(userId) {
    const budgets = await BudgetModel.findAllForUser(userId);
    return {
      filename: 'budgets.csv',
      rows: budgets,
      columns: [
        { key: 'name', header: 'Name' },
        { key: 'month', header: 'Month' },
        { key: 'year', header: 'Year' },
        { key: 'incomeAllocation', header: 'Income Allocation', value: (row) => r(row.incomeAllocation || 0) },
        { key: 'status', header: 'Status' },
        { key: 'allocationCount', header: 'Allocation Count', value: (row) => (row.allocations || []).length },
      ],
    };
  },

  async monthlyReport(userId, query = {}) {
    const { month, year } = validateMonthYear(query);
    const [overview, netWorth] = await Promise.all([
      DashboardService.overview(userId, { month, year }),
      DashboardService.netWorth(userId),
    ]);
    return {
      filename: `monthly-report-${year}-${String(month).padStart(2, '0')}.csv`,
      rows: [
        { metric: 'Income', value: overview.income.received },
        { metric: 'Expenses', value: overview.expenses.total },
        { metric: 'Savings', value: overview.savings.total },
        { metric: 'Investments', value: netWorth.assets.investments },
        { metric: 'Debt Outstanding', value: netWorth.liabilities.loans },
        { metric: 'Net Worth', value: netWorth.netWorth },
      ],
      columns: [
        { key: 'metric', header: 'Metric' },
        { key: 'value', header: 'Value' },
      ],
    };
  },

  async yearlyReport(userId, query = {}) {
    const year = parseInt(query.year, 10);
    const { start, end } = getYearBoundaries(year);
    const transactions = await TransactionModel.findByDateRange(userId, start, end);
    const rows = Object.entries(
      transactions.reduce((acc, txn) => {
        acc[txn.type] = (acc[txn.type] || 0) + txn.amount;
        return acc;
      }, {})
    ).map(([type, total]) => ({ type, total: r(total) }));
    return {
      filename: `yearly-report-${year}.csv`,
      rows,
      columns: [
        { key: 'type', header: 'Type' },
        { key: 'total', header: 'Total' },
      ],
    };
  },
};

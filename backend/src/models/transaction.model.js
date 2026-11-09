import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('transactions');
const OUTFLOW_TYPES = ['expense', 'loan-payment', 'savings', 'investment'];

function budgetPeriodMatch(userId, budgetId, start, endExclusive) {
  return {
    userId,
    date: { $gte: start, $lt: endExclusive },
    status: { $ne: 'deleted' },
    $or: [
      { financialPeriodId: new ObjectId(budgetId) },
      { financialPeriodId: null },
    ],
  };
}

export const TransactionModel = {
  ...base,

  async findByDateRange(userId, start, end, type = null) {
    const filter = { userId, date: { $gte: start, $lte: end }, status: { $ne: 'deleted' } };
    if (type) filter.type = type;
    return base.findAll(filter, { sort: { date: -1 } });
  },

  async findByBudgetMonth(userId, monthKey) {
    return base.findAll(
      { userId, budgetMonth: monthKey, status: { $ne: 'deleted' } },
      { sort: { date: -1 } }
    );
  },

  async findByFinancialPeriod(userId, budgetId, start, endExclusive) {
    return base.findAll(
      budgetPeriodMatch(userId, budgetId, start, endExclusive),
      { sort: { date: -1, createdAt: -1 } }
    );
  },

  async findPaginated(userId, filter = {}, pagination = {}) {
    const q = { userId, status: { $ne: 'deleted' }, ...filter };
    return base.paginate(q, { ...pagination, sort: pagination.sort || { date: -1 } });
  },

  async sumByType(userId, start, end) {
    const pipeline = [
      {
        $match: {
          userId,
          date: { $gte: start, $lte: end },
          status: { $ne: 'deleted' },
        },
      },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ];
    const rows = await base.aggregate(pipeline);
    return Object.fromEntries(rows.map((r) => [r._id, r.total]));
  },

  async sumByCategory(userId, start, end) {
    const pipeline = [
      {
        $match: {
          userId,
          date: { $gte: start, $lte: end },
          type: 'expense',
          status: { $ne: 'deleted' },
        },
      },
      { $group: { _id: '$categoryId', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ];
    return base.aggregate(pipeline);
  },

  async sumByAccountsForWindow(userId, accountIds = [], start, end, types = ['expense']) {
    const ids = accountIds.filter(Boolean).map((id) => new ObjectId(id));
    if (ids.length === 0) return { total: 0, count: 0 };

    const pipeline = [
      {
        $match: {
          userId,
          accountId: { $in: ids },
          date: { $gte: start, $lte: end },
          type: { $in: types },
          status: { $ne: 'deleted' },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ];
    const result = await base.aggregate(pipeline);
    return { total: result[0]?.total || 0, count: result[0]?.count || 0 };
  },

  async dashboardSummary(userId, start, end) {
    const pipeline = [
      {
        $match: {
          userId,
          date: { $gte: start, $lte: end },
          status: { $ne: 'deleted' },
        },
      },
      {
        $facet: {
          totalsByType: [
            {
              $group: {
                _id: '$type',
                total: { $sum: '$amount' },
                count: { $sum: 1 },
              },
            },
          ],
          incomeByStatus: [
            { $match: { type: 'income' } },
            {
              $group: {
                _id: '$status',
                total: { $sum: '$amount' },
              },
            },
          ],
          expenseCategories: [
            { $match: { type: 'expense' } },
            { $group: { _id: '$categoryId', total: { $sum: '$amount' }, count: { $sum: 1 } } },
            { $sort: { total: -1 } },
          ],
        },
      },
    ];

    const [summary = {}] = await base.aggregate(pipeline);
    return {
      totalsByType: summary.totalsByType || [],
      incomeByStatus: summary.incomeByStatus || [],
      expenseCategories: summary.expenseCategories || [],
    };
  },

  async financialPeriodSummary(userId, budgetId, start, endExclusive) {
    const pipeline = [
      { $match: budgetPeriodMatch(userId, budgetId, start, endExclusive) },
      {
        $facet: {
          totalsByType: [
            {
              $group: {
                _id: '$type',
                total: { $sum: '$amount' },
                count: { $sum: 1 },
              },
            },
          ],
          incomeByStatus: [
            { $match: { type: 'income' } },
            {
              $group: {
                _id: '$status',
                total: { $sum: '$amount' },
              },
            },
          ],
          expenseCategories: [
            { $match: { type: { $in: OUTFLOW_TYPES } } },
            { $group: { _id: '$categoryId', total: { $sum: '$amount' }, count: { $sum: 1 } } },
            { $sort: { total: -1 } },
          ],
        },
      },
    ];

    const [summary = {}] = await base.aggregate(pipeline);
    return {
      totalsByType: summary.totalsByType || [],
      incomeByStatus: summary.incomeByStatus || [],
      expenseCategories: summary.expenseCategories || [],
    };
  },

  async calendarMonthSummary(userId, start, end) {
    const pipeline = [
      {
        $match: {
          userId,
          date: { $gte: start, $lte: end },
          status: { $ne: 'deleted' },
        },
      },
      {
        $group: {
          _id: {
            day: { $dateToString: { date: '$date', format: '%Y-%m-%d', timezone: 'UTC' } },
            type: '$type',
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.day',
          totals: {
            $push: {
              type: '$_id.type',
              total: '$total',
              count: '$count',
            },
          },
          count: { $sum: '$count' },
        },
      },
      { $sort: { _id: 1 } },
    ];

    return base.aggregate(pipeline);
  },

  async findByDay(userId, start, end) {
    return base.findAll(
      {
        userId,
        date: { $gte: start, $lte: end },
        status: { $ne: 'deleted' },
      },
      { sort: { date: -1, createdAt: -1 } }
    );
  },

  async sumByCategoryForMonth(userId, monthKey, categoryId) {
    const pipeline = [
      {
        $match: {
          userId,
          budgetMonth: monthKey,
          categoryId: new ObjectId(categoryId),
          type: { $in: ['expense', 'loan-payment', 'savings', 'investment'] },
          status: { $ne: 'deleted' },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ];
    const result = await base.aggregate(pipeline);
    return result[0]?.total || 0;
  },

  async sumByCategoryForPeriod(userId, budgetId, start, endExclusive, categoryId) {
    const pipeline = [
      {
        $match: {
          ...budgetPeriodMatch(userId, budgetId, start, endExclusive),
          categoryId: new ObjectId(categoryId),
          type: { $in: OUTFLOW_TYPES },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ];
    const result = await base.aggregate(pipeline);
    return result[0]?.total || 0;
  },

  async sumByCategoriesForMonth(userId, monthKey, categoryIds = []) {
    const ids = categoryIds.filter(Boolean).map((id) => new ObjectId(id));
    if (ids.length === 0) return [];

    const pipeline = [
      {
        $match: {
          userId,
          budgetMonth: monthKey,
          categoryId: { $in: ids },
          type: { $in: ['expense', 'loan-payment', 'savings', 'investment'] },
          status: { $ne: 'deleted' },
        },
      },
      { $group: { _id: '$categoryId', total: { $sum: '$amount' } } },
    ];
    return base.aggregate(pipeline);
  },

  async sumByCategoriesForPeriod(userId, budgetId, start, endExclusive, categoryIds = []) {
    const ids = categoryIds.filter(Boolean).map((id) => new ObjectId(id));
    if (ids.length === 0) return [];

    const pipeline = [
      {
        $match: {
          ...budgetPeriodMatch(userId, budgetId, start, endExclusive),
          categoryId: { $in: ids },
          type: { $in: OUTFLOW_TYPES },
        },
      },
      { $group: { _id: '$categoryId', total: { $sum: '$amount' } } },
    ];
    return base.aggregate(pipeline);
  },

  async getMonthlyTotals(userId, months) {
    const pipeline = [
      {
        $match: {
          userId,
          budgetMonth: { $in: months },
          status: { $ne: 'deleted' },
        },
      },
      {
        $group: {
          _id: { month: '$budgetMonth', type: '$type' },
          total: { $sum: '$amount' },
        },
      },
    ];
    return base.aggregate(pipeline);
  },

  async findRecent(userId, limit = 10) {
    return base.findAll(
      { userId, status: { $ne: 'deleted' } },
      { sort: { date: -1 }, limit }
    );
  },

  async findRecentForDashboard(userId, limit = 10) {
    return base
      .col()
      .find(
        { userId, status: { $ne: 'deleted' } },
        {
          sort: { date: -1 },
          limit,
          projection: {
            _id: 1,
            type: 1,
            amount: 1,
            date: 1,
            description: 1,
          },
        }
      )
      .toArray();
  },
};

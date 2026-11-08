import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('transactions');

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
      { $group: { _id: '$categoryId', total: { $sum: '$amount' } } },
    ];
    return base.aggregate(pipeline);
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
};
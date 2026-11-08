import { createModel } from './base.model.js';

const base = createModel('investments');

export const InvestmentModel = {
  ...base,

  async findAllForUser(userId, includeArchived = false) {
    const filter = { userId };
    if (!includeArchived) filter.status = { $ne: 'archived' };
    return base.findAll(filter, { sort: { type: 1, name: 1 } });
  },

  async findByIdForUser(id, userId) {
    return base.findById(id, { userId });
  },

  async portfolioSummary(userId) {
    const pipeline = [
      { $match: { userId, status: { $ne: 'archived' } } },
      {
        $group: {
          _id: '$type',
          totalInvested: { $sum: '$amountInvested' },
          currentValuation: { $sum: '$currentValuation' },
          count: { $sum: 1 },
        },
      },
    ];
    return base.aggregate(pipeline);
  },

  async totalValuation(userId) {
    const pipeline = [
      { $match: { userId, status: { $ne: 'archived' } } },
      {
        $group: {
          _id: null,
          totalInvested: { $sum: '$amountInvested' },
          currentValuation: { $sum: '$currentValuation' },
        },
      },
    ];
    const result = await base.aggregate(pipeline);
    return result[0] || { totalInvested: 0, currentValuation: 0 };
  },
};
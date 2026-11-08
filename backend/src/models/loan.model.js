import { createModel } from './base.model.js';

const base = createModel('loans');

export const LoanModel = {
  ...base,

  async findAllForUser(userId, includeArchived = false) {
    const filter = { userId };
    if (!includeArchived) filter.status = { $ne: 'archived' };
    return base.findAll(filter, { sort: { createdAt: -1 } });
  },

  async findByIdForUser(id, userId) {
    return base.findById(id, { userId });
  },

  async sumOutstanding(userId) {
    const pipeline = [
      { $match: { userId, status: { $ne: 'archived' } } },
      {
        $group: {
          _id: null,
          totalPrincipal: { $sum: '$principalOutstanding' },
          totalUnpaidInterest: { $sum: '$unpaidInterest' },
        },
      },
    ];
    const result = await base.aggregate(pipeline);
    return result[0] || { totalPrincipal: 0, totalUnpaidInterest: 0 };
  },
};
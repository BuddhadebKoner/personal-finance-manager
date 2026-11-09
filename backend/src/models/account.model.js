import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('accounts');

export const AccountModel = {
  ...base,

  async findAllForUser(userId, includeArchived = false) {
    const filter = { userId };
    if (!includeArchived) filter.status = { $ne: 'archived' };
    return base.findAll(filter, { sort: { isFavorite: -1, name: 1 } });
  },

  async findHomeOverviewForUser(userId) {
    return base
      .col()
      .find(
        { userId, status: { $ne: 'archived' } },
        {
          sort: { isFavorite: -1, name: 1 },
          projection: {
            _id: 1,
            name: 1,
            type: 1,
            institution: 1,
            isFavorite: 1,
            currentBalance: 1,
          },
        }
      )
      .toArray();
  },

  async findByIdForUser(id, userId) {
    return base.findById(id, { userId });
  },

  async atomicBalanceUpdate(id, userId, deltaPaise) {
    return base.col().findOneAndUpdate(
      { _id: new ObjectId(id), userId },
      { $inc: { currentBalance: deltaPaise }, $set: { updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  },

  async sumAllBalances(userId) {
    const pipeline = [
      { $match: { userId, status: { $ne: 'archived' } } },
      { $group: { _id: null, total: { $sum: '$currentBalance' } } },
    ];
    const result = await base.aggregate(pipeline);
    return result[0]?.total || 0;
  },

  async countFavoritesForUser(userId, excludeId = null) {
    const filter = { userId, status: { $ne: 'archived' }, isFavorite: true };
    if (excludeId) filter._id = { $ne: new ObjectId(excludeId) };
    return base.col().countDocuments(filter);
  },

  async getBalancesMap(userId) {
    const accounts = await this.findAllForUser(userId);
    return Object.fromEntries(accounts.map((a) => [a._id.toString(), a.currentBalance]));
  },
};

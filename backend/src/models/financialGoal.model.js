import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('financialGoals');

export const FinancialGoalModel = {
  ...base,

  async findAllForUser(userId) {
    return base.findAll({ userId, status: { $ne: 'cancelled' } }, { sort: { priority: 1, name: 1 } });
  },

  async findByIdForUser(id, userId) {
    return base.findById(id, { userId });
  },

  async updateCurrentAmount(id, userId, delta) {
    return base.col().findOneAndUpdate(
      { _id: new ObjectId(id), userId },
      { $inc: { currentAmount: delta }, $set: { updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  },
};
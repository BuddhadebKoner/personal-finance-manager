import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('periodSnapshots');

export const PeriodSnapshotModel = {
  ...base,

  async findForBudget(userId, budgetId) {
    return base.findOne({ userId, budgetId: new ObjectId(budgetId) });
  },

  async upsertForBudget(userId, budgetId, data) {
    return base.col().findOneAndUpdate(
      { userId, budgetId: new ObjectId(budgetId) },
      {
        $set: { ...data, userId, budgetId: new ObjectId(budgetId), updatedAt: new Date() },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true, returnDocument: 'after' }
    );
  },

  async findHistory(userId, limit = 24) {
    return base.findAll({ userId }, { sort: { closedAt: -1 }, limit });
  },
};

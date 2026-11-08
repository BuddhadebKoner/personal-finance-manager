import { createModel } from './base.model.js';

const base = createModel('monthlySnapshots');

export const MonthlySnapshotModel = {
  ...base,

  async findForMonth(userId, month, year) {
    return base.findOne({ userId, month, year });
  },

  async upsertForMonth(userId, month, year, data) {
    return base.col().findOneAndUpdate(
      { userId, month, year },
      {
        $set: { ...data, userId, month, year, updatedAt: new Date() },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true, returnDocument: 'after' }
    );
  },

  async deleteForMonth(userId, month, year) {
    return base.col().deleteOne({ userId, month, year });
  },

  async findHistory(userId, limit = 24) {
    return base.findAll({ userId }, { sort: { year: -1, month: -1 }, limit });
  },
};

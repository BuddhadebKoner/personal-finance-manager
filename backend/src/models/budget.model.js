import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('budgets');

export const BudgetModel = {
  ...base,

  async findForMonth(userId, month, year) {
    return base.findOne({ userId, month, year });
  },

  async findAllForUser(userId) {
    return base.findAll({ userId }, { sort: { year: -1, month: -1 } });
  },

  async findByIdForUser(id, userId) {
    return base.findById(id, { userId });
  },

  async addAllocation(id, userId, allocation) {
    const alloc = { ...allocation, _id: new ObjectId(), createdAt: new Date() };
    await base.col().updateOne(
      { _id: new ObjectId(id), userId },
      { $push: { allocations: alloc }, $set: { updatedAt: new Date() } }
    );
    return alloc;
  },

  async updateAllocation(budgetId, userId, allocationId, data) {
    const setFields = {};
    for (const [k, v] of Object.entries(data)) {
      setFields[`allocations.$.${k}`] = v;
    }
    setFields['updatedAt'] = new Date();
    return base.col().findOneAndUpdate(
      { _id: new ObjectId(budgetId), userId, 'allocations._id': new ObjectId(allocationId) },
      { $set: setFields },
      { returnDocument: 'after' }
    );
  },

  async updateAllocationByCategory(budgetId, userId, categoryId, data) {
    const setFields = {};
    for (const [k, v] of Object.entries(data)) {
      setFields[`allocations.$.${k}`] = v;
    }
    setFields['updatedAt'] = new Date();
    return base.col().findOneAndUpdate(
      { _id: new ObjectId(budgetId), userId, 'allocations.categoryId': new ObjectId(categoryId) },
      { $set: setFields },
      { returnDocument: 'after' }
    );
  },

  async removeAllocation(budgetId, userId, allocationId) {
    return base.col().updateOne(
      { _id: new ObjectId(budgetId), userId },
      {
        $pull: { allocations: { _id: new ObjectId(allocationId) } },
        $set: { updatedAt: new Date() },
      }
    );
  },

  async close(id, userId) {
    return base.col().findOneAndUpdate(
      { _id: new ObjectId(id), userId, status: 'active' },
      { $set: { status: 'closed', closedAt: new Date(), updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  },
};

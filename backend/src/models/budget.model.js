import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('budgets');

export const BudgetModel = {
  ...base,

  async findForMonth(userId, month, year) {
    return base.findOne({
      userId,
      month,
      year,
      $or: [{ periodType: { $exists: false } }, { periodType: 'calendar' }],
    });
  },

  async findAllForUser(userId) {
    return base.findAll({ userId }, { sort: { periodStartUtc: -1, year: -1, month: -1 } });
  },

  async findByIdForUser(id, userId) {
    return base.findById(id, { userId });
  },

  async findActiveFinancial(userId) {
    return base.findOne({ userId, periodType: 'financial', status: 'active' });
  },

  async findPreviousFinancial(userId, beforeDate) {
    return base
      .col()
      .find({
        userId,
        periodType: 'financial',
        status: 'closed',
        effectiveEndExclusiveUtc: { $lte: beforeDate },
      })
      .sort({ effectiveEndExclusiveUtc: -1 })
      .limit(1)
      .next();
  },

  async findPeriodContainingDate(userId, date, statuses = ['active']) {
    return base.findOne({
      userId,
      periodType: 'financial',
      status: { $in: statuses },
      periodStartUtc: { $lte: date },
      effectiveEndExclusiveUtc: { $gt: date },
    });
  },

  async findOverlappingPeriod(userId, start, endExclusive, excludeId = null) {
    const filter = {
      userId,
      periodType: 'financial',
      periodStartUtc: { $lt: endExclusive },
      effectiveEndExclusiveUtc: { $gt: start },
    };
    if (excludeId) filter._id = { $ne: new ObjectId(excludeId) };
    return base.findOne(filter);
  },

  async activate(id, userId) {
    return base.col().findOneAndUpdate(
      { _id: new ObjectId(id), userId, periodType: 'financial', status: 'draft' },
      { $set: { status: 'active', activatedAt: new Date(), updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  },

  async addAllocation(id, userId, allocation, extraSet = {}) {
    const alloc = { ...allocation, _id: new ObjectId(), createdAt: new Date() };
    await base.col().updateOne(
      { _id: new ObjectId(id), userId },
      { $push: { allocations: alloc }, $set: { ...extraSet, updatedAt: new Date() } }
    );
    return alloc;
  },

  async addAllocations(id, userId, allocations, extraSet = {}) {
    const stamped = allocations.map((allocation) => ({
      ...allocation,
      _id: new ObjectId(),
      createdAt: new Date(),
    }));
    const budget = await base.col().findOneAndUpdate(
      { _id: new ObjectId(id), userId },
      {
        $push: { allocations: { $each: stamped } },
        $set: { ...extraSet, updatedAt: new Date() },
      },
      { returnDocument: 'after' }
    );

    return { budget, allocations: stamped };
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

  async close(id, userId, data = {}) {
    return base.col().findOneAndUpdate(
      { _id: new ObjectId(id), userId, status: 'active' },
      { $set: { status: 'closed', closedAt: new Date(), updatedAt: new Date(), ...data } },
      { returnDocument: 'after' }
    );
  },
};

import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('carryForwardApplications');

function oid(value) {
  return value ? new ObjectId(value) : null;
}

export const CarryForwardApplicationModel = {
  ...base,

  async findForTarget(userId, targetBudgetId) {
    return base.findAll(
      { userId, targetBudgetId: new ObjectId(targetBudgetId) },
      { sort: { createdAt: 1 } }
    );
  },

  async createApplication(userId, data) {
    return base.create({
      ...data,
      userId,
      sourceBudgetId: oid(data.sourceBudgetId),
      targetBudgetId: oid(data.targetBudgetId),
      sourceAllocationId: oid(data.sourceAllocationId),
      targetAllocationId: oid(data.targetAllocationId),
      categoryId: oid(data.categoryId),
    });
  },
};

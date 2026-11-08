import { createModel } from './base.model.js';

const base = createModel('recurringRules');

export const RecurringRuleModel = {
  ...base,

  async findAllForUser(userId) {
    return base.findAll({ userId, status: { $ne: 'archived' } }, { sort: { nextRunAt: 1 } });
  },

  async findByIdForUser(id, userId) {
    return base.findById(id, { userId });
  },
};

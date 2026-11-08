import { createModel } from './base.model.js';

const base = createModel('budgetTemplates');

export const BudgetTemplateModel = {
  ...base,

  async findAllForUser(userId) {
    return base.findAll({ userId }, { sort: { name: 1 } });
  },

  async findByIdForUser(id, userId) {
    return base.findById(id, { userId });
  },
};
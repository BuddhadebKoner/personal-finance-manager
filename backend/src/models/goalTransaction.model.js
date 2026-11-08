import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('goalTransactions');

export const GoalTransactionModel = {
  ...base,

  async findByGoal(userId, goalId) {
    return base.findAll(
      { userId, goalId: new ObjectId(goalId) },
      { sort: { date: -1, createdAt: -1 } }
    );
  },
};

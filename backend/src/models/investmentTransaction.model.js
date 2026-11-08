import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('investmentTransactions');

export const InvestmentTransactionModel = {
  ...base,

  async findByInvestment(userId, investmentId) {
    return base.findAll(
      { userId, investmentId: new ObjectId(investmentId) },
      { sort: { date: -1 } }
    );
  },

  async findByInvestmentPaginated(userId, investmentId, pagination) {
    return base.paginate(
      { userId, investmentId: new ObjectId(investmentId) },
      { ...pagination, sort: { date: -1 } }
    );
  },
};
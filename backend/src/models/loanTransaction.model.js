import { ObjectId } from 'mongodb';
import { createModel } from './base.model.js';

const base = createModel('loanTransactions');

export const LoanTransactionModel = {
  ...base,

  async findByLoan(userId, loanId) {
    return base.findAll(
      { userId, loanId: new ObjectId(loanId) },
      { sort: { date: -1 } }
    );
  },

  async findByLoanPaginated(userId, loanId, pagination) {
    return base.paginate(
      { userId, loanId: new ObjectId(loanId) },
      { ...pagination, sort: { date: -1 } }
    );
  },

  async sumByType(userId, loanId) {
    const pipeline = [
      { $match: { userId, loanId: new ObjectId(loanId) } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ];
    const rows = await base.aggregate(pipeline);
    return Object.fromEntries(rows.map((r) => [r._id, r.total]));
  },
};
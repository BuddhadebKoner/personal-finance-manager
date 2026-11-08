import { ObjectId } from 'mongodb';
import { LoanModel } from '../models/loan.model.js';
import { LoanTransactionModel } from '../models/loanTransaction.model.js';
import { AuditService } from './audit.service.js';
import { AppError } from '../utils/response.utils.js';
import { invalidateUserScopedCache } from '../utils/cache.utils.js';
import { p, r } from '../utils/decimal.utils.js';
import {
  requireFields,
  sanitizeString,
  validateAmount,
  validateDate,
  validateEnum,
  validateObjectId,
  validateOptionalDate,
  validatePositiveAmount,
} from '../validators/common.validator.js';
import { INTEREST_TYPES, LOAN_TRANSACTION_TYPES, LOAN_TYPES } from '../constants/index.js';
import { calcAmortization, calcLoanPayoffMonths, calcLoanSummary } from './calculation.service.js';

const MONEY_FIELDS = [
  'sanctionedAmount',
  'disbursedAmount',
  'principalOutstanding',
  'unpaidInterest',
  'interestAccumulated',
  'installmentAmount',
  'feesAndCharges',
];

function serializeLoan(loan) {
  if (!loan) return null;
  const result = { ...loan };
  for (const field of MONEY_FIELDS) result[field] = r(result[field] || 0);
  return result;
}

function serializeLoanTransaction(txn) {
  if (!txn) return null;
  return { ...txn, loanId: txn.loanId?.toString?.() || txn.loanId, amount: r(txn.amount) };
}

function loanMoneyUpdate(data, update = {}) {
  for (const field of MONEY_FIELDS) {
    if (data[field] !== undefined) update[field] = p(validatePositiveAmount(data[field], field));
  }
  return update;
}

function loanTransactionEffects(type, amount) {
  switch (type) {
    case 'disbursement':
      return { disbursedAmount: amount, principalOutstanding: amount };
    case 'interest-charged':
    case 'moratorium-interest':
      return { interestAccumulated: amount, unpaidInterest: amount };
    case 'interest-paid':
      return { unpaidInterest: -amount };
    case 'principal-repayment':
    case 'prepayment':
      return { principalOutstanding: -amount };
    case 'fee':
      return { feesAndCharges: amount, unpaidInterest: amount };
    case 'capitalization':
      return { principalOutstanding: amount, unpaidInterest: -amount };
    case 'balance-adjustment':
      return { principalOutstanding: amount };
    default:
      return {};
  }
}

export const LoanService = {
  async getAll(userId) {
    const loans = await LoanModel.findAllForUser(userId);
    return loans.map(serializeLoan);
  },

  async getById(userId, id) {
    validateObjectId(id, 'loan ID');
    const loan = await LoanModel.findByIdForUser(id, userId);
    if (!loan) throw new AppError('Loan not found', 404);
    return serializeLoan(loan);
  },

  async create(userId, data) {
    requireFields(data, ['bankName', 'loanType', 'sanctionedAmount']);
    validateEnum(data.loanType, LOAN_TYPES, 'loanType');
    if (data.interestType) validateEnum(data.interestType, INTEREST_TYPES, 'interestType');

    const sanctionedAmount = p(validatePositiveAmount(data.sanctionedAmount, 'sanctionedAmount'));
    const disbursedAmount = p(validatePositiveAmount(data.disbursedAmount || 0, 'disbursedAmount'));

    const doc = {
      userId,
      bankName: sanitizeString(data.bankName, 150),
      name: sanitizeString(data.name || `${data.bankName} ${data.loanType}`, 150),
      loanType: data.loanType,
      sanctionedAmount,
      disbursedAmount,
      principalOutstanding: p(validatePositiveAmount(data.principalOutstanding ?? disbursedAmount / 100, 'principalOutstanding')),
      interestRate: parseFloat(data.interestRate || 0),
      interestType: data.interestType || 'fixed',
      interestAccumulated: p(validatePositiveAmount(data.interestAccumulated || 0, 'interestAccumulated')),
      unpaidInterest: p(validatePositiveAmount(data.unpaidInterest || 0, 'unpaidInterest')),
      moratoriumStart: validateOptionalDate(data.moratoriumStart, 'moratoriumStart'),
      moratoriumEnd: validateOptionalDate(data.moratoriumEnd, 'moratoriumEnd'),
      repaymentStart: validateOptionalDate(data.repaymentStart, 'repaymentStart'),
      installmentAmount: p(validatePositiveAmount(data.installmentAmount || 0, 'installmentAmount')),
      repaymentTenureMonths: parseInt(data.repaymentTenureMonths, 10) || null,
      notes: sanitizeString(data.notes || '', 1000) || null,
      status: 'active',
    };

    const loan = await LoanModel.create(doc);
    await AuditService.log('loan', loan._id, 'create', null, doc, userId);
    invalidateUserScopedCache(userId);
    return serializeLoan(loan);
  },

  async update(userId, id, data) {
    validateObjectId(id, 'loan ID');
    const existing = await LoanModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Loan not found', 404);

    const update = loanMoneyUpdate(data);
    if (data.bankName !== undefined) update.bankName = sanitizeString(data.bankName, 150);
    if (data.name !== undefined) update.name = sanitizeString(data.name, 150);
    if (data.loanType !== undefined) update.loanType = validateEnum(data.loanType, LOAN_TYPES, 'loanType');
    if (data.interestRate !== undefined) update.interestRate = parseFloat(data.interestRate || 0);
    if (data.interestType !== undefined) update.interestType = validateEnum(data.interestType, INTEREST_TYPES, 'interestType');
    if (data.moratoriumStart !== undefined) update.moratoriumStart = validateOptionalDate(data.moratoriumStart);
    if (data.moratoriumEnd !== undefined) update.moratoriumEnd = validateOptionalDate(data.moratoriumEnd);
    if (data.repaymentStart !== undefined) update.repaymentStart = validateOptionalDate(data.repaymentStart);
    if (data.repaymentTenureMonths !== undefined) update.repaymentTenureMonths = parseInt(data.repaymentTenureMonths, 10) || null;
    if (data.notes !== undefined) update.notes = sanitizeString(data.notes, 1000) || null;

    const updated = await LoanModel.updateById(id, update, { userId });
    await AuditService.log('loan', id, 'update', existing, update, userId);
    invalidateUserScopedCache(userId);
    return serializeLoan(updated);
  },

  async archive(userId, id) {
    validateObjectId(id, 'loan ID');
    const existing = await LoanModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Loan not found', 404);
    const updated = await LoanModel.archiveById(id, { userId });
    await AuditService.log('loan', id, 'archive', existing, { status: 'archived' }, userId);
    invalidateUserScopedCache(userId);
    return serializeLoan(updated);
  },

  async getTransactions(userId, loanId) {
    validateObjectId(loanId, 'loan ID');
    const loan = await LoanModel.findByIdForUser(loanId, userId);
    if (!loan) throw new AppError('Loan not found', 404);
    const transactions = await LoanTransactionModel.findByLoan(userId, loanId);
    return transactions.map(serializeLoanTransaction);
  },

  async addTransaction(userId, loanId, data) {
    validateObjectId(loanId, 'loan ID');
    requireFields(data, ['type', 'amount', 'date']);
    validateEnum(data.type, LOAN_TRANSACTION_TYPES, 'type');
    const loan = await LoanModel.findByIdForUser(loanId, userId);
    if (!loan) throw new AppError('Loan not found', 404);

    const amountValue =
      data.type === 'balance-adjustment'
        ? validateAmount(data.amount, true)
        : validatePositiveAmount(data.amount);
    const amount = p(amountValue);
    const txn = await LoanTransactionModel.create({
      userId,
      loanId: new ObjectId(loanId),
      type: data.type,
      amount,
      date: validateDate(data.date),
      notes: sanitizeString(data.notes || '', 1000) || null,
    });

    const effects = loanTransactionEffects(data.type, amount);
    const update = {};
    for (const [field, delta] of Object.entries(effects)) {
      update[field] = Math.max(0, (loan[field] || 0) + delta);
    }
    if (Object.keys(update).length) await LoanModel.updateById(loanId, update, { userId });

    await AuditService.log('loanTransaction', txn._id, 'create', null, txn, userId);
    invalidateUserScopedCache(userId);
    return serializeLoanTransaction(txn);
  },

  async getSummary(userId, loanId) {
    validateObjectId(loanId, 'loan ID');
    const loan = await LoanModel.findByIdForUser(loanId, userId);
    if (!loan) throw new AppError('Loan not found', 404);
    const txSums = await LoanTransactionModel.sumByType(userId, loanId);
    const summary = calcLoanSummary(loan, txSums);
    return {
      loan: serializeLoan(loan),
      summary: Object.fromEntries(Object.entries(summary).map(([key, value]) => [key, r(value)])),
      payoffMonths: calcLoanPayoffMonths(loan.principalOutstanding || 0, loan.interestRate || 0, loan.installmentAmount || 0),
    };
  },

  async getAmortization(userId, loanId) {
    validateObjectId(loanId, 'loan ID');
    const loan = await LoanModel.findByIdForUser(loanId, userId);
    if (!loan) throw new AppError('Loan not found', 404);
    const months = loan.repaymentTenureMonths || calcLoanPayoffMonths(loan.principalOutstanding, loan.interestRate, loan.installmentAmount) || 0;
    const schedule = calcAmortization(
      loan.principalOutstanding || 0,
      loan.interestRate || 0,
      months,
      loan.repaymentStart || new Date()
    ).map((row) => ({
      ...row,
      emi: r(row.emi),
      principalPart: r(row.principalPart),
      interestPart: r(row.interestPart),
      balance: r(row.balance),
    }));
    return { estimate: true, loan: serializeLoan(loan), schedule };
  },
};

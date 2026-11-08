import { ObjectId } from 'mongodb';
import { InvestmentModel } from '../models/investment.model.js';
import { InvestmentTransactionModel } from '../models/investmentTransaction.model.js';
import { AuditService } from './audit.service.js';
import { AppError } from '../utils/response.utils.js';
import { invalidateUserScopedCache } from '../utils/cache.utils.js';
import { p, r } from '../utils/decimal.utils.js';
import {
  requireFields,
  sanitizeString,
  validateDate,
  validateEnum,
  validateObjectId,
  validateOptionalDate,
  validatePositiveAmount,
} from '../validators/common.validator.js';
import { INVESTMENT_TRANSACTION_TYPES, INVESTMENT_TYPES } from '../constants/index.js';
import { calcInvestmentPL } from './calculation.service.js';

function serializeInvestment(inv) {
  if (!inv) return null;
  const pnl = calcInvestmentPL(inv.amountInvested || 0, inv.currentValuation || 0);
  return {
    ...inv,
    amountInvested: r(inv.amountInvested || 0),
    currentValuation: r(inv.currentValuation || 0),
    profitLoss: r(pnl.pnl),
    profitLossPercent: pnl.pnlPct,
  };
}

function serializeTransaction(txn) {
  if (!txn) return null;
  return { ...txn, investmentId: txn.investmentId?.toString?.() || txn.investmentId, amount: r(txn.amount || 0) };
}

export const InvestmentService = {
  async getAll(userId) {
    const investments = await InvestmentModel.findAllForUser(userId);
    return investments.map(serializeInvestment);
  },

  async getById(userId, id) {
    validateObjectId(id, 'investment ID');
    const investment = await InvestmentModel.findByIdForUser(id, userId);
    if (!investment) throw new AppError('Investment not found', 404);
    return serializeInvestment(investment);
  },

  async create(userId, data) {
    requireFields(data, ['name', 'type']);
    validateEnum(data.type, INVESTMENT_TYPES, 'type');
    const amountInvested = p(validatePositiveAmount(data.amountInvested || 0, 'amountInvested'));
    const doc = {
      userId,
      name: sanitizeString(data.name, 150),
      type: data.type,
      platform: sanitizeString(data.platform || '', 100) || null,
      purchaseDate: validateOptionalDate(data.purchaseDate, 'purchaseDate'),
      amountInvested,
      units: parseFloat(data.units || 0),
      currentValuation: p(validatePositiveAmount(data.currentValuation ?? amountInvested / 100, 'currentValuation')),
      notes: sanitizeString(data.notes || '', 1000) || null,
      status: 'active',
    };
    const investment = await InvestmentModel.create(doc);
    await AuditService.log('investment', investment._id, 'create', null, doc, userId);
    invalidateUserScopedCache(userId);
    return serializeInvestment(investment);
  },

  async update(userId, id, data) {
    validateObjectId(id, 'investment ID');
    const existing = await InvestmentModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Investment not found', 404);
    const update = {};
    if (data.name !== undefined) update.name = sanitizeString(data.name, 150);
    if (data.type !== undefined) update.type = validateEnum(data.type, INVESTMENT_TYPES, 'type');
    if (data.platform !== undefined) update.platform = sanitizeString(data.platform, 100) || null;
    if (data.purchaseDate !== undefined) update.purchaseDate = validateOptionalDate(data.purchaseDate);
    if (data.amountInvested !== undefined) update.amountInvested = p(validatePositiveAmount(data.amountInvested));
    if (data.currentValuation !== undefined) update.currentValuation = p(validatePositiveAmount(data.currentValuation));
    if (data.units !== undefined) update.units = parseFloat(data.units || 0);
    if (data.notes !== undefined) update.notes = sanitizeString(data.notes, 1000) || null;
    const updated = await InvestmentModel.updateById(id, update, { userId });
    await AuditService.log('investment', id, 'update', existing, update, userId);
    invalidateUserScopedCache(userId);
    return serializeInvestment(updated);
  },

  async archive(userId, id) {
    validateObjectId(id, 'investment ID');
    const existing = await InvestmentModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Investment not found', 404);
    const updated = await InvestmentModel.archiveById(id, { userId });
    await AuditService.log('investment', id, 'archive', existing, { status: 'archived' }, userId);
    invalidateUserScopedCache(userId);
    return serializeInvestment(updated);
  },

  async getSummary(userId) {
    const [byType, totals] = await Promise.all([
      InvestmentModel.portfolioSummary(userId),
      InvestmentModel.totalValuation(userId),
    ]);
    const pnl = calcInvestmentPL(totals.totalInvested || 0, totals.currentValuation || 0);
    return {
      totalInvested: r(totals.totalInvested || 0),
      currentValuation: r(totals.currentValuation || 0),
      profitLoss: r(pnl.pnl),
      profitLossPercent: pnl.pnlPct,
      byType: byType.map((row) => ({
        type: row._id,
        count: row.count,
        totalInvested: r(row.totalInvested || 0),
        currentValuation: r(row.currentValuation || 0),
      })),
    };
  },

  async getTransactions(userId, investmentId) {
    validateObjectId(investmentId, 'investment ID');
    const investment = await InvestmentModel.findByIdForUser(investmentId, userId);
    if (!investment) throw new AppError('Investment not found', 404);
    const txns = await InvestmentTransactionModel.findByInvestment(userId, investmentId);
    return txns.map(serializeTransaction);
  },

  async addTransaction(userId, investmentId, data) {
    validateObjectId(investmentId, 'investment ID');
    requireFields(data, ['type', 'amount', 'date']);
    validateEnum(data.type, INVESTMENT_TRANSACTION_TYPES, 'type');
    const investment = await InvestmentModel.findByIdForUser(investmentId, userId);
    if (!investment) throw new AppError('Investment not found', 404);

    const amount = p(validatePositiveAmount(data.amount));
    const txn = await InvestmentTransactionModel.create({
      userId,
      investmentId: new ObjectId(investmentId),
      type: data.type,
      amount,
      units: parseFloat(data.units || 0),
      date: validateDate(data.date),
      notes: sanitizeString(data.notes || '', 1000) || null,
    });

    const update = {};
    if (['purchase', 'sip-installment'].includes(data.type)) {
      update.amountInvested = (investment.amountInvested || 0) + amount;
      update.currentValuation = (investment.currentValuation || 0) + amount;
      update.units = (investment.units || 0) + parseFloat(data.units || 0);
    }
    if (data.type === 'redemption') {
      update.currentValuation = Math.max(0, (investment.currentValuation || 0) - amount);
    }
    if (data.type === 'valuation-update') update.currentValuation = amount;
    if (Object.keys(update).length) await InvestmentModel.updateById(investmentId, update, { userId });

    await AuditService.log('investmentTransaction', txn._id, 'create', null, txn, userId);
    invalidateUserScopedCache(userId);
    return serializeTransaction(txn);
  },
};

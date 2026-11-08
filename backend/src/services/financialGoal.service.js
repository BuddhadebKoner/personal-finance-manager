import { ObjectId } from 'mongodb';
import { FinancialGoalModel } from '../models/financialGoal.model.js';
import { GoalTransactionModel } from '../models/goalTransaction.model.js';
import { AuditService } from './audit.service.js';
import { AppError } from '../utils/response.utils.js';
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
import { GOAL_STATUSES, GOAL_TRANSACTION_TYPES } from '../constants/index.js';
import { calcGoalProgress } from './calculation.service.js';

function serializeGoal(goal) {
  if (!goal) return null;
  return {
    ...goal,
    linkedAccountId: goal.linkedAccountId?.toString?.() || goal.linkedAccountId || null,
    targetAmount: r(goal.targetAmount || 0),
    currentAmount: r(goal.currentAmount || 0),
    monthlyContribution: r(goal.monthlyContribution || 0),
  };
}

function serializeGoalTransaction(txn) {
  if (!txn) return null;
  return { ...txn, goalId: txn.goalId?.toString?.() || txn.goalId, amount: r(txn.amount || 0) };
}

export const FinancialGoalService = {
  async getAll(userId) {
    const goals = await FinancialGoalModel.findAllForUser(userId);
    return goals.map(serializeGoal);
  },

  async getById(userId, id) {
    validateObjectId(id, 'goal ID');
    const goal = await FinancialGoalModel.findByIdForUser(id, userId);
    if (!goal) throw new AppError('Financial goal not found', 404);
    return serializeGoal(goal);
  },

  async create(userId, data) {
    requireFields(data, ['name', 'targetAmount']);
    if (data.linkedAccountId) validateObjectId(data.linkedAccountId, 'linkedAccountId');
    const doc = {
      userId,
      name: sanitizeString(data.name, 150),
      targetAmount: p(validatePositiveAmount(data.targetAmount, 'targetAmount')),
      currentAmount: p(validatePositiveAmount(data.currentAmount || 0, 'currentAmount')),
      targetDate: validateOptionalDate(data.targetDate, 'targetDate'),
      monthlyContribution: p(validatePositiveAmount(data.monthlyContribution || 0, 'monthlyContribution')),
      priority: parseInt(data.priority, 10) || 3,
      linkedAccountId: data.linkedAccountId ? new ObjectId(data.linkedAccountId) : null,
      status: data.status ? validateEnum(data.status, GOAL_STATUSES, 'status') : 'active',
      notes: sanitizeString(data.notes || '', 1000) || null,
    };
    const goal = await FinancialGoalModel.create(doc);
    await AuditService.log('financialGoal', goal._id, 'create', null, doc, userId);
    return serializeGoal(goal);
  },

  async update(userId, id, data) {
    validateObjectId(id, 'goal ID');
    const existing = await FinancialGoalModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Financial goal not found', 404);
    const update = {};
    if (data.name !== undefined) update.name = sanitizeString(data.name, 150);
    if (data.targetAmount !== undefined) update.targetAmount = p(validatePositiveAmount(data.targetAmount));
    if (data.currentAmount !== undefined) update.currentAmount = p(validatePositiveAmount(data.currentAmount));
    if (data.targetDate !== undefined) update.targetDate = validateOptionalDate(data.targetDate);
    if (data.monthlyContribution !== undefined) update.monthlyContribution = p(validatePositiveAmount(data.monthlyContribution));
    if (data.priority !== undefined) update.priority = parseInt(data.priority, 10) || 3;
    if (data.status !== undefined) update.status = validateEnum(data.status, GOAL_STATUSES, 'status');
    if (data.linkedAccountId !== undefined) {
      update.linkedAccountId = data.linkedAccountId ? new ObjectId(validateObjectId(data.linkedAccountId, 'linkedAccountId')) : null;
    }
    if (data.notes !== undefined) update.notes = sanitizeString(data.notes, 1000) || null;
    const updated = await FinancialGoalModel.updateById(id, update, { userId });
    await AuditService.log('financialGoal', id, 'update', existing, update, userId);
    return serializeGoal(updated);
  },

  async archive(userId, id) {
    return this.update(userId, id, { status: 'cancelled' });
  },

  async addContribution(userId, goalId, data) {
    validateObjectId(goalId, 'goal ID');
    requireFields(data, ['amount']);
    const goal = await FinancialGoalModel.findByIdForUser(goalId, userId);
    if (!goal) throw new AppError('Financial goal not found', 404);
    const type = data.type ? validateEnum(data.type, GOAL_TRANSACTION_TYPES, 'type') : 'contribution';
    const amount = p(validatePositiveAmount(data.amount));
    const txn = await GoalTransactionModel.create({
      userId,
      goalId: new ObjectId(goalId),
      type,
      amount,
      date: data.date ? validateDate(data.date) : new Date(),
      notes: sanitizeString(data.notes || '', 1000) || null,
    });
    const delta = type === 'withdrawal' ? -amount : amount;
    await FinancialGoalModel.updateCurrentAmount(goalId, userId, delta);
    await AuditService.log('goalTransaction', txn._id, 'create', null, txn, userId);
    return serializeGoalTransaction(txn);
  },

  async getProgress(userId, id) {
    validateObjectId(id, 'goal ID');
    const goal = await FinancialGoalModel.findByIdForUser(id, userId);
    if (!goal) throw new AppError('Financial goal not found', 404);
    const transactions = await GoalTransactionModel.findByGoal(userId, id);
    const progress = calcGoalProgress(
      goal.currentAmount || 0,
      goal.targetAmount || 0,
      goal.monthlyContribution || 0,
      goal.targetDate
    );
    return {
      goal: serializeGoal(goal),
      progress: {
        progressPercent: progress.progressPct,
        remaining: r(progress.remaining),
        monthsToTarget: progress.monthsToTarget,
      },
      transactions: transactions.map(serializeGoalTransaction),
    };
  },
};

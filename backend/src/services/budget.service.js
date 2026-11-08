import { ObjectId } from 'mongodb';
import { BudgetModel } from '../models/budget.model.js';
import { CategoryModel } from '../models/category.model.js';
import { TransactionModel } from '../models/transaction.model.js';
import { MonthlySnapshotModel } from '../models/monthlySnapshot.model.js';
import { AuditService } from './audit.service.js';
import { AppError } from '../utils/response.utils.js';
import { p, r, percentage } from '../utils/decimal.utils.js';
import { formatMonthKey } from '../utils/date.utils.js';
import { validateObjectId } from '../validators/common.validator.js';
import {
  requireFields,
  sanitizeString,
  validateEnum,
  validateMonthYear,
  validatePositiveAmount,
} from '../validators/common.validator.js';
import { ROLLOVER_MODES } from '../constants/index.js';
import { calcBudgetAllocation, calcRollover, calcBudgetTotals } from './calculation.service.js';

function moneyOrNull(value) {
  return value === undefined || value === null || value === '' ? null : p(validatePositiveAmount(value));
}

function serializeAllocation(allocation) {
  return {
    ...allocation,
    categoryId: allocation.categoryId?.toString?.() || allocation.categoryId,
    plannedAmount: r(allocation.plannedAmount),
    rolledOverAmount: r(allocation.rolledOverAmount || 0),
    dailyLimit: allocation.dailyLimit === null || allocation.dailyLimit === undefined ? null : r(allocation.dailyLimit),
    weeklyLimit: allocation.weeklyLimit === null || allocation.weeklyLimit === undefined ? null : r(allocation.weeklyLimit),
    monthlyLimit: allocation.monthlyLimit === null || allocation.monthlyLimit === undefined ? null : r(allocation.monthlyLimit),
    transactionLimit:
      allocation.transactionLimit === null || allocation.transactionLimit === undefined
        ? null
        : r(allocation.transactionLimit),
  };
}

function serializeBudget(budget) {
  if (!budget) return null;
  return {
    ...budget,
    incomeAllocation: r(budget.incomeAllocation || 0),
    allocations: (budget.allocations || []).map(serializeAllocation),
  };
}

async function normalizeAllocation(userId, data) {
  requireFields(data, ['categoryId', 'plannedAmount']);
  validateObjectId(data.categoryId, 'categoryId');
  const category = await CategoryModel.findByIdForUser(data.categoryId, userId);
  if (!category || category.status === 'archived') throw new AppError('Active category not found', 404);
  if (!['expense', 'savings', 'investment', 'debt'].includes(category.type)) {
    throw new AppError('Budget allocations can only use expense, savings, investment or debt categories', 400);
  }
  if (data.rolloverMode) validateEnum(data.rolloverMode, ROLLOVER_MODES, 'rolloverMode');

  return {
    categoryId: new ObjectId(data.categoryId),
    plannedAmount: p(validatePositiveAmount(data.plannedAmount)),
    rolloverMode: data.rolloverMode || 'none',
    rolledOverAmount: moneyOrNull(data.rolledOverAmount) || 0,
    dailyLimit: moneyOrNull(data.dailyLimit),
    weeklyLimit: moneyOrNull(data.weeklyLimit),
    monthlyLimit: moneyOrNull(data.monthlyLimit),
    transactionLimit: moneyOrNull(data.transactionLimit),
    notes: sanitizeString(data.notes || '', 500) || null,
  };
}

async function getOpenBudget(userId, id) {
  validateObjectId(id, 'budget ID');
  const budget = await BudgetModel.findByIdForUser(id, userId);
  if (!budget) throw new AppError('Budget not found', 404);
  if (budget.status === 'closed') throw new AppError('Closed budgets cannot be modified', 409);
  return budget;
}

export const BudgetService = {
  async getAll(userId) {
    const budgets = await BudgetModel.findAllForUser(userId);
    return budgets.map(serializeBudget);
  },

  async getById(userId, id) {
    validateObjectId(id, 'budget ID');
    const budget = await BudgetModel.findByIdForUser(id, userId);
    if (!budget) throw new AppError('Budget not found', 404);
    return serializeBudget(budget);
  },

  async create(userId, data) {
    requireFields(data, ['name', 'month', 'year']);
    const { month, year } = validateMonthYear(data);
    const existing = await BudgetModel.findForMonth(userId, month, year);
    if (existing) throw new AppError('Budget already exists for this month', 409);

    const allocations = [];
    for (const allocation of data.allocations || []) {
      allocations.push(await normalizeAllocation(userId, allocation));
    }

    const incomeAllocation = p(validatePositiveAmount(data.incomeAllocation || 0, 'incomeAllocation'));
    const totalAllocations = calcBudgetTotals(allocations);

    const doc = {
      userId,
      name: sanitizeString(data.name, 150),
      month,
      year,
      monthKey: formatMonthKey(month, year),
      incomeAllocation,
      allocations,
      notes: sanitizeString(data.notes || '', 1000) || null,
      thresholds: data.thresholds || null,
      overAllocated: totalAllocations > incomeAllocation,
      status: 'active',
    };

    const budget = await BudgetModel.create(doc);
    await AuditService.log('budget', budget._id, 'create', null, doc, userId);
    return serializeBudget(budget);
  },

  async update(userId, id, data) {
    const existing = await getOpenBudget(userId, id);
    const update = {};

    if (data.name !== undefined) update.name = sanitizeString(data.name, 150);
    if (data.notes !== undefined) update.notes = sanitizeString(data.notes, 1000) || null;
    if (data.incomeAllocation !== undefined) {
      update.incomeAllocation = p(validatePositiveAmount(data.incomeAllocation, 'incomeAllocation'));
      update.overAllocated = calcBudgetTotals(existing.allocations || []) > update.incomeAllocation;
    }
    if (data.thresholds !== undefined) update.thresholds = data.thresholds || null;

    const updated = await BudgetModel.updateById(id, update, { userId });
    await AuditService.log('budget', id, 'update', existing, update, userId);
    return serializeBudget(updated);
  },

  async delete(userId, id) {
    const existing = await getOpenBudget(userId, id);
    await BudgetModel.deleteById(id, { userId });
    await AuditService.log('budget', id, 'delete', existing, null, userId);
    return true;
  },

  async addAllocation(userId, id, data) {
    const budget = await getOpenBudget(userId, id);
    const allocation = await normalizeAllocation(userId, data);
    const duplicate = (budget.allocations || []).some((a) => a.categoryId?.toString() === data.categoryId);
    if (duplicate) throw new AppError('Category already allocated in this budget', 409);

    const created = await BudgetModel.addAllocation(id, userId, allocation);
    await AuditService.log('budgetAllocation', created._id, 'create', null, allocation, userId);
    return serializeAllocation(created);
  },

  async updateAllocation(userId, budgetId, allocationId, data) {
    const budget = await getOpenBudget(userId, budgetId);
    validateObjectId(allocationId, 'allocation ID');
    const existing = (budget.allocations || []).find((a) => a._id?.toString() === allocationId);
    if (!existing) throw new AppError('Allocation not found', 404);

    const update = {};
    if (data.plannedAmount !== undefined) update.plannedAmount = p(validatePositiveAmount(data.plannedAmount));
    if (data.rolloverMode !== undefined) update.rolloverMode = validateEnum(data.rolloverMode, ROLLOVER_MODES, 'rolloverMode');
    if (data.rolledOverAmount !== undefined) update.rolledOverAmount = p(validatePositiveAmount(data.rolledOverAmount));
    if (data.dailyLimit !== undefined) update.dailyLimit = moneyOrNull(data.dailyLimit);
    if (data.weeklyLimit !== undefined) update.weeklyLimit = moneyOrNull(data.weeklyLimit);
    if (data.monthlyLimit !== undefined) update.monthlyLimit = moneyOrNull(data.monthlyLimit);
    if (data.transactionLimit !== undefined) update.transactionLimit = moneyOrNull(data.transactionLimit);
    if (data.notes !== undefined) update.notes = sanitizeString(data.notes, 500) || null;

    const updated = await BudgetModel.updateAllocation(budgetId, userId, allocationId, update);
    await AuditService.log('budgetAllocation', allocationId, 'update', existing, update, userId);
    return serializeBudget(updated);
  },

  async removeAllocation(userId, budgetId, allocationId) {
    const budget = await getOpenBudget(userId, budgetId);
    validateObjectId(allocationId, 'allocation ID');
    const existing = (budget.allocations || []).find((a) => a._id?.toString() === allocationId);
    if (!existing) throw new AppError('Allocation not found', 404);

    await BudgetModel.removeAllocation(budgetId, userId, allocationId);
    await AuditService.log('budgetAllocation', allocationId, 'delete', existing, null, userId);
    return true;
  },

  async getPerformance(userId, id) {
    validateObjectId(id, 'budget ID');
    const budget = await BudgetModel.findByIdForUser(id, userId);
    if (!budget) throw new AppError('Budget not found', 404);

    const categories = await CategoryModel.findAllForUser(userId, null, true);
    const categoryMap = new Map(categories.map((c) => [c._id.toString(), c]));
    const rows = [];
    let totalPlanned = 0;
    let totalActual = 0;

    for (const allocation of budget.allocations || []) {
      const categoryId = allocation.categoryId.toString();
      const actualSpent = await TransactionModel.sumByCategoryForMonth(userId, budget.monthKey, categoryId);
      const result = calcBudgetAllocation(allocation, actualSpent, allocation.rolledOverAmount || 0);
      const nextRollover = calcRollover(allocation, actualSpent, allocation.rolloverMode);
      totalPlanned += result.planned;
      totalActual += actualSpent;
      rows.push({
        allocationId: allocation._id?.toString(),
        categoryId,
        categoryName: categoryMap.get(categoryId)?.name || null,
        categoryType: categoryMap.get(categoryId)?.type || null,
        plannedAmount: r(result.planned),
        actualSpent: r(actualSpent),
        remaining: r(result.remaining),
        utilization: result.utilization,
        status: result.status,
        rolloverMode: allocation.rolloverMode,
        nextRollover: r(nextRollover),
      });
    }

    return {
      budget: serializeBudget(budget),
      totals: {
        planned: r(totalPlanned),
        actualSpent: r(totalActual),
        remaining: r(totalPlanned - totalActual),
        utilization: percentage(totalActual, totalPlanned),
        incomeAllocation: r(budget.incomeAllocation || 0),
        unallocated: r((budget.incomeAllocation || 0) - totalPlanned),
        overAllocated: totalPlanned > (budget.incomeAllocation || 0),
      },
      allocations: rows,
    };
  },

  async close(userId, id) {
    const budget = await getOpenBudget(userId, id);
    const performance = await this.getPerformance(userId, id);
    const closed = await BudgetModel.close(id, userId);
    await MonthlySnapshotModel.upsertForMonth(userId, budget.month, budget.year, {
      budgetId: budget._id,
      summary: performance.totals,
      allocations: performance.allocations,
      status: 'closed',
      closedAt: new Date(),
    });
    await AuditService.log('budget', id, 'close', budget, performance.totals, userId);
    return serializeBudget(closed);
  },

  async forecast(userId, id) {
    const performance = await this.getPerformance(userId, id);
    const warnings = [];
    if (performance.totals.overAllocated) warnings.push('Budget allocations exceed income allocation');
    for (const allocation of performance.allocations) {
      if (allocation.utilization >= 100) warnings.push(`${allocation.categoryName || allocation.categoryId} is at or over budget`);
    }

    return {
      estimate: true,
      budgetId: id,
      projectedRemaining: performance.totals.remaining,
      utilization: performance.totals.utilization,
      warnings,
    };
  },
};

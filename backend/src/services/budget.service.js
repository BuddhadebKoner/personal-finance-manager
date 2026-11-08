import { ObjectId } from 'mongodb';
import { BudgetModel } from '../models/budget.model.js';
import { CarryForwardApplicationModel } from '../models/carryForwardApplication.model.js';
import { CategoryModel } from '../models/category.model.js';
import { TransactionModel } from '../models/transaction.model.js';
import { MonthlySnapshotModel } from '../models/monthlySnapshot.model.js';
import { PeriodSnapshotModel } from '../models/periodSnapshot.model.js';
import { AuditService } from './audit.service.js';
import { TransactionService } from './transaction.service.js';
import { AppError } from '../utils/response.utils.js';
import { invalidateUserScopedCache } from '../utils/cache.utils.js';
import { p, r, percentage } from '../utils/decimal.utils.js';
import {
  DEFAULT_FINANCIAL_TIMEZONE,
  addLocalDays,
  addLocalMonths,
  formatMonthKey,
  formatLocalDate,
  getCurrentMonth,
  getFinancialPeriodBoundaries,
  getMonthBoundaries,
  getMonthLocalPeriod,
  localDateToUtcStart,
} from '../utils/date.utils.js';
import {
  requireFields,
  sanitizeString,
  validateAmount,
  validateEnum,
  validateLocalDate,
  validateMonthYear,
  validateObjectId,
  validatePositiveAmount,
} from '../validators/common.validator.js';
import { BUDGET_STATUSES, ROLLOVER_MODES } from '../constants/index.js';
import { calcBudgetAllocation, calcRollover, calcBudgetTotals } from './calculation.service.js';

const CARRY_FORWARD_MODES = ['configured', ...ROLLOVER_MODES];

function localMonthYear(dateString) {
  const [year, month] = dateString.split('-').map(Number);
  return { month, year };
}

function moneyOrNull(value, { allowNegative = false, label = 'amount' } = {}) {
  return value === undefined || value === null || value === '' ? null : p(validateAmount(value, allowNegative, label));
}

function isTrue(value) {
  return value === true || value === 'true';
}

function monthYearFrom(data, { prefix = '', defaultCurrent = false } = {}) {
  const monthKey = prefix ? `${prefix}Month` : 'month';
  const yearKey = prefix ? `${prefix}Year` : 'year';
  const hasMonth = data[monthKey] !== undefined && data[monthKey] !== null && data[monthKey] !== '';
  const hasYear = data[yearKey] !== undefined && data[yearKey] !== null && data[yearKey] !== '';
  if (!hasMonth && !hasYear && defaultCurrent) return getCurrentMonth();
  return validateMonthYear({ month: data[monthKey], year: data[yearKey] });
}

function nextMonthYear(month, year) {
  return month === 12 ? { month: 1, year: year + 1 } : { month: month + 1, year };
}

function targetMonthYearFrom(data, from) {
  const hasToMonth = data.toMonth !== undefined && data.toMonth !== null && data.toMonth !== '';
  const hasToYear = data.toYear !== undefined && data.toYear !== null && data.toYear !== '';
  if (!hasToMonth && !hasToYear) return nextMonthYear(from.month, from.year);
  return validateMonthYear({ month: data.toMonth, year: data.toYear });
}

function targetBudgetIdFrom(data) {
  if (data.toBudgetId) {
    validateObjectId(data.toBudgetId, 'toBudgetId');
    return data.toBudgetId;
  }
  if (data.targetBudgetId) {
    validateObjectId(data.targetBudgetId, 'targetBudgetId');
    return data.targetBudgetId;
  }
  return null;
}

function hasCustomPeriod(data = {}) {
  return data.periodStartDate !== undefined || data.periodEndDate !== undefined || data.startDate !== undefined || data.endDate !== undefined;
}

function periodFieldsFromDates(data = {}) {
  const timezone = sanitizeString(data.timezone || DEFAULT_FINANCIAL_TIMEZONE, 64) || DEFAULT_FINANCIAL_TIMEZONE;
  const startDate = validateLocalDate(data.periodStartDate || data.startDate, 'periodStartDate');
  const endDate = validateLocalDate(data.periodEndDate || data.endDate, 'periodEndDate');
  if (endDate < startDate) throw new AppError('periodEndDate must be on or after periodStartDate', 400);

  const boundaries = getFinancialPeriodBoundaries(startDate, endDate, timezone);
  const { month, year } = localMonthYear(boundaries.periodStartDate);
  return {
    ...boundaries,
    month,
    year,
    monthKey: formatMonthKey(month, year),
    periodType: 'financial',
  };
}

function periodFieldsFromMonth(month, year, data = {}) {
  const timezone = sanitizeString(data.timezone || DEFAULT_FINANCIAL_TIMEZONE, 64) || DEFAULT_FINANCIAL_TIMEZONE;
  const boundaries = getMonthLocalPeriod(month, year, timezone);
  return {
    ...boundaries,
    month,
    year,
    monthKey: formatMonthKey(month, year),
    periodType: data.periodType === 'financial' ? 'financial' : 'calendar',
  };
}

function createPeriodFields(data = {}) {
  if (hasCustomPeriod(data)) return periodFieldsFromDates(data);
  const { month, year } = validateMonthYear(data);
  return periodFieldsFromMonth(month, year, data);
}

function budgetRange(budget) {
  if (budget.periodStartUtc && budget.effectiveEndExclusiveUtc) {
    return {
      start: new Date(budget.periodStartUtc),
      endExclusive: new Date(budget.effectiveEndExclusiveUtc),
    };
  }
  const { start, end } = getMonthBoundaries(budget.month, budget.year);
  return { start, endExclusive: new Date(end.getTime() + 1) };
}

function isFinancialBudget(budget) {
  return budget?.periodType === 'financial' && budget.periodStartUtc && budget.effectiveEndExclusiveUtc;
}

function defaultNextPeriodEnd(startDate) {
  return addLocalDays(addLocalMonths(startDate, 1), -1);
}

function serializeCarryForwardSources(sources = []) {
  return sources.map((source) => ({
    ...source,
    sourceBudgetId: source.sourceBudgetId?.toString?.() || source.sourceBudgetId,
    targetBudgetId: source.targetBudgetId?.toString?.() || source.targetBudgetId,
    sourceAllocationId: source.sourceAllocationId?.toString?.() || source.sourceAllocationId,
    targetAllocationId: source.targetAllocationId?.toString?.() || source.targetAllocationId,
    categoryId: source.categoryId?.toString?.() || source.categoryId,
    amount: r(source.amount || 0),
  }));
}

function serializeBudgetReference(budget) {
  if (!budget) return null;
  return {
    _id: budget._id?.toString(),
    name: budget.name,
    month: budget.month,
    year: budget.year,
    monthKey: budget.monthKey,
    periodType: budget.periodType || 'calendar',
    periodStartDate: budget.periodStartDate || null,
    scheduledEndDate: budget.scheduledEndDate || null,
    effectiveEndDate: budget.effectiveEndDate || null,
    status: budget.status,
    allocationCount: (budget.allocations || []).length,
  };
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
    approvedCarryForwardTotal: r(budget.approvedCarryForwardTotal || 0),
    carryForwardSources: serializeCarryForwardSources(budget.carryForwardSources || []),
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
    _id: new ObjectId(),
    categoryId: new ObjectId(data.categoryId),
    plannedAmount: p(validatePositiveAmount(data.plannedAmount)),
    rolloverMode: data.rolloverMode || 'none',
    rolledOverAmount: moneyOrNull(data.rolledOverAmount, { allowNegative: true, label: 'rolledOverAmount' }) ?? 0,
    dailyLimit: moneyOrNull(data.dailyLimit),
    weeklyLimit: moneyOrNull(data.weeklyLimit),
    monthlyLimit: moneyOrNull(data.monthlyLimit),
    transactionLimit: moneyOrNull(data.transactionLimit),
    notes: sanitizeString(data.notes || '', 500) || null,
  };
}

function allocationPayloadsFrom(data = {}) {
  const allocations = Array.isArray(data) ? data : data.allocations;
  if (!Array.isArray(allocations)) throw new AppError('allocations must be an array', 400);
  if (allocations.length === 0) throw new AppError('allocations must contain at least one item', 400);
  if (allocations.length > 100) throw new AppError('A maximum of 100 allocations can be added at once', 400);
  return allocations;
}

function allocationCategoryIdSet(allocations = []) {
  return new Set(allocations.map((allocation) => allocation.categoryId?.toString()).filter(Boolean));
}

function ensureAllocatableCategory(category, label = 'categoryId') {
  if (!category || category.status === 'archived') throw new AppError(`Active category not found for ${label}`, 404);
  if (!['expense', 'savings', 'investment', 'debt'].includes(category.type)) {
    throw new AppError('Budget allocations can only use expense, savings, investment or debt categories', 400);
  }
}

function normalizeAllocationDocument(data, categoryId, amountLabel = 'amount') {
  if (data.rolloverMode) validateEnum(data.rolloverMode, ROLLOVER_MODES, 'rolloverMode');

  return {
    categoryId: new ObjectId(categoryId),
    plannedAmount: p(validatePositiveAmount(data.plannedAmount, amountLabel)),
    rolloverMode: data.rolloverMode || 'none',
    rolledOverAmount: moneyOrNull(data.rolledOverAmount, { allowNegative: true, label: 'rolledOverAmount' }) ?? 0,
    dailyLimit: moneyOrNull(data.dailyLimit),
    weeklyLimit: moneyOrNull(data.weeklyLimit),
    monthlyLimit: moneyOrNull(data.monthlyLimit),
    transactionLimit: moneyOrNull(data.transactionLimit),
    notes: sanitizeString(data.notes || '', 500) || null,
  };
}

async function normalizeBulkAllocations(userId, budget, items, { skipDuplicates = false } = {}) {
  const existingCategoryIds = allocationCategoryIdSet(budget.allocations || []);
  const requestCategoryIds = new Set();
  const staged = [];
  const skipped = [];

  for (const [index, data] of items.entries()) {
    if (!data || typeof data !== 'object') throw new AppError(`allocations[${index}] must be an object`, 400);
    requireFields(data, ['categoryId', 'plannedAmount']);
    validateObjectId(data.categoryId, `allocations[${index}].categoryId`);
    const categoryId = data.categoryId.toString();

    if (existingCategoryIds.has(categoryId)) {
      if (skipDuplicates) {
        skipped.push({ index, categoryId, reason: 'Category already allocated in this budget' });
        continue;
      }
      throw new AppError(`Category already allocated in this budget at allocations[${index}].categoryId`, 409);
    }

    if (requestCategoryIds.has(categoryId)) {
      if (skipDuplicates) {
        skipped.push({ index, categoryId, reason: 'Duplicate category in this request' });
        continue;
      }
      throw new AppError(`Duplicate category in request at allocations[${index}].categoryId`, 409);
    }

    requestCategoryIds.add(categoryId);
    staged.push({ index, data, categoryId });
  }

  const categories = await CategoryModel.findByIdsForUser(userId, Array.from(requestCategoryIds), false);
  const categoryMap = new Map(categories.map((category) => [category._id.toString(), category]));
  const allocations = staged.map(({ index, data, categoryId }) => {
    ensureAllocatableCategory(categoryMap.get(categoryId), `allocations[${index}].categoryId`);
    return normalizeAllocationDocument(data, categoryId, `allocations[${index}].plannedAmount`);
  });

  return { allocations, skipped };
}

async function getOpenBudget(userId, id) {
  validateObjectId(id, 'budget ID');
  const budget = await BudgetModel.findByIdForUser(id, userId);
  if (!budget) throw new AppError('Budget not found', 404);
  if (budget.status === 'closed') throw new AppError('Closed budgets cannot be modified', 409);
  return budget;
}

function budgetStatusFrom(data = {}, defaultStatus = 'active') {
  return validateEnum(data.status || defaultStatus, BUDGET_STATUSES, 'status');
}

async function assertFinancialPeriodAvailable(userId, periodFields, status, excludeId = null) {
  if (periodFields.periodType !== 'financial') return;

  const overlap = await BudgetModel.findOverlappingPeriod(
    userId,
    periodFields.periodStartUtc,
    periodFields.effectiveEndExclusiveUtc,
    excludeId
  );
  if (overlap) throw new AppError('Financial period overlaps an existing budget period', 409);

  if (status === 'active') {
    const active = await BudgetModel.findActiveFinancial(userId);
    if (active && active._id.toString() !== excludeId) {
      throw new AppError('Close the active financial period before activating another one', 409);
    }
  }
}

async function carryForwardItems(userId, fromBudget, toBudget = null, mode = 'configured') {
  const effectiveMode = validateEnum(mode || 'configured', CARRY_FORWARD_MODES, 'mode');
  const categories = await CategoryModel.findAllForUser(userId, null, true);
  const categoryMap = new Map(categories.map((category) => [category._id.toString(), category]));
  const targetByCategory = new Map(
    (toBudget?.allocations || []).map((allocation) => [allocation.categoryId.toString(), allocation])
  );
  const range = budgetRange(fromBudget);
  const applied = [];
  const skipped = [];
  let totalCarryForward = 0;

  for (const allocation of fromBudget.allocations || []) {
    const categoryId = allocation.categoryId.toString();
    const category = categoryMap.get(categoryId);
    const targetAllocation = toBudget ? targetByCategory.get(categoryId) : null;
    const actualSpent = isFinancialBudget(fromBudget)
      ? await TransactionModel.sumByCategoryForPeriod(
          userId,
          fromBudget._id.toString(),
          range.start,
          range.endExclusive,
          categoryId
        )
      : await TransactionModel.sumByCategoryForMonth(userId, fromBudget.monthKey, categoryId);
    const itemMode = effectiveMode === 'configured' ? allocation.rolloverMode || 'none' : effectiveMode;
    const carryForwardAmount = calcRollover(allocation, actualSpent, itemMode);
    const item = {
      categoryId,
      categoryName: category?.name || null,
      categoryType: category?.type || null,
      fromAllocationId: allocation._id?.toString?.() || null,
      toAllocationId: targetAllocation?._id?.toString?.() || null,
      mode: itemMode,
      actualSpent: r(actualSpent),
      carryForwardAmount: r(carryForwardAmount),
      carryForwardAmountPaise: carryForwardAmount,
    };

    if (toBudget && !targetAllocation) {
      skipped.push({ ...item, reason: 'Target budget has no allocation for this category' });
      continue;
    }

    totalCarryForward += carryForwardAmount;
    applied.push(item);
  }

  return {
    mode: effectiveMode,
    applied,
    skipped,
    totalCarryForward,
  };
}

function serializeCarryForwardResult(result) {
  return {
    ...result,
    totalCarryForward: r(result.totalCarryForward || 0),
    applied: (result.applied || []).map(({ carryForwardAmountPaise, ...item }) => item),
    skipped: (result.skipped || []).map(({ carryForwardAmountPaise, ...item }) => item),
  };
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

  async getActive(userId) {
    return serializeBudget(await BudgetModel.findActiveFinancial(userId));
  },

  async activate(userId, id) {
    const budget = await getOpenBudget(userId, id);
    if (!isFinancialBudget(budget)) throw new AppError('Only financial-period budgets can be activated here', 400);
    if (budget.status === 'active') return serializeBudget(budget);

    await assertFinancialPeriodAvailable(userId, budget, 'active', id);
    const activated = await BudgetModel.activate(id, userId);
    if (!activated) throw new AppError('Budget could not be activated', 409);

    await AuditService.log('budget', id, 'activate', budget, { status: 'active' }, userId);
    invalidateUserScopedCache(userId);
    return serializeBudget(activated);
  },

  async previewNextPeriod(userId, data = {}) {
    const sourceBudgetId = data.fromBudgetId || data.sourceBudgetId;
    let sourceBudget = null;
    if (sourceBudgetId) {
      validateObjectId(sourceBudgetId, 'sourceBudgetId');
      sourceBudget = await BudgetModel.findByIdForUser(sourceBudgetId, userId);
      if (!sourceBudget) throw new AppError('Source budget not found', 404);
    } else {
      sourceBudget = await BudgetModel.findActiveFinancial(userId);
    }

    const inferredStart = sourceBudget?.effectiveEndDate
      ? addLocalDays(sourceBudget.effectiveEndDate, 1, sourceBudget.timezone || DEFAULT_FINANCIAL_TIMEZONE)
      : null;
    const startDate = validateLocalDate(data.periodStartDate || data.startDate || inferredStart, 'periodStartDate');
    const endDate = validateLocalDate(
      data.periodEndDate || data.endDate || defaultNextPeriodEnd(startDate),
      'periodEndDate'
    );
    const periodFields = periodFieldsFromDates({
      periodStartDate: startDate,
      periodEndDate: endDate,
      timezone: data.timezone || sourceBudget?.timezone || DEFAULT_FINANCIAL_TIMEZONE,
    });
    const previousBudget = sourceBudget?.status === 'closed'
      ? sourceBudget
      : await BudgetModel.findPreviousFinancial(userId, periodFields.periodStartUtc);
    const carryForward = previousBudget
      ? serializeCarryForwardResult(await carryForwardItems(userId, previousBudget, null, data.mode || 'configured'))
      : serializeCarryForwardResult({ mode: data.mode || 'configured', applied: [], skipped: [], totalCarryForward: 0 });
    const newAllocation = p(validatePositiveAmount(data.incomeAllocation || 0, 'incomeAllocation'));
    const totalCarryForward = p(carryForward.totalCarryForward || 0);

    return {
      period: {
        periodStartDate: periodFields.periodStartDate,
        periodEndDate: periodFields.scheduledEndDate,
        periodEndExclusiveDate: addLocalDays(periodFields.scheduledEndDate, 1, periodFields.timezone),
        timezone: periodFields.timezone,
      },
      previousBudget: serializeBudgetReference(previousBudget),
      newAllocation: r(newAllocation),
      approvedCarryForward: carryForward.totalCarryForward,
      finalAvailableBudget: r(newAllocation + totalCarryForward),
      carryForward,
    };
  },

  async create(userId, data) {
    requireFields(data, ['name']);
    const periodFields = createPeriodFields(data);
    const { month, year } = periodFields;
    const status = budgetStatusFrom(data);

    if (periodFields.periodType === 'calendar') {
      const existing = await BudgetModel.findForMonth(userId, month, year);
      if (existing) throw new AppError('Budget already exists for this month', 409);
    }

    await assertFinancialPeriodAvailable(userId, periodFields, status);

    const allocations = [];
    for (const allocation of data.allocations || []) {
      allocations.push(await normalizeAllocation(userId, allocation));
    }

    const incomeAllocation = p(validatePositiveAmount(data.incomeAllocation || 0, 'incomeAllocation'));
    const totalAllocations = calcBudgetTotals(allocations);

    const doc = {
      userId,
      name: sanitizeString(data.name, 150),
      ...periodFields,
      incomeAllocation,
      allocations,
      notes: sanitizeString(data.notes || '', 1000) || null,
      thresholds: data.thresholds || null,
      overAllocated: totalAllocations > incomeAllocation,
      approvedCarryForwardTotal: moneyOrNull(data.approvedCarryForwardTotal, {
        allowNegative: true,
        label: 'approvedCarryForwardTotal',
      }) ?? 0,
      carryForwardSources: [],
      status,
    };

    const budget = await BudgetModel.create(doc);
    await AuditService.log('budget', budget._id, 'create', null, doc, userId);
    invalidateUserScopedCache(userId);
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
    if (hasCustomPeriod(data)) {
      if (!isFinancialBudget(existing)) throw new AppError('Only financial-period budgets can update period dates', 400);
      const periodFields = periodFieldsFromDates({
        periodStartDate: data.periodStartDate || data.startDate || existing.periodStartDate,
        periodEndDate: data.periodEndDate || data.endDate || existing.scheduledEndDate,
        timezone: data.timezone || existing.timezone || DEFAULT_FINANCIAL_TIMEZONE,
      });
      await assertFinancialPeriodAvailable(userId, periodFields, existing.status, id);
      Object.assign(update, periodFields);
    }
    if (data.thresholds !== undefined) update.thresholds = data.thresholds || null;

    const updated = await BudgetModel.updateById(id, update, { userId });
    await AuditService.log('budget', id, 'update', existing, update, userId);
    invalidateUserScopedCache(userId);
    return serializeBudget(updated);
  },

  async delete(userId, id) {
    const existing = await getOpenBudget(userId, id);
    await BudgetModel.deleteById(id, { userId });
    await AuditService.log('budget', id, 'delete', existing, null, userId);
    invalidateUserScopedCache(userId);
    return true;
  },

  async addAllocation(userId, id, data) {
    const budget = await getOpenBudget(userId, id);
    const allocation = await normalizeAllocation(userId, data);
    const duplicate = (budget.allocations || []).some((a) => a.categoryId?.toString() === data.categoryId);
    if (duplicate) throw new AppError('Category already allocated in this budget', 409);

    const overAllocated = calcBudgetTotals([...(budget.allocations || []), allocation]) > (budget.incomeAllocation || 0);
    const created = await BudgetModel.addAllocation(id, userId, allocation, { overAllocated });
    await AuditService.log('budgetAllocation', created._id, 'create', null, allocation, userId);
    invalidateUserScopedCache(userId);
    return serializeAllocation(created);
  },

  async addAllocations(userId, id, data = {}) {
    const budget = await getOpenBudget(userId, id);
    const items = allocationPayloadsFrom(data);
    const skipDuplicates = isTrue(data.skipDuplicates);
    const { allocations, skipped } = await normalizeBulkAllocations(userId, budget, items, { skipDuplicates });

    if (allocations.length === 0) {
      return {
        budget: serializeBudget(budget),
        allocations: [],
        createdCount: 0,
        skippedCount: skipped.length,
        skipped,
      };
    }

    const overAllocated = calcBudgetTotals([...(budget.allocations || []), ...allocations]) > (budget.incomeAllocation || 0);
    const result = await BudgetModel.addAllocations(id, userId, allocations, { overAllocated });
    const updatedBudget = result.budget || (await BudgetModel.findByIdForUser(id, userId));
    const serializedAllocations = result.allocations.map(serializeAllocation);

    await AuditService.log(
      'budgetAllocation',
      id,
      'bulk-create',
      null,
      {
        createdCount: serializedAllocations.length,
        skippedCount: skipped.length,
        allocations: serializedAllocations,
        skipped,
      },
      userId
    );
    invalidateUserScopedCache(userId);

    return {
      budget: serializeBudget(updatedBudget),
      allocations: serializedAllocations,
      createdCount: serializedAllocations.length,
      skippedCount: skipped.length,
      skipped,
    };
  },

  async updateAllocation(userId, budgetId, allocationId, data) {
    const budget = await getOpenBudget(userId, budgetId);
    validateObjectId(allocationId, 'allocation ID');
    const existing = (budget.allocations || []).find((a) => a._id?.toString() === allocationId);
    if (!existing) throw new AppError('Allocation not found', 404);

    const update = {};
    if (data.plannedAmount !== undefined) update.plannedAmount = p(validatePositiveAmount(data.plannedAmount));
    if (data.rolloverMode !== undefined) update.rolloverMode = validateEnum(data.rolloverMode, ROLLOVER_MODES, 'rolloverMode');
    if (data.rolledOverAmount !== undefined)
      update.rolledOverAmount = moneyOrNull(data.rolledOverAmount, { allowNegative: true, label: 'rolledOverAmount' }) ?? 0;
    if (data.dailyLimit !== undefined) update.dailyLimit = moneyOrNull(data.dailyLimit);
    if (data.weeklyLimit !== undefined) update.weeklyLimit = moneyOrNull(data.weeklyLimit);
    if (data.monthlyLimit !== undefined) update.monthlyLimit = moneyOrNull(data.monthlyLimit);
    if (data.transactionLimit !== undefined) update.transactionLimit = moneyOrNull(data.transactionLimit);
    if (data.notes !== undefined) update.notes = sanitizeString(data.notes, 500) || null;

    const updated = await BudgetModel.updateAllocation(budgetId, userId, allocationId, update);
    await AuditService.log('budgetAllocation', allocationId, 'update', existing, update, userId);
    invalidateUserScopedCache(userId);
    return serializeBudget(updated);
  },

  async removeAllocation(userId, budgetId, allocationId) {
    const budget = await getOpenBudget(userId, budgetId);
    validateObjectId(allocationId, 'allocation ID');
    const existing = (budget.allocations || []).find((a) => a._id?.toString() === allocationId);
    if (!existing) throw new AppError('Allocation not found', 404);

    await BudgetModel.removeAllocation(budgetId, userId, allocationId);
    await AuditService.log('budgetAllocation', allocationId, 'delete', existing, null, userId);
    invalidateUserScopedCache(userId);
    return true;
  },

  async getPerformance(userId, id) {
    validateObjectId(id, 'budget ID');
    const budget = await BudgetModel.findByIdForUser(id, userId);
    if (!budget) throw new AppError('Budget not found', 404);

    const allocationCategoryIds = (budget.allocations || []).map((allocation) => allocation.categoryId?.toString());
    const range = budgetRange(budget);
    const [categories, actualRows] = await Promise.all([
      CategoryModel.findByIdsForUser(userId, allocationCategoryIds, true),
      isFinancialBudget(budget)
        ? TransactionModel.sumByCategoriesForPeriod(
            userId,
            budget._id.toString(),
            range.start,
            range.endExclusive,
            allocationCategoryIds
          )
        : TransactionModel.sumByCategoriesForMonth(userId, budget.monthKey, allocationCategoryIds),
    ]);
    const categoryMap = new Map(categories.map((c) => [c._id.toString(), c]));
    const actualByCategory = new Map(actualRows.map((row) => [row._id?.toString(), row.total || 0]));
    const rows = [];
    let totalBasePlanned = 0;
    let totalCarryForward = 0;
    let totalPlanned = 0;
    let totalActual = 0;

    for (const allocation of budget.allocations || []) {
      const categoryId = allocation.categoryId.toString();
      const actualSpent = actualByCategory.get(categoryId) || 0;
      const result = calcBudgetAllocation(allocation, actualSpent, allocation.rolledOverAmount || 0);
      const nextRollover = calcRollover(allocation, actualSpent, allocation.rolloverMode);
      totalBasePlanned += allocation.plannedAmount || 0;
      totalCarryForward += allocation.rolledOverAmount || 0;
      totalPlanned += result.planned;
      totalActual += actualSpent;
      rows.push({
        allocationId: allocation._id?.toString(),
        categoryId,
        categoryName: categoryMap.get(categoryId)?.name || null,
        categoryType: categoryMap.get(categoryId)?.type || null,
        plannedAmount: r(result.planned),
        basePlannedAmount: r(allocation.plannedAmount || 0),
        appliedCarryForward: r(allocation.rolledOverAmount || 0),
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
        basePlanned: r(totalBasePlanned),
        approvedCarryForward: r(totalCarryForward),
        availableBudget: r(totalPlanned),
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

  async resetMonth(userId, data = {}) {
    const { month, year } = monthYearFrom(data, { defaultCurrent: true });
    const monthKey = formatMonthKey(month, year);
    const dryRun = isTrue(data.dryRun);

    const [budget, snapshot, transactions] = await Promise.all([
      BudgetModel.findForMonth(userId, month, year),
      MonthlySnapshotModel.findForMonth(userId, month, year),
      TransactionModel.findByBudgetMonth(userId, monthKey),
    ]);

    const baseResult = {
      month,
      year,
      monthKey,
      dryRun,
      transactionsFound: transactions.length,
      transactionsDeleted: 0,
      accountAdjustments: [],
      budget: serializeBudgetReference(budget),
      budgetPreserved: Boolean(budget),
      categoriesRemoved: 0,
      budgetsRemoved: 0,
      snapshotFound: Boolean(snapshot),
      snapshotCleared: false,
      budgetReopened: false,
    };

    if (dryRun) return baseResult;

    if (!isTrue(data.confirm)) {
      throw new AppError('confirm=true is required to reset month data', 409);
    }

    const reset = await TransactionService.resetBudgetMonth(userId, monthKey);
    const snapshotResult = await MonthlySnapshotModel.deleteForMonth(userId, month, year);

    let updatedBudget = budget;
    let budgetReopened = false;
    if (isTrue(data.reopenBudget) && budget?.status === 'closed') {
      updatedBudget = await BudgetModel.updateById(
        budget._id.toString(),
        { status: 'active', closedAt: null },
        { userId }
      );
      budgetReopened = Boolean(updatedBudget);
    }

    const result = {
      ...baseResult,
      dryRun: false,
      transactionsDeleted: reset.transactionCount,
      accountAdjustments: reset.accountAdjustments,
      budget: serializeBudgetReference(updatedBudget),
      snapshotCleared: (snapshotResult.deletedCount || 0) > 0,
      budgetReopened,
    };

    await AuditService.log('budgetMonth', monthKey, 'reset-month', baseResult, result, userId);
    invalidateUserScopedCache(userId);
    return result;
  },

  async previewCarryForward(userId, id, data = {}) {
    validateObjectId(id, 'source budget ID');
    const sourceBudget = await BudgetModel.findByIdForUser(id, userId);
    if (!sourceBudget) throw new AppError('Source budget not found', 404);

    let targetBudget = null;
    const targetBudgetId = targetBudgetIdFrom(data);
    if (targetBudgetId) {
      targetBudget = await BudgetModel.findByIdForUser(targetBudgetId, userId);
      if (!targetBudget) throw new AppError('Target budget not found', 404);
    } else if (data.toMonth || data.toYear) {
      const to = validateMonthYear({ month: data.toMonth, year: data.toYear });
      targetBudget = await BudgetModel.findForMonth(userId, to.month, to.year);
      if (!targetBudget) throw new AppError('Target budget not found', 404);
    }

    const carryForward = await carryForwardItems(userId, sourceBudget, targetBudget, data.mode || 'configured');
    return {
      from: { budget: serializeBudgetReference(sourceBudget) },
      to: { budget: serializeBudgetReference(targetBudget) },
      appliedCount: carryForward.applied.length,
      skippedCount: carryForward.skipped.length,
      ...serializeCarryForwardResult(carryForward),
    };
  },

  async carryForward(userId, data = {}) {
    const sourceBudgetId = data.fromBudgetId || data.sourceBudgetId;
    const targetBudgetId = targetBudgetIdFrom(data);
    const mode = validateEnum(data.mode || 'configured', CARRY_FORWARD_MODES, 'mode');
    const dryRun = isTrue(data.dryRun);

    let from = null;
    let to = null;
    let fromBudget = null;
    let toBudget = null;

    if (sourceBudgetId) {
      validateObjectId(sourceBudgetId, 'sourceBudgetId');
      fromBudget = await BudgetModel.findByIdForUser(sourceBudgetId, userId);
    } else {
      from = monthYearFrom(data, { prefix: 'from' });
      fromBudget = await BudgetModel.findForMonth(userId, from.month, from.year);
    }

    if (targetBudgetId) {
      toBudget = await BudgetModel.findByIdForUser(targetBudgetId, userId);
    } else {
      if (!from) from = { month: fromBudget?.month, year: fromBudget?.year };
      to = targetMonthYearFrom(data, from);
      toBudget = await BudgetModel.findForMonth(userId, to.month, to.year);
    }

    if (!fromBudget) throw new AppError('Source budget not found', 404);
    if (!toBudget) throw new AppError('Target budget not found', 404);
    if (fromBudget._id.toString() === toBudget._id.toString()) throw new AppError('Source and target budget must be different', 400);
    if (isFinancialBudget(fromBudget) && fromBudget.status !== 'closed' && !dryRun) {
      throw new AppError('Close the source financial period before applying carry-forward', 409);
    }
    if (toBudget.status === 'closed') throw new AppError('Target budget is closed and cannot receive rollover', 409);

    if (!dryRun) {
      const existingApplication = await CarryForwardApplicationModel.findOne({
        userId,
        sourceBudgetId: new ObjectId(fromBudget._id),
        targetBudgetId: new ObjectId(toBudget._id),
      });
      if (existingApplication) throw new AppError('Carry-forward from this source budget was already applied', 409);
    }

    const carryForward = await carryForwardItems(userId, fromBudget, toBudget, mode);

    const updatedTargetBudget = dryRun
      ? toBudget
      : await (async () => {
          const sources = [];
          for (const item of carryForward.applied) {
            await CarryForwardApplicationModel.createApplication(userId, {
              sourceBudgetId: fromBudget._id.toString(),
              targetBudgetId: toBudget._id.toString(),
              sourceAllocationId: item.fromAllocationId,
              targetAllocationId: item.toAllocationId,
              categoryId: item.categoryId,
              amount: item.carryForwardAmountPaise,
              mode: item.mode,
              actualSpent: p(item.actualSpent || 0),
            });
            await BudgetModel.updateAllocationByCategory(toBudget._id.toString(), userId, item.categoryId, {
              rolledOverAmount: item.carryForwardAmountPaise,
            });
            sources.push({
              sourceBudgetId: fromBudget._id,
              targetBudgetId: toBudget._id,
              sourceAllocationId: new ObjectId(item.fromAllocationId),
              targetAllocationId: new ObjectId(item.toAllocationId),
              categoryId: new ObjectId(item.categoryId),
              amount: item.carryForwardAmountPaise,
              mode: item.mode,
            });
          }
          await BudgetModel.updateById(
            toBudget._id.toString(),
            {
              approvedCarryForwardTotal: carryForward.totalCarryForward,
              carryForwardSources: sources,
            },
            { userId }
          );
          return BudgetModel.findByIdForUser(toBudget._id.toString(), userId);
        })();

    const result = {
      dryRun,
      mode,
      from: {
        month: fromBudget.month,
        year: fromBudget.year,
        monthKey: fromBudget.monthKey,
        budget: serializeBudgetReference(fromBudget),
      },
      to: {
        month: toBudget.month,
        year: toBudget.year,
        monthKey: toBudget.monthKey,
        budget: serializeBudgetReference(updatedTargetBudget),
      },
      appliedCount: carryForward.applied.length,
      skippedCount: carryForward.skipped.length,
      ...serializeCarryForwardResult(carryForward),
    };

    if (!dryRun) {
      await AuditService.log(
        'budgetRollover',
        `${fromBudget._id.toString()}:${toBudget._id.toString()}`,
        'apply',
        null,
        result,
        userId
      );
      invalidateUserScopedCache(userId);
    }

    return result;
  },

  async close(userId, id, data = {}) {
    const budget = await getOpenBudget(userId, id);
    if (budget.status !== 'active') throw new AppError('Only active budgets can be closed', 409);

    const timezone = budget.timezone || DEFAULT_FINANCIAL_TIMEZONE;
    const todayLocal = formatLocalDate(new Date(), timezone);
    const scheduledEndDate = budget.scheduledEndDate || budget.effectiveEndDate || todayLocal;
    const requestedCloseDate = data.closeDate
      ? validateLocalDate(data.closeDate, 'closeDate')
      : todayLocal > scheduledEndDate
        ? scheduledEndDate
        : todayLocal;
    if (budget.periodStartDate && requestedCloseDate < budget.periodStartDate) {
      throw new AppError('closeDate cannot be before the period start date', 400);
    }
    if (scheduledEndDate && requestedCloseDate > scheduledEndDate) {
      throw new AppError('closeDate cannot be after the scheduled period end date', 400);
    }

    const effectiveEndExclusiveDate = addLocalDays(requestedCloseDate, 1, timezone);
    const closed = await BudgetModel.close(id, userId, {
      effectiveEndDate: requestedCloseDate,
      effectiveEndExclusiveUtc: localDateToUtcStart(effectiveEndExclusiveDate, timezone),
      closedEffectiveDate: requestedCloseDate,
      closeReason: sanitizeString(data.reason || '', 500) || null,
    });
    if (!closed) throw new AppError('Budget could not be closed', 409);

    const performance = await this.getPerformance(userId, id);
    const carryForward = serializeCarryForwardResult(await carryForwardItems(userId, closed, null, data.mode || 'configured'));
    const periodSnapshot = await PeriodSnapshotModel.upsertForBudget(userId, id, {
      periodStartDate: closed.periodStartDate || null,
      scheduledEndDate: closed.scheduledEndDate || null,
      effectiveEndDate: closed.effectiveEndDate || null,
      periodStartUtc: closed.periodStartUtc || null,
      effectiveEndExclusiveUtc: closed.effectiveEndExclusiveUtc || null,
      timezone,
      summary: performance.totals,
      allocations: performance.allocations,
      carryForwardSummary: carryForward,
      status: 'closed',
      closedAt: new Date(),
      closedEffectiveDate: requestedCloseDate,
    });
    await MonthlySnapshotModel.upsertForMonth(userId, budget.month, budget.year, {
      budgetId: budget._id,
      summary: performance.totals,
      allocations: performance.allocations,
      status: 'closed',
      closedAt: new Date(),
    });
    await BudgetModel.updateById(id, { closingSnapshotId: periodSnapshot._id }, { userId });
    await AuditService.log('budget', id, 'close', budget, { summary: performance.totals, carryForward }, userId);
    invalidateUserScopedCache(userId);
    return {
      budget: serializeBudget({ ...closed, closingSnapshotId: periodSnapshot._id }),
      snapshot: periodSnapshot,
      carryForward,
    };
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

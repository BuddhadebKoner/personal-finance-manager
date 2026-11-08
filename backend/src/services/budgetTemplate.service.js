import { ObjectId } from 'mongodb';
import { BudgetTemplateModel } from '../models/budgetTemplate.model.js';
import { CategoryModel } from '../models/category.model.js';
import { AuditService } from './audit.service.js';
import { BudgetService } from './budget.service.js';
import { AppError } from '../utils/response.utils.js';
import { p, r } from '../utils/decimal.utils.js';
import { validateObjectId } from '../validators/common.validator.js';
import {
  requireFields,
  sanitizeString,
  validateEnum,
  validatePositiveAmount,
} from '../validators/common.validator.js';
import { ROLLOVER_MODES } from '../constants/index.js';

function serialize(template) {
  if (!template) return null;
  return {
    ...template,
    incomeAllocation: r(template.incomeAllocation || 0),
    allocations: (template.allocations || []).map((a) => ({
      ...a,
      categoryId: a.categoryId?.toString?.() || a.categoryId,
      plannedAmount: r(a.plannedAmount || 0),
    })),
  };
}

async function normalizeAllocations(userId, allocations = []) {
  const normalized = [];
  for (const allocation of allocations) {
    requireFields(allocation, ['categoryId', 'plannedAmount']);
    validateObjectId(allocation.categoryId, 'categoryId');
    const category = await CategoryModel.findByIdForUser(allocation.categoryId, userId);
    if (!category) throw new AppError('Category not found', 404);
    if (allocation.rolloverMode) validateEnum(allocation.rolloverMode, ROLLOVER_MODES, 'rolloverMode');
    normalized.push({
      categoryId: new ObjectId(allocation.categoryId),
      plannedAmount: p(validatePositiveAmount(allocation.plannedAmount)),
      rolloverMode: allocation.rolloverMode || 'none',
      notes: sanitizeString(allocation.notes || '', 500) || null,
    });
  }
  return normalized;
}

export const BudgetTemplateService = {
  async getAll(userId) {
    const templates = await BudgetTemplateModel.findAllForUser(userId);
    return templates.map(serialize);
  },

  async getById(userId, id) {
    validateObjectId(id, 'template ID');
    const template = await BudgetTemplateModel.findByIdForUser(id, userId);
    if (!template) throw new AppError('Budget template not found', 404);
    return serialize(template);
  },

  async create(userId, data) {
    requireFields(data, ['name']);
    const doc = {
      userId,
      name: sanitizeString(data.name, 150),
      description: sanitizeString(data.description || '', 500) || null,
      incomeAllocation: p(validatePositiveAmount(data.incomeAllocation || 0, 'incomeAllocation')),
      allocations: await normalizeAllocations(userId, data.allocations || []),
      status: 'active',
    };
    const template = await BudgetTemplateModel.create(doc);
    await AuditService.log('budgetTemplate', template._id, 'create', null, doc, userId);
    return serialize(template);
  },

  async update(userId, id, data) {
    validateObjectId(id, 'template ID');
    const existing = await BudgetTemplateModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Budget template not found', 404);

    const update = {};
    if (data.name !== undefined) update.name = sanitizeString(data.name, 150);
    if (data.description !== undefined) update.description = sanitizeString(data.description, 500) || null;
    if (data.incomeAllocation !== undefined) update.incomeAllocation = p(validatePositiveAmount(data.incomeAllocation));
    if (data.allocations !== undefined) update.allocations = await normalizeAllocations(userId, data.allocations);

    const updated = await BudgetTemplateModel.updateById(id, update, { userId });
    await AuditService.log('budgetTemplate', id, 'update', existing, update, userId);
    return serialize(updated);
  },

  async delete(userId, id) {
    validateObjectId(id, 'template ID');
    const existing = await BudgetTemplateModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Budget template not found', 404);
    await BudgetTemplateModel.deleteById(id, { userId });
    await AuditService.log('budgetTemplate', id, 'delete', existing, null, userId);
    return true;
  },

  async apply(userId, id, data) {
    validateObjectId(id, 'template ID');
    const template = await BudgetTemplateModel.findByIdForUser(id, userId);
    if (!template) throw new AppError('Budget template not found', 404);

    return BudgetService.create(userId, {
      name: data.name || `${template.name} ${data.periodStartDate || data.month}/${data.periodEndDate || data.year}`,
      month: data.month,
      year: data.year,
      periodStartDate: data.periodStartDate || data.startDate,
      periodEndDate: data.periodEndDate || data.endDate,
      timezone: data.timezone,
      periodType: data.periodType,
      status: data.status,
      incomeAllocation: data.incomeAllocation ?? r(template.incomeAllocation || 0),
      notes: data.notes,
      allocations: (template.allocations || []).map((a) => ({
        categoryId: a.categoryId.toString(),
        plannedAmount: r(a.plannedAmount || 0),
        rolloverMode: a.rolloverMode,
        notes: a.notes,
      })),
    });
  },
};

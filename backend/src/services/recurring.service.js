import { RecurringRuleModel } from '../models/recurringRule.model.js';
import { AuditService } from './audit.service.js';
import { TransactionService } from './transaction.service.js';
import { AppError } from '../utils/response.utils.js';
import {
  requireFields,
  sanitizeString,
  validateDate,
  validateEnum,
  validateObjectId,
} from '../validators/common.validator.js';
import { RECURRING_FREQUENCIES } from '../constants/index.js';
import { addMonths } from '../utils/date.utils.js';

function nextRun(date, frequency) {
  const d = new Date(date);
  if (frequency === 'daily') d.setUTCDate(d.getUTCDate() + 1);
  if (frequency === 'weekly') d.setUTCDate(d.getUTCDate() + 7);
  if (frequency === 'monthly') return addMonths(d, 1);
  if (frequency === 'yearly') d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d;
}

export const RecurringService = {
  async getAll(userId) {
    return RecurringRuleModel.findAllForUser(userId);
  },

  async create(userId, data) {
    requireFields(data, ['name', 'frequency', 'nextRunAt', 'payload']);
    validateEnum(data.frequency, RECURRING_FREQUENCIES, 'frequency');
    const doc = {
      userId,
      name: sanitizeString(data.name, 150),
      frequency: data.frequency,
      nextRunAt: validateDate(data.nextRunAt, 'nextRunAt'),
      kind: data.kind || 'transaction',
      payload: data.payload,
      status: 'active',
    };
    const rule = await RecurringRuleModel.create(doc);
    await AuditService.log('recurringRule', rule._id, 'create', null, doc, userId);
    return rule;
  },

  async update(userId, id, data) {
    validateObjectId(id, 'recurring rule ID');
    const existing = await RecurringRuleModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Recurring rule not found', 404);
    const update = {};
    if (data.name !== undefined) update.name = sanitizeString(data.name, 150);
    if (data.frequency !== undefined) update.frequency = validateEnum(data.frequency, RECURRING_FREQUENCIES, 'frequency');
    if (data.nextRunAt !== undefined) update.nextRunAt = validateDate(data.nextRunAt, 'nextRunAt');
    if (data.payload !== undefined) update.payload = data.payload;
    if (data.status !== undefined) update.status = data.status;
    const updated = await RecurringRuleModel.updateById(id, update, { userId });
    await AuditService.log('recurringRule', id, 'update', existing, update, userId);
    return updated;
  },

  async archive(userId, id) {
    validateObjectId(id, 'recurring rule ID');
    const existing = await RecurringRuleModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Recurring rule not found', 404);
    const updated = await RecurringRuleModel.archiveById(id, { userId });
    await AuditService.log('recurringRule', id, 'archive', existing, { status: 'archived' }, userId);
    return updated;
  },

  async execute(userId, id) {
    validateObjectId(id, 'recurring rule ID');
    const rule = await RecurringRuleModel.findByIdForUser(id, userId);
    if (!rule) throw new AppError('Recurring rule not found', 404);
    if (rule.kind !== 'transaction') throw new AppError('Only transaction recurring rules can be executed now', 400);
    const transaction = await TransactionService.create(userId, {
      ...rule.payload,
      date: rule.payload.date || new Date().toISOString(),
    });
    const updated = await RecurringRuleModel.updateById(
      id,
      { lastRunAt: new Date(), nextRunAt: nextRun(rule.nextRunAt || new Date(), rule.frequency) },
      { userId }
    );
    await AuditService.log('recurringRule', id, 'apply', rule, { transactionId: transaction._id }, userId);
    return { rule: updated, transaction };
  },
};

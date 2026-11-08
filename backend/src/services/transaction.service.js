import { ObjectId } from 'mongodb';
import { TransactionModel } from '../models/transaction.model.js';
import { AccountModel } from '../models/account.model.js';
import { BudgetModel } from '../models/budget.model.js';
import { CategoryModel } from '../models/category.model.js';
import { AuditService } from './audit.service.js';
import { getClient } from '../config/db.config.js';
import { invalidateUserScopedCache } from '../utils/cache.utils.js';
import { p, r } from '../utils/decimal.utils.js';
import { AppError } from '../utils/response.utils.js';
import { TRANSACTION_TYPES, PAYMENT_METHODS } from '../constants/index.js';
import {
  requireFields,
  validateEnum,
  validatePositiveAmount,
  validateDate,
  sanitizeString,
  validateObjectId,
} from '../validators/common.validator.js';
import { isValidObjectId } from '../utils/objectid.utils.js';
import { formatMonthKey } from '../utils/date.utils.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.utils.js';

function serialize(t) {
  if (!t) return null;
  return { ...t, amount: r(t.amount) };
}

function balanceDelta(type, amount) {
  // Returns [sourceDelta, destDelta]
  switch (type) {
    case 'income': return [amount, null];
    case 'expense': return [-amount, null];
    case 'transfer': return [-amount, amount];
    case 'savings': return [-amount, null];
    case 'investment': return [-amount, null];
    case 'loan-payment': return [-amount, null];
    case 'loan-disbursement': return [amount, null];
    default: return [0, null];
  }
}

function addAccountDelta(deltas, accountId, delta) {
  if (!accountId || !delta) return;
  const key = accountId.toString();
  deltas.set(key, (deltas.get(key) || 0) + delta);
}

function serializeAccountDeltas(deltas) {
  return Array.from(deltas.entries()).map(([accountId, delta]) => ({
    accountId,
    delta: r(delta),
  }));
}

function invalidateTransactionCaches(userId) {
  invalidateUserScopedCache(userId);
}

function isTrue(value) {
  return value === true || value === 'true';
}

function calendarMonthKeyForDate(date) {
  return formatMonthKey(date.getUTCMonth() + 1, date.getUTCFullYear());
}

function hasField(data, key) {
  return Object.prototype.hasOwnProperty.call(data, key);
}

function oidString(value) {
  return value?.toString?.() || value;
}

function maybeObjectId(value) {
  return value ? new ObjectId(value) : null;
}

function addTransactionDeltas(deltas, transaction, multiplier = 1) {
  const [sourceDelta, destDelta] = balanceDelta(transaction.type, transaction.amount);
  if (sourceDelta !== null) addAccountDelta(deltas, transaction.accountId, sourceDelta * multiplier);
  if (destDelta !== null && transaction.toAccountId) addAccountDelta(deltas, transaction.toAccountId, destDelta * multiplier);
}

function accountDeltasForReplacement(existing, next) {
  const deltas = new Map();
  addTransactionDeltas(deltas, existing, -1);
  addTransactionDeltas(deltas, next, 1);
  return deltas;
}

function transactionUnsupported(error) {
  const message = String(error?.message || '').toLowerCase();
  return (
    error?.code === 20 ||
    error?.codeName === 'IllegalOperation' ||
    message.includes('transaction numbers are only allowed') ||
    message.includes('replica set member or mongos')
  );
}

async function applyAccountDeltas(userId, deltas, { session } = {}) {
  const applied = [];
  for (const [accountId, delta] of deltas.entries()) {
    if (!delta) continue;
    const result = await AccountModel.col().updateOne(
      { _id: new ObjectId(accountId), userId },
      { $inc: { currentBalance: delta }, $set: { updatedAt: new Date() } },
      { session }
    );
    if (result.matchedCount !== 1) throw new AppError('Account balance update failed', 409);
    applied.push([accountId, delta]);
  }
  return applied;
}

async function rollbackAccountDeltas(userId, applied) {
  for (const [accountId, delta] of [...applied].reverse()) {
    try {
      await AccountModel.col().updateOne(
        { _id: new ObjectId(accountId), userId },
        { $inc: { currentBalance: -delta }, $set: { updatedAt: new Date() } }
      );
    } catch (error) {
      console.error('Transaction update rollback failed:', error.message);
    }
  }
}

async function writeTransactionReplacement(userId, id, update, deltas, { session } = {}) {
  await applyAccountDeltas(userId, deltas, { session });
  const result = await TransactionModel.col().findOneAndUpdate(
    { _id: new ObjectId(id), userId, status: { $ne: 'deleted' } },
    { $set: { ...update, updatedAt: new Date() } },
    { returnDocument: 'after', session }
  );
  const updated = result?.value || result;
  if (!updated) throw new AppError('Transaction update failed', 409);
  return updated;
}

async function writeTransactionReplacementWithRollback(userId, id, update, deltas) {
  const applied = [];
  try {
    applied.push(...await applyAccountDeltas(userId, deltas));
    const result = await TransactionModel.col().findOneAndUpdate(
      { _id: new ObjectId(id), userId, status: { $ne: 'deleted' } },
      { $set: { ...update, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
    const updated = result?.value || result;
    if (!updated) throw new AppError('Transaction update failed', 409);
    return updated;
  } catch (error) {
    await rollbackAccountDeltas(userId, applied);
    throw error;
  }
}

async function writeTransactionReplacementConsistently(userId, id, update, deltas) {
  let session = null;
  try {
    session = getClient().startSession();
    let updated = null;
    await session.withTransaction(async () => {
      updated = await writeTransactionReplacement(userId, id, update, deltas, { session });
    });
    return updated;
  } catch (error) {
    if (transactionUnsupported(error)) {
      return writeTransactionReplacementWithRollback(userId, id, update, deltas);
    }
    throw error;
  } finally {
    if (session) await session.endSession();
  }
}

async function periodForTransactionDate(userId, date, data = {}) {
  if (data.financialPeriodId) {
    validateObjectId(data.financialPeriodId, 'financialPeriodId');
    const budget = await BudgetModel.findByIdForUser(data.financialPeriodId, userId);
    if (!budget) throw new AppError('Financial period not found', 404);
    if (budget.status === 'closed' && !isTrue(data.allowClosedPeriodCorrection)) {
      throw new AppError('This transaction belongs to a closed financial period', 409);
    }
    if (budget.periodStartUtc && budget.effectiveEndExclusiveUtc) {
      if (date < budget.periodStartUtc || date >= budget.effectiveEndExclusiveUtc) {
        throw new AppError('Transaction date is outside the selected financial period', 400);
      }
    }
    return budget;
  }

  const active = await BudgetModel.findPeriodContainingDate(userId, date, ['active']);
  if (active) return active;

  const closed = await BudgetModel.findPeriodContainingDate(userId, date, ['closed']);
  if (closed && !isTrue(data.allowClosedPeriodCorrection)) {
    throw new AppError('This transaction date belongs to a closed financial period', 409);
  }
  return closed || null;
}

async function assertOpenTransactionPeriod(userId, transaction) {
  if (!transaction.financialPeriodId) return;
  const budget = await BudgetModel.findByIdForUser(transaction.financialPeriodId.toString(), userId);
  if (budget?.status === 'closed') throw new AppError('Transactions in closed financial periods cannot be changed', 409);
}

export const TransactionService = {
  async getAll(userId, query = {}) {
    const pagination = parsePagination(query);
    const filter = {};

    if (query.type) filter.type = query.type;
    if (query.categoryId === 'uncategorised') {
      filter.categoryId = null;
    } else if (query.categoryId && isValidObjectId(query.categoryId)) {
      filter.categoryId = new ObjectId(query.categoryId);
    }
    if (query.accountId && isValidObjectId(query.accountId))
      filter.accountId = new ObjectId(query.accountId);
    if (query.financialPeriodId && isValidObjectId(query.financialPeriodId))
      filter.financialPeriodId = new ObjectId(query.financialPeriodId);
    if (query.month && query.year)
      filter.budgetMonth = formatMonthKey(parseInt(query.month), parseInt(query.year));
    if (query.from || query.to) {
      filter.date = {};
      if (query.from) filter.date.$gte = new Date(query.from);
      if (query.to) filter.date.$lte = new Date(query.to);
    }
    if (query.search) {
      filter.$or = [
        { description: { $regex: sanitizeString(query.search, 100), $options: 'i' } },
        { notes: { $regex: sanitizeString(query.search, 100), $options: 'i' } },
      ];
    }

    const sort = { date: -1, createdAt: -1 };
    const { docs, total } = await TransactionModel.findPaginated(userId, filter, {
      ...pagination,
      sort,
    });

    return {
      transactions: docs.map(serialize),
      pagination: buildPaginationMeta(pagination.page, pagination.limit, total),
    };
  },

  async getById(userId, id) {
    validateObjectId(id, 'transaction ID');
    const t = await TransactionModel.findById(id, { userId, status: { $ne: 'deleted' } });
    if (!t) throw new AppError('Transaction not found', 404);
    return serialize(t);
  },

  async create(userId, data) {
    requireFields(data, ['amount', 'type', 'date', 'accountId']);
    validateEnum(data.type, TRANSACTION_TYPES, 'type');

    const amount = p(validatePositiveAmount(data.amount));
    const date = validateDate(data.date);
    validateObjectId(data.accountId, 'accountId');

    if (data.categoryId) validateObjectId(data.categoryId, 'categoryId');
    if (data.toAccountId) validateObjectId(data.toAccountId, 'toAccountId');
    if (data.paymentMethod) validateEnum(data.paymentMethod, PAYMENT_METHODS, 'paymentMethod');
    if (data.type === 'transfer' && !data.toAccountId)
      throw new AppError('toAccountId required for transfer', 400);

    // Verify account exists
    const account = await AccountModel.findByIdForUser(data.accountId, userId);
    if (!account) throw new AppError('Account not found', 404);

    let toAccount = null;
    if (data.toAccountId) {
      toAccount = await AccountModel.findByIdForUser(data.toAccountId, userId);
      if (!toAccount) throw new AppError('Destination account not found', 404);
    }

    // Verify category if provided
    if (data.categoryId) {
      const cat = await CategoryModel.findByIdForUser(data.categoryId, userId);
      if (!cat) throw new AppError('Category not found', 404);
    }

    const budgetMonth = data.budgetMonth || calendarMonthKeyForDate(date);
    const financialPeriod = await periodForTransactionDate(userId, date, data);

    const doc = {
      userId,
      type: data.type,
      amount,
      categoryId: data.categoryId ? new ObjectId(data.categoryId) : null,
      subcategoryId: data.subcategoryId ? new ObjectId(data.subcategoryId) : null,
      date,
      accountId: new ObjectId(data.accountId),
      toAccountId: data.toAccountId ? new ObjectId(data.toAccountId) : null,
      paymentMethod: data.paymentMethod || null,
      description: sanitizeString(data.description || '', 500),
      notes: sanitizeString(data.notes || '', 500),
      isRecurring: !!data.isRecurring,
      recurringRuleId: data.recurringRuleId ? new ObjectId(data.recurringRuleId) : null,
      budgetMonth,
      calendarMonthKey: calendarMonthKeyForDate(date),
      financialPeriodId: financialPeriod?._id || null,
      status: 'active',
    };

    const txn = await TransactionModel.create(doc);

    // Update balances
    const [sourceDelta, destDelta] = balanceDelta(data.type, amount);
    if (sourceDelta !== null) {
      await AccountModel.atomicBalanceUpdate(data.accountId, userId, sourceDelta);
    }
    if (destDelta !== null && data.toAccountId) {
      await AccountModel.atomicBalanceUpdate(data.toAccountId, userId, destDelta);
    }

    invalidateTransactionCaches(userId);

    await AuditService.log('transaction', txn._id, 'create', null, doc, userId);
    return serialize(txn);
  },

  async update(userId, id, data) {
    validateObjectId(id, 'transaction ID');
    const existing = await TransactionModel.findById(id, { userId, status: { $ne: 'deleted' } });
    if (!existing) throw new AppError('Transaction not found', 404);
    if (!isTrue(data.allowClosedPeriodCorrection)) await assertOpenTransactionPeriod(userId, existing);

    const nextType = hasField(data, 'type') ? validateEnum(data.type, TRANSACTION_TYPES, 'type') : existing.type;
    const nextAmount = hasField(data, 'amount') ? p(validatePositiveAmount(data.amount, 'amount')) : existing.amount;
    const nextDate = hasField(data, 'date') ? validateDate(data.date) : existing.date;
    const nextAccountId = hasField(data, 'accountId')
      ? validateObjectId(data.accountId, 'accountId')
      : oidString(existing.accountId);
    const nextToAccountId = nextType === 'transfer'
      ? hasField(data, 'toAccountId')
        ? validateObjectId(data.toAccountId, 'toAccountId')
        : oidString(existing.toAccountId)
      : null;
    const nextCategoryId = nextType === 'transfer'
      ? null
      : hasField(data, 'categoryId')
        ? data.categoryId
          ? validateObjectId(data.categoryId, 'categoryId')
          : null
        : oidString(existing.categoryId);

    if (nextType === 'transfer' && !nextToAccountId) throw new AppError('toAccountId required for transfer', 400);
    if (nextType === 'transfer' && nextToAccountId === nextAccountId) {
      throw new AppError('Transfer source and destination accounts must be different', 400);
    }

    const account = await AccountModel.findByIdForUser(nextAccountId, userId);
    if (!account || account.status === 'archived') throw new AppError('Account not found', 404);
    if (nextToAccountId) {
      const toAccount = await AccountModel.findByIdForUser(nextToAccountId, userId);
      if (!toAccount || toAccount.status === 'archived') throw new AppError('Destination account not found', 404);
    }
    if (nextCategoryId) {
      const category = await CategoryModel.findByIdForUser(nextCategoryId, userId);
      if (!category || category.status === 'archived') throw new AppError('Category not found', 404);
    }

    const paymentMethod = hasField(data, 'paymentMethod')
      ? data.paymentMethod
        ? validateEnum(data.paymentMethod, PAYMENT_METHODS, 'paymentMethod')
        : null
      : existing.paymentMethod || null;
    const financialPeriod = await periodForTransactionDate(userId, nextDate, data);
    const update = {
      type: nextType,
      amount: nextAmount,
      date: nextDate,
      accountId: new ObjectId(nextAccountId),
      toAccountId: maybeObjectId(nextToAccountId),
      categoryId: maybeObjectId(nextCategoryId),
      paymentMethod,
      budgetMonth: calendarMonthKeyForDate(nextDate),
      calendarMonthKey: calendarMonthKeyForDate(nextDate),
      financialPeriodId: financialPeriod?._id || null,
    };

    if (hasField(data, 'description')) update.description = sanitizeString(data.description || '', 500);
    if (hasField(data, 'notes')) update.notes = sanitizeString(data.notes || '', 500);

    const nextTransaction = { ...existing, ...update };
    const deltas = accountDeltasForReplacement(existing, nextTransaction);
    const updated = await writeTransactionReplacementConsistently(userId, id, update, deltas);
    await AuditService.log(
      'transaction',
      id,
      isTrue(data.allowClosedPeriodCorrection) ? 'correction' : 'update',
      existing,
      updated,
      userId
    );
    invalidateTransactionCaches(userId);
    return serialize(updated);
  },

  async delete(userId, id) {
    validateObjectId(id, 'transaction ID');
    const existing = await TransactionModel.findById(id, { userId, status: { $ne: 'deleted' } });
    if (!existing) throw new AppError('Transaction not found', 404);
    await assertOpenTransactionPeriod(userId, existing);

    // Reverse the balance effect
    const [sourceDelta, destDelta] = balanceDelta(existing.type, existing.amount);
    if (sourceDelta !== null) {
      await AccountModel.atomicBalanceUpdate(existing.accountId.toString(), userId, -sourceDelta);
    }
    if (destDelta !== null && existing.toAccountId) {
      await AccountModel.atomicBalanceUpdate(existing.toAccountId.toString(), userId, -destDelta);
    }

    await TransactionModel.updateById(id, { status: 'deleted' }, { userId });
    await AuditService.log('transaction', id, 'delete', existing, { status: 'deleted' }, userId);

    invalidateTransactionCaches(userId);
    return true;
  },

  async resetBudgetMonth(userId, monthKey) {
    const transactions = await TransactionModel.findByBudgetMonth(userId, monthKey);
    if (transactions.length === 0) {
      return {
        transactionCount: 0,
        transactionIds: [],
        accountAdjustments: [],
      };
    }

    const accountDeltas = new Map();
    for (const transaction of transactions) {
      const [sourceDelta, destDelta] = balanceDelta(transaction.type, transaction.amount);
      if (sourceDelta !== null) {
        addAccountDelta(accountDeltas, transaction.accountId, -sourceDelta);
      }
      if (destDelta !== null && transaction.toAccountId) {
        addAccountDelta(accountDeltas, transaction.toAccountId, -destDelta);
      }
    }

    for (const [accountId, delta] of accountDeltas.entries()) {
      await AccountModel.atomicBalanceUpdate(accountId, userId, delta);
    }

    const transactionIds = transactions.map((transaction) => transaction._id);
    const result = await TransactionModel.col().updateMany(
      { _id: { $in: transactionIds }, userId, status: { $ne: 'deleted' } },
      { $set: { status: 'deleted', updatedAt: new Date() } }
    );

    const summary = {
      monthKey,
      transactionCount: result.modifiedCount ?? transactions.length,
      transactionIds: transactionIds.map((id) => id.toString()),
      accountAdjustments: serializeAccountDeltas(accountDeltas),
    };

    await AuditService.log('transactionMonth', monthKey, 'reset-month', null, summary, userId);
    invalidateTransactionCaches(userId);

    return summary;
  },

  async getSummary(userId, query = {}) {
    const filter = { status: { $ne: 'deleted' } };
    if (query.financialPeriodId && isValidObjectId(query.financialPeriodId))
      filter.financialPeriodId = new ObjectId(query.financialPeriodId);
    if (query.month && query.year)
      filter.budgetMonth = formatMonthKey(parseInt(query.month), parseInt(query.year));
    if (query.from || query.to) {
      filter.date = {};
      if (query.from) filter.date.$gte = new Date(query.from);
      if (query.to) filter.date.$lte = new Date(query.to);
    }
    const pipeline = [
      { $match: { userId, ...filter } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ];
    const rows = await TransactionModel.aggregate(pipeline);
    return Object.fromEntries(rows.map((row) => [row._id, { total: r(row.total), count: row.count }]));
  },
};

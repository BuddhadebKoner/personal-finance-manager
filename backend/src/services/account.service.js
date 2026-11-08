import { AccountModel } from '../models/account.model.js';
import { AuditService } from './audit.service.js';
import { cache, invalidateUserScopedCache } from '../utils/cache.utils.js';
import { p, r } from '../utils/decimal.utils.js';
import { AppError } from '../utils/response.utils.js';
import { CACHE_KEYS, ACCOUNT_TYPES } from '../constants/index.js';
import { validateEnum, requireFields, sanitizeString } from '../validators/common.validator.js';
import { isValidObjectId } from '../utils/objectid.utils.js';

function serialize(a) {
  if (!a) return null;
  return { ...a, openingBalance: r(a.openingBalance), currentBalance: r(a.currentBalance) };
}

export const AccountService = {
  async getAll(userId) {
    const key = CACHE_KEYS.ACCOUNTS(userId);
    const hit = cache.get(key);
    if (hit) return hit;
    const accounts = await AccountModel.findAllForUser(userId);
    const result = accounts.map(serialize);
    cache.set(key, result);
    return result;
  },

  async getById(userId, id) {
    if (!isValidObjectId(id)) throw new AppError('Invalid account ID', 400);
    const account = await AccountModel.findByIdForUser(id, userId);
    if (!account) throw new AppError('Account not found', 404);
    return serialize(account);
  },

  async create(userId, data) {
    requireFields(data, ['name', 'type']);
    validateEnum(data.type, ACCOUNT_TYPES, 'type');

    const doc = {
      userId,
      name: sanitizeString(data.name, 100),
      type: data.type,
      openingBalance: p(data.openingBalance || 0),
      currentBalance: p(data.openingBalance || 0),
      institution: sanitizeString(data.institution || '', 100) || null,
      status: 'active',
    };

    const account = await AccountModel.create(doc);
    await AuditService.log('account', account._id, 'create', null, doc, userId);
    invalidateUserScopedCache(userId);
    return serialize(account);
  },

  async update(userId, id, data) {
    if (!isValidObjectId(id)) throw new AppError('Invalid account ID', 400);
    const existing = await AccountModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Account not found', 404);

    const update = {};
    if (data.name !== undefined) update.name = sanitizeString(data.name, 100);
    if (data.institution !== undefined) update.institution = sanitizeString(data.institution, 100);
    if (data.type !== undefined) validateEnum(data.type, ACCOUNT_TYPES, 'type') && (update.type = data.type);

    const updated = await AccountModel.updateById(id, update, { userId });
    await AuditService.log('account', id, 'update', existing, update, userId);
    invalidateUserScopedCache(userId);
    return serialize(updated);
  },

  async archive(userId, id) {
    if (!isValidObjectId(id)) throw new AppError('Invalid account ID', 400);
    const existing = await AccountModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Account not found', 404);

    const updated = await AccountModel.archiveById(id, { userId });
    await AuditService.log('account', id, 'archive', existing, { status: 'archived' }, userId);
    invalidateUserScopedCache(userId);
    return serialize(updated);
  },

  async invalidateCache(userId) {
    invalidateUserScopedCache(userId);
  },
};

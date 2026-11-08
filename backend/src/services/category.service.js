import { ObjectId } from 'mongodb';
import { CategoryModel } from '../models/category.model.js';
import { AuditService } from './audit.service.js';
import { cache, invalidateUserScopedCache } from '../utils/cache.utils.js';
import { AppError } from '../utils/response.utils.js';
import { CACHE_KEYS, CATEGORY_TYPES } from '../constants/index.js';
import {
  validateEnum,
  requireFields,
  sanitizeString,
  validateObjectId,
} from '../validators/common.validator.js';
import { isValidObjectId } from '../utils/objectid.utils.js';

export const CategoryService = {
  async getAll(userId, type = null, includeArchived = false) {
    const key = CACHE_KEYS.CATEGORIES(userId) + (type || '') + (includeArchived ? ':a' : '');
    const hit = cache.get(key);
    if (hit) return hit;
    const cats = await CategoryModel.findAllForUser(userId, type, includeArchived);
    cache.set(key, cats);
    return cats;
  },

  async getTree(userId) {
    const key = CACHE_KEYS.CATEGORIES_TREE(userId);
    const hit = cache.get(key);
    if (hit) return hit;
    const tree = await CategoryModel.buildTree(userId);
    cache.set(key, tree);
    return tree;
  },

  async getById(userId, id) {
    validateObjectId(id, 'category ID');
    const cat = await CategoryModel.findByIdForUser(id, userId);
    if (!cat) throw new AppError('Category not found', 404);
    return cat;
  },

  async create(userId, data) {
    requireFields(data, ['name', 'type']);
    validateEnum(data.type, CATEGORY_TYPES, 'type');

    if (data.parentId) {
      validateObjectId(data.parentId, 'parentId');
      const parent = await CategoryModel.findByIdForUser(data.parentId, userId);
      if (!parent) throw new AppError('Parent category not found', 404);
      if (parent.type !== data.type) throw new AppError('Child must have same type as parent', 400);
    }

    const name = sanitizeString(data.name, 100);
    const parentId = data.parentId ? new ObjectId(data.parentId) : null;

    const exists = await CategoryModel.existsByName(userId, name, data.type, data.parentId);
    if (exists) throw new AppError('Category name already exists in this context', 409);

    const doc = {
      userId,
      name,
      type: data.type,
      parentId,
      icon: sanitizeString(data.icon || '', 50) || null,
      color: data.color || null,
      description: sanitizeString(data.description || '', 500) || null,
      status: 'active',
    };

    const cat = await CategoryModel.create(doc);
    await AuditService.log('category', cat._id, 'create', null, doc, userId);
    this._invalidateCache(userId);
    return cat;
  },

  async update(userId, id, data) {
    validateObjectId(id, 'category ID');
    const existing = await CategoryModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Category not found', 404);

    const update = {};
    if (data.name !== undefined) {
      const name = sanitizeString(data.name, 100);
      const exists = await CategoryModel.existsByName(userId, name, existing.type, existing.parentId?.toString(), id);
      if (exists) throw new AppError('Category name already exists in this context', 409);
      update.name = name;
    }
    if (data.icon !== undefined) update.icon = sanitizeString(data.icon, 50);
    if (data.color !== undefined) update.color = data.color;
    if (data.description !== undefined) update.description = sanitizeString(data.description, 500);

    const updated = await CategoryModel.updateById(id, update, { userId });
    await AuditService.log('category', id, 'update', existing, update, userId);
    this._invalidateCache(userId);
    return updated;
  },

  async archive(userId, id) {
    validateObjectId(id, 'category ID');
    const existing = await CategoryModel.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Category not found', 404);

    // Check for active children
    const children = await CategoryModel.findChildren(id, userId);
    if (children.length) throw new AppError('Archive children first', 400);

    const updated = await CategoryModel.archiveById(id, { userId });
    await AuditService.log('category', id, 'archive', existing, { status: 'archived' }, userId);
    this._invalidateCache(userId);
    return updated;
  },

  _invalidateCache(userId) {
    invalidateUserScopedCache(userId);
  },
};

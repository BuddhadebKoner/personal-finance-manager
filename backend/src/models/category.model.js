import { ObjectId } from 'mongodb';
import { getDb } from '../config/db.config.js';
import { createModel } from './base.model.js';

const base = createModel('categories');

export const CategoryModel = {
  ...base,

  async findAllForUser(userId, type = null, includeArchived = false) {
    const filter = { userId };
    if (type) filter.type = type;
    if (!includeArchived) filter.status = { $ne: 'archived' };
    return base.findAll(filter, { sort: { type: 1, name: 1 } });
  },

  async findByIdForUser(id, userId) {
    return base.findById(id, { userId });
  },

  async findByIdsForUser(userId, ids = [], includeArchived = false) {
    const objectIds = ids.filter(Boolean).map((id) => new ObjectId(id));
    if (objectIds.length === 0) return [];

    const filter = { userId, _id: { $in: objectIds } };
    if (!includeArchived) filter.status = { $ne: 'archived' };
    return base.findAll(filter, { sort: { type: 1, name: 1 } });
  },

  async findDisplayByIdsForUser(userId, ids = [], includeArchived = false) {
    const objectIds = ids.filter(Boolean).map((id) => new ObjectId(id));
    if (objectIds.length === 0) return [];

    const filter = { userId, _id: { $in: objectIds } };
    if (!includeArchived) filter.status = { $ne: 'archived' };
    return base
      .col()
      .find(filter, {
        sort: { type: 1, name: 1 },
        projection: { _id: 1, name: 1, icon: 1, color: 1 },
      })
      .toArray();
  },

  async findChildren(parentId, userId) {
    return base.findAll({ parentId: new ObjectId(parentId), userId, status: { $ne: 'archived' } });
  },

  async existsByName(userId, name, type, parentId = null, excludeId = null) {
    const filter = {
      userId,
      name: { $regex: `^${name}$`, $options: 'i' },
      type,
      parentId: parentId ? new ObjectId(parentId) : null,
    };
    if (excludeId) filter._id = { $ne: new ObjectId(excludeId) };
    return !!(await base.findOne(filter));
  },

  async hasTransactions(id, userId) {
    const transaction = await getDb()
      .collection('transactions')
      .findOne({ categoryId: new ObjectId(id), userId, status: { $ne: 'deleted' } });
    return !!transaction;
  },

  async buildTree(userId) {
    const all = await this.findAllForUser(userId);
    const roots = all.filter((c) => !c.parentId);
    const childrenMap = {};
    for (const c of all) {
      if (c.parentId) {
        const pk = c.parentId.toString();
        if (!childrenMap[pk]) childrenMap[pk] = [];
        childrenMap[pk].push(c);
      }
    }
    return roots.map((r) => ({ ...r, children: childrenMap[r._id.toString()] || [] }));
  },
};

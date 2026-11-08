import { ObjectId } from 'mongodb';
import { getDb } from '../config/db.config.js';

export function createModel(collectionName) {
  const col = () => getDb().collection(collectionName);

  return {
    col,
    collectionName,

    async findAll(filter = {}, options = {}) {
      const { sort = { createdAt: -1 }, skip = 0, limit = 0 } = options;
      return col().find(filter, { sort, skip, limit: limit || 0 }).toArray();
    },

    async findOne(filter = {}) {
      return col().findOne(filter);
    },

    async findById(id, extraFilter = {}) {
      return col().findOne({ _id: new ObjectId(id), ...extraFilter });
    },

    async count(filter = {}) {
      return col().countDocuments(filter);
    },

    async create(data) {
      const doc = { ...data, createdAt: new Date(), updatedAt: new Date() };
      const result = await col().insertOne(doc);
      return { ...doc, _id: result.insertedId };
    },

    async insertMany(docs) {
      const stamped = docs.map((d) => ({ ...d, createdAt: new Date(), updatedAt: new Date() }));
      return col().insertMany(stamped);
    },

    async updateById(id, update, extraFilter = {}) {
      return col().findOneAndUpdate(
        { _id: new ObjectId(id), ...extraFilter },
        { $set: { ...update, updatedAt: new Date() } },
        { returnDocument: 'after' }
      );
    },

    async archiveById(id, extraFilter = {}) {
      return this.updateById(id, { status: 'archived' }, extraFilter);
    },

    async deleteById(id, extraFilter = {}) {
      return col().deleteOne({ _id: new ObjectId(id), ...extraFilter });
    },

    async aggregate(pipeline) {
      return col().aggregate(pipeline).toArray();
    },

    async paginate(filter, { page = 1, limit = 20, sort = { createdAt: -1 } } = {}) {
      const skip = (page - 1) * limit;
      const [docs, total] = await Promise.all([
        col().find(filter).sort(sort).skip(skip).limit(limit).toArray(),
        col().countDocuments(filter),
      ]);
      return { docs, total };
    },
  };
}
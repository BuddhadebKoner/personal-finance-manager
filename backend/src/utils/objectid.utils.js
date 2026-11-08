import { ObjectId } from 'mongodb';

export function isValidObjectId(id) {
  if (!id) return false;
  try {
    return ObjectId.isValid(id) && new ObjectId(id).toString() === String(id);
  } catch {
    return false;
  }
}

export function toObjectId(id) {
  if (!isValidObjectId(id)) throw new Error(`Invalid ObjectId: ${id}`);
  return new ObjectId(id);
}

export function toObjectIdOrNull(id) {
  if (!id) return null;
  return isValidObjectId(id) ? new ObjectId(id) : null;
}
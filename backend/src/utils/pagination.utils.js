import { PAGINATION } from '../constants/index.js';

export function parsePagination(query = {}) {
  const page = Math.max(PAGINATION.DEFAULT_PAGE, parseInt(query.page, 10) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(
    PAGINATION.MAX_LIMIT,
    Math.max(1, parseInt(query.limit, 10) || PAGINATION.DEFAULT_LIMIT)
  );
  return { page, limit, skip: (page - 1) * limit };
}

export function buildPaginationMeta(page, limit, total) {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function buildSort(query = {}, allowed = ['createdAt', 'updatedAt', 'date', 'name', 'amount']) {
  const sortBy = allowed.includes(query.sortBy) ? query.sortBy : allowed[0];
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  return { [sortBy]: sortOrder };
}

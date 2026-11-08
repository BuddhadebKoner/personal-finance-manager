import { createModel } from './base.model.js';

const base = createModel('auditLogs');

export const AuditLogModel = {
  ...base,

  async findForUser(userId, pagination = {}) {
    return base.paginate(
      { userId },
      { ...pagination, sort: pagination.sort || { timestamp: -1, createdAt: -1 } }
    );
  },
};

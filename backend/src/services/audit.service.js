import { AuditLogModel } from '../models/auditLog.model.js';

export const AuditService = {
  async log(entityType, entityId, operation, previousValues, newValues, userId) {
    try {
      // Sanitize — never store sensitive auth fields
      const sanitize = (v) => {
        if (!v || typeof v !== 'object') return v;
        const { password, passwordHash, ...rest } = v;
        return rest;
      };

      await AuditLogModel.create({
        userId,
        entityType,
        entityId: entityId?.toString(),
        operation,
        previousValues: sanitize(previousValues),
        newValues: sanitize(newValues),
        timestamp: new Date(),
      });
    } catch (err) {
      // Audit failures must never break the main operation
      console.error('Audit log failed:', err.message);
    }
  },

  async getLogs(userId, pagination = {}) {
    const { docs, total } = await AuditLogModel.findForUser(userId, pagination);
    return { logs: docs, total };
  },
};
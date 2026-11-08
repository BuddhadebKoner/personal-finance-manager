import { AuditService } from './audit.service.js';
import { cache } from '../utils/cache.utils.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.utils.js';
import { getLoginRateLimitStats } from '../middlewares/ratelimit.middleware.js';

export const SystemService = {
  status() {
    return {
      nodeEnv: process.env.NODE_ENV || 'development',
      uptimeSeconds: Math.round(process.uptime()),
      cache: cache.stats(),
      loginRateLimit: getLoginRateLimitStats(),
    };
  },

  cacheStats() {
    return cache.stats();
  },

  clearCache() {
    cache.flush();
    return cache.stats();
  },

  async auditLogs(userId, query = {}) {
    const pagination = parsePagination(query);
    const { logs, total } = await AuditService.getLogs(userId, pagination);
    return { logs, pagination: buildPaginationMeta(pagination.page, pagination.limit, total) };
  },
};

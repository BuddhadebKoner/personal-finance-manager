import { SystemService } from '../services/system.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { sendSuccess } from '../utils/response.utils.js';

export const SystemController = {
  status: asyncHandler(async (req, res) => sendSuccess(res, 'System status fetched successfully', SystemService.status())),
  cache: asyncHandler(async (req, res) => sendSuccess(res, 'Cache status fetched successfully', SystemService.cacheStats())),
  clearCache: asyncHandler(async (req, res) => sendSuccess(res, 'Cache cleared successfully', SystemService.clearCache())),
  auditLogs: asyncHandler(async (req, res) => {
    const result = await SystemService.auditLogs(req.user.sub, req.query);
    return sendSuccess(res, 'Audit logs fetched successfully', result.logs, 200, { pagination: result.pagination });
  }),
};

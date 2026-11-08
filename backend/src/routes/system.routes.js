import { Router } from 'express';
import { SystemController } from '../controllers/system.controller.js';

const router = Router();

router.get('/status', SystemController.status);
router.get('/cache', SystemController.cache);
router.delete('/cache', SystemController.clearCache);
router.get('/audit-logs', SystemController.auditLogs);

export default router;

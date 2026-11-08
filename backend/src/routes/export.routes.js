import { Router } from 'express';
import { ExportController } from '../controllers/export.controller.js';

const router = Router();

router.get('/transactions', ExportController.transactions);
router.get('/budgets', ExportController.budgets);
router.get('/monthly-report', ExportController.monthlyReport);
router.get('/yearly-report', ExportController.yearlyReport);

export default router;

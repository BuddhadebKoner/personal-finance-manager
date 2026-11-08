import { Router } from 'express';
import { ReportController } from '../controllers/report.controller.js';

const router = Router();

router.get('/daily', ReportController.daily);
router.get('/monthly', ReportController.monthly);
router.get('/yearly', ReportController.yearly);
router.get('/category', ReportController.category);
router.get('/cash-flow', ReportController.cashFlow);
router.get('/loan', ReportController.loan);
router.get('/investments', ReportController.investments);
router.get('/net-worth', ReportController.netWorth);
router.get('/history', ReportController.history);

export default router;

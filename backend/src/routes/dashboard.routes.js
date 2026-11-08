import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller.js';

const router = Router();

router.get('/overview', DashboardController.overview);
router.get('/cash-flow', DashboardController.cashFlow);
router.get('/budget-summary', DashboardController.budgetSummary);
router.get('/income-expense', DashboardController.incomeExpense);
router.get('/category-breakdown', DashboardController.categoryBreakdown);
router.get('/net-worth', DashboardController.netWorth);
router.get('/financial-period', DashboardController.financialPeriod);
router.get('/financial-health', DashboardController.financialHealth);
router.get('/protected-summary', DashboardController.protectedSummary);

export default router;

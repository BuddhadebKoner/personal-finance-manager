import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import authRoutes from './auth.routes.js';
import accountRoutes from './account.routes.js';
import budgetRoutes from './budget.routes.js';
import budgetTemplateRoutes from './budgetTemplate.routes.js';
import calendarRoutes from './calendar.routes.js';
import categoryRoutes from './category.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import exportRoutes from './export.routes.js';
import financialGoalRoutes from './financialGoal.routes.js';
import investmentRoutes from './investment.routes.js';
import loanRoutes from './loan.routes.js';
import recurringRoutes from './recurring.routes.js';
import reportRoutes from './report.routes.js';
import systemRoutes from './system.routes.js';
import transactionRoutes from './transaction.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use(authenticate);

router.use('/dashboard', dashboardRoutes);
router.use('/calendar', calendarRoutes);
router.use('/accounts', accountRoutes);
router.use('/categories', categoryRoutes);
router.use('/transactions', transactionRoutes);
router.use('/budgets', budgetRoutes);
router.use('/budget-templates', budgetTemplateRoutes);
router.use('/loans', loanRoutes);
router.use('/investments', investmentRoutes);
router.use('/goals', financialGoalRoutes);
router.use('/recurring', recurringRoutes);
router.use('/reports', reportRoutes);
router.use('/exports', exportRoutes);
router.use('/system', systemRoutes);

export default router;

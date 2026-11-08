import { Router } from 'express';
import { FinancialGoalController } from '../controllers/financialGoal.controller.js';

const router = Router();

router.get('/', FinancialGoalController.list);
router.post('/', FinancialGoalController.create);
router.post('/:id/contributions', FinancialGoalController.contribution);
router.get('/:id/progress', FinancialGoalController.progress);
router.get('/:id', FinancialGoalController.get);
router.patch('/:id', FinancialGoalController.update);
router.delete('/:id', FinancialGoalController.remove);

export default router;

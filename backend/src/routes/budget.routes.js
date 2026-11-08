import { Router } from 'express';
import { BudgetController } from '../controllers/budget.controller.js';

const router = Router();

router.get('/', BudgetController.list);
router.post('/', BudgetController.create);
router.post('/reset-month', BudgetController.resetMonth);
router.post('/carry-forward', BudgetController.carryForward);
router.get('/:id/performance', BudgetController.performance);
router.post('/:id/allocations', BudgetController.addAllocation);
router.patch('/:id/allocations/:allocationId', BudgetController.updateAllocation);
router.delete('/:id/allocations/:allocationId', BudgetController.removeAllocation);
router.post('/:id/close', BudgetController.close);
router.get('/:id/forecast', BudgetController.forecast);
router.get('/:id', BudgetController.get);
router.patch('/:id', BudgetController.update);
router.delete('/:id', BudgetController.remove);

export default router;

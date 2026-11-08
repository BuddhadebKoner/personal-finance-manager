import { Router } from 'express';
import { BudgetTemplateController } from '../controllers/budgetTemplate.controller.js';

const router = Router();

router.get('/', BudgetTemplateController.list);
router.post('/', BudgetTemplateController.create);
router.post('/:id/apply', BudgetTemplateController.apply);
router.get('/:id', BudgetTemplateController.get);
router.patch('/:id', BudgetTemplateController.update);
router.delete('/:id', BudgetTemplateController.remove);

export default router;

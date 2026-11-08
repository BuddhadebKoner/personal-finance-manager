import { Router } from 'express';
import { RecurringController } from '../controllers/recurring.controller.js';

const router = Router();

router.get('/', RecurringController.list);
router.post('/', RecurringController.create);
router.patch('/:id', RecurringController.update);
router.delete('/:id', RecurringController.remove);
router.post('/:id/execute', RecurringController.execute);

export default router;

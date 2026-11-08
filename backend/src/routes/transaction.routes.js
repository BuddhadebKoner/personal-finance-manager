import { Router } from 'express';
import { TransactionController } from '../controllers/transaction.controller.js';

const router = Router();

router.get('/summary', TransactionController.summary);
router.post('/bulk', TransactionController.bulk);
router.get('/', TransactionController.list);
router.post('/', TransactionController.create);
router.get('/:id', TransactionController.get);
router.patch('/:id', TransactionController.update);
router.delete('/:id', TransactionController.remove);

export default router;

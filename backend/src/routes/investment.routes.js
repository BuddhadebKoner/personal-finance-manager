import { Router } from 'express';
import { InvestmentController } from '../controllers/investment.controller.js';

const router = Router();

router.get('/summary', InvestmentController.summary);
router.get('/', InvestmentController.list);
router.post('/', InvestmentController.create);
router.get('/:id/transactions', InvestmentController.transactions);
router.post('/:id/transactions', InvestmentController.addTransaction);
router.get('/:id', InvestmentController.get);
router.patch('/:id', InvestmentController.update);
router.delete('/:id', InvestmentController.remove);

export default router;

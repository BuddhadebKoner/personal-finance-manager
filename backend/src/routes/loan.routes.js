import { Router } from 'express';
import { LoanController } from '../controllers/loan.controller.js';

const router = Router();

router.get('/', LoanController.list);
router.post('/', LoanController.create);
router.get('/:id/transactions', LoanController.transactions);
router.post('/:id/transactions', LoanController.addTransaction);
router.get('/:id/summary', LoanController.summary);
router.get('/:id/amortization', LoanController.amortization);
router.get('/:id', LoanController.get);
router.patch('/:id', LoanController.update);
router.delete('/:id', LoanController.remove);

export default router;

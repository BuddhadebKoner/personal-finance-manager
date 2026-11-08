import { Router } from 'express';
import { AccountController } from '../controllers/account.controller.js';

const router = Router();

router.get('/', AccountController.list);
router.post('/', AccountController.create);
router.get('/:id/transactions', AccountController.transactions);
router.get('/:id', AccountController.get);
router.patch('/:id', AccountController.update);
router.delete('/:id', AccountController.remove);

export default router;

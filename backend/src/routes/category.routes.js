import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller.js';

const router = Router();

router.get('/tree', CategoryController.tree);
router.get('/', CategoryController.list);
router.post('/', CategoryController.create);
router.get('/:id', CategoryController.get);
router.patch('/:id', CategoryController.update);
router.delete('/:id', CategoryController.remove);

export default router;

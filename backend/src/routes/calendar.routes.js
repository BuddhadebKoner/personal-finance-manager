import { Router } from 'express';
import { CalendarController } from '../controllers/calendar.controller.js';

const router = Router();

router.get('/month', CalendarController.month);
router.get('/day', CalendarController.day);

export default router;

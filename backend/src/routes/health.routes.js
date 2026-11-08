import { Router } from 'express';
import { getDb } from '../config/db.config.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ success: true, status: 'ok', uptimeSeconds: Math.round(process.uptime()) });
});

router.get('/ready', async (req, res) => {
  try {
    await getDb().command({ ping: 1 });
    res.json({ success: true, status: 'ready' });
  } catch {
    res.status(503).json({ success: false, status: 'not-ready' });
  }
});

export default router;

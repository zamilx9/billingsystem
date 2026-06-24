import { Router } from 'express';
import { getInventoryLogs, manualAdjustment } from '../controllers/inventory.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/logs', authenticate, requireAdmin, getInventoryLogs);
router.post('/adjust', authenticate, requireAdmin, manualAdjustment);

export default router;

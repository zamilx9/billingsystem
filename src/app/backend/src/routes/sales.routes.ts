import { Router } from 'express';
import { getSales, getSale, createSale, cancelSale } from '../controllers/sales.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getSales);
router.get('/:id', authenticate, getSale);
router.post('/', authenticate, createSale);
router.post('/:id/cancel', authenticate, requireAdmin, cancelSale);

export default router;

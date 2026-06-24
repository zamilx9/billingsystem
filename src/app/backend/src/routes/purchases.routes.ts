import { Router } from 'express';
import { getPurchases, createPurchase } from '../controllers/purchases.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireAdmin);
router.get('/', getPurchases);
router.post('/', createPurchase);

export default router;

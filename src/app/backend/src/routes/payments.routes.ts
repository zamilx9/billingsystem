import { Router } from 'express';
import { addPayment } from '../controllers/payments.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, addPayment);

export default router;

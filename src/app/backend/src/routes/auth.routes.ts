import { Router } from 'express';
import { login, me, resetPassword } from '../controllers/auth.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, me);
router.post('/reset-password', authenticate, requireAdmin, resetPassword);

export default router;

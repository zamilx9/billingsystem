import { Router } from 'express';
import { getUsers, createUser, updateUser, toggleUserStatus } from '../controllers/users.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireAdmin);
router.get('/', getUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.patch('/:id/toggle', toggleUserStatus);

export default router;

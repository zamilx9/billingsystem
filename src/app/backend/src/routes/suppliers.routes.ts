import { Router } from 'express';
import { getSuppliers, createSupplier, updateSupplier } from '../controllers/suppliers.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireAdmin);
router.get('/', getSuppliers);
router.post('/', createSupplier);
router.put('/:id', updateSupplier);

export default router;

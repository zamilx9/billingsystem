import { Router } from 'express';
import { getCustomers, getCustomer, createCustomer, updateCustomer } from '../controllers/customers.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/', getCustomers);
router.get('/:id', getCustomer);
router.post('/', createCustomer);
router.put('/:id', updateCustomer);

export default router;

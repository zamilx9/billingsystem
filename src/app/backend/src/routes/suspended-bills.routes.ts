import { Router } from 'express';
import { getSuspendedBills, suspendBill, resumeBill } from '../controllers/suspended-bills.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/', getSuspendedBills);
router.post('/', suspendBill);
router.post('/:id/resume', resumeBill);

export default router;

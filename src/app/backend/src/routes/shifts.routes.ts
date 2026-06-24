import { Router } from 'express';
import { openShift, closeShift, getShifts, getShift } from '../controllers/shifts.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/', getShifts);
router.get('/:id', getShift);
router.post('/open', openShift);
router.post('/:id/close', closeShift);

export default router;

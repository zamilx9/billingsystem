import { Router } from 'express';
import {
  dailySalesReport, monthlySalesReport, profitReport,
  inventoryReport, cashierReport, expiryReport, zReport,
} from '../controllers/reports.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireAdmin);
router.get('/daily', dailySalesReport);
router.get('/monthly', monthlySalesReport);
router.get('/profit', profitReport);
router.get('/inventory', inventoryReport);
router.get('/cashier', cashierReport);
router.get('/expiry', expiryReport);
router.get('/z-report/:shiftId', zReport);

export default router;

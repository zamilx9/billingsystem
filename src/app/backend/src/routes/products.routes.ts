import { Router } from 'express';
import {
  getProducts, getProduct, createProduct, updateProduct, updateProductPricing, softDeleteProduct,
} from '../controllers/products.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getProducts);
router.get('/:id', authenticate, getProduct);
router.post('/', authenticate, requireAdmin, createProduct);
router.put('/:id', authenticate, requireAdmin, updateProduct);
router.patch('/:id/pricing', authenticate, requireAdmin, updateProductPricing);
router.delete('/:id', authenticate, requireAdmin, softDeleteProduct);

export default router;

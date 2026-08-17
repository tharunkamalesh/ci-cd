import { Router } from 'express';
import {
  getProducts,
  getFeaturedProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductSchema,
  updateProductSchema,
} from '../controllers/productController';
import { verifyToken, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/:identifier', getProductByIdOrSlug);

// Admin product endpoints
router.post('/', verifyToken, requireAdmin, validate(createProductSchema), createProduct);
router.put('/:id', verifyToken, requireAdmin, validate(updateProductSchema), updateProduct);
router.delete('/:id', verifyToken, requireAdmin, deleteProduct);

export default router;

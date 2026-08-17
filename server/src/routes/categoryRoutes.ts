import { Router } from 'express';
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  createCategorySchema,
  updateCategorySchema,
} from '../controllers/categoryController';
import { verifyToken, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/', getCategories);
router.get('/:id', getCategoryById);

// Admin category endpoints
router.post('/', verifyToken, requireAdmin, validate(createCategorySchema), createCategory);
router.put('/:id', verifyToken, requireAdmin, validate(updateCategorySchema), updateCategory);
router.delete('/:id', verifyToken, requireAdmin, deleteCategory);

export default router;

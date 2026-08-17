import { Router } from 'express';
import {
  getProductReviews,
  createReview,
  deleteReview,
  createReviewSchema,
} from '../controllers/reviewController';
import { verifyToken, requireAdmin, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/products/:productId', optionalAuth, getProductReviews);
router.post('/products/:productId', verifyToken, validate(createReviewSchema), createReview);
router.delete('/:id', verifyToken, requireAdmin, deleteReview);

export default router;

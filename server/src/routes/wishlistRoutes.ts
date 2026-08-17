import { Router } from 'express';
import {
  getWishlist,
  addItem,
  removeItem,
} from '../controllers/wishlistController';
import { verifyToken } from '../middleware/auth';

const router = Router();

router.use(verifyToken);

router.get('/', getWishlist);
router.post('/', addItem);
router.delete('/:productId', removeItem);

export default router;

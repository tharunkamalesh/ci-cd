import { Router } from 'express';
import {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  addToCartSchema,
  updateCartItemSchema,
} from '../controllers/cartController';
import { verifyToken } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.use(verifyToken);

router.get('/', getCart);
router.post('/items', validate(addToCartSchema), addItem);
router.put('/items/:id', validate(updateCartItemSchema), updateItem);
router.delete('/items/:id', removeItem);
router.delete('/', clearCart);

export default router;

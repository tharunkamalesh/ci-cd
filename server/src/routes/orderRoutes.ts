import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  createOrderSchema,
  updateOrderStatusSchema,
} from '../controllers/orderController';
import { verifyToken, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.use(verifyToken);

router.post('/', validate(createOrderSchema), createOrder);
router.get('/', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', requireAdmin, validate(updateOrderStatusSchema), updateOrderStatus);

export default router;

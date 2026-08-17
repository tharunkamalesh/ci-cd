import { Router } from 'express';
import {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  getAllReviews,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from '../controllers/adminController';
import { getAllOrders } from '../controllers/orderController';
import { verifyToken, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Protect all admin routes with verifyToken and requireAdmin
router.use(verifyToken, requireAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrders);
router.get('/users', getAllUsers);
router.put('/users/:id/role', validate(updateUserRoleSchema), updateUserRole);
router.put('/users/:id/status', validate(updateUserStatusSchema), updateUserStatus);
router.get('/reviews', getAllReviews);

export default router;

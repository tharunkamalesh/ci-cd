import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const updateUserRoleSchema = z.object({
  role: z.enum(['customer', 'admin']),
});

export const updateUserStatusSchema = z.object({
  status: z.enum(['active', 'disabled']),
});

export const getDashboardStats = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 1. Totals summary
    const totalsRes = await pool.query(`
      SELECT 
        (SELECT COUNT(*)::int FROM users) as total_users,
        (SELECT COUNT(*)::int FROM products WHERE is_active = true) as total_products,
        (SELECT COUNT(*)::int FROM orders) as total_orders,
        (SELECT COALESCE(SUM(total_amount), 0)::numeric(12,2) FROM orders WHERE payment_status = 'paid' AND status != 'cancelled') as total_revenue,
        (SELECT COUNT(*)::int FROM orders WHERE status = 'pending') as pending_orders
    `);
    const totals = totalsRes.rows[0];

    // 2. Order status counts
    const statusCountsRes = await pool.query(`
      SELECT status, COUNT(*)::int as count
      FROM orders
      GROUP BY status
    `);
    const statusCounts: Record<string, number> = {
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    statusCountsRes.rows.forEach(r => {
      statusCounts[r.status] = r.count;
    });

    // 3. Recent orders
    const recentOrdersRes = await pool.query(`
      SELECT 
        o.id, o.order_number, o.status, o.total_amount, o.created_at,
        u.email as customer_email,
        p.first_name, p.last_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      LEFT JOIN profiles p ON p.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 6
    `);

    // 4. Recent registered users
    const recentUsersRes = await pool.query(`
      SELECT 
        u.id, u.email, u.role, u.status, u.created_at,
        p.first_name, p.last_name, p.avatar_url
      FROM users u
      LEFT JOIN profiles p ON p.user_id = u.id
      ORDER BY u.created_at DESC
      LIMIT 5
    `);

    // 5. Best selling products
    const bestSellingRes = await pool.query(`
      SELECT 
        oi.product_id, oi.product_name,
        SUM(oi.quantity)::int as units_sold,
        SUM(oi.subtotal)::numeric(10,2) as total_sales,
        (
          SELECT image_url 
          FROM product_images 
          WHERE product_id = oi.product_id 
          ORDER BY is_primary DESC, display_order ASC, id ASC 
          LIMIT 1
        ) as primary_image
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE o.status != 'cancelled'
      GROUP BY oi.product_id, oi.product_name
      ORDER BY units_sold DESC
      LIMIT 5
    `);

    res.status(200).json({
      success: true,
      data: {
        totalUsers: totals.total_users,
        totalProducts: totals.total_products,
        totalOrders: totals.total_orders,
        totalRevenue: parseFloat(totals.total_revenue),
        pendingOrders: totals.pending_orders,
        statusCounts,
        recentOrders: recentOrdersRes.rows.map(o => ({
          ...o,
          total_amount: parseFloat(o.total_amount),
        })),
        recentUsers: recentUsersRes.rows,
        bestSellingProducts: bestSellingRes.rows.map(p => ({
          ...p,
          total_sales: parseFloat(p.total_sales),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { role, status, search, page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (role && typeof role === 'string' && role !== 'all') {
      conditions.push(`u.role = $${paramIndex}`);
      params.push(role);
      paramIndex++;
    }

    if (status && typeof status === 'string' && status !== 'all') {
      conditions.push(`u.status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      conditions.push(`(u.email ILIKE $${paramIndex} OR p.first_name ILIKE $${paramIndex} OR p.last_name ILIKE $${paramIndex} OR p.phone ILIKE $${paramIndex})`);
      params.push(`%${search.trim()}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await pool.query(
      `SELECT COUNT(DISTINCT u.id) as total
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       ${whereClause}`,
      params
    );
    const total = parseInt(countRes.rows[0].total, 10);

    const usersRes = await pool.query(
      `SELECT 
        u.id, u.email, u.role, u.status, u.created_at, u.updated_at,
        p.first_name, p.last_name, p.phone, p.avatar_url,
        (SELECT COUNT(*)::int FROM orders WHERE user_id = u.id) as order_count,
        (SELECT COALESCE(SUM(total_amount), 0)::numeric(10,2) FROM orders WHERE user_id = u.id AND status != 'cancelled') as total_spent
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limitNum, offset]
    );

    res.status(200).json({
      success: true,
      data: usersRes.rows.map(u => ({
        ...u,
        total_spent: parseFloat(u.total_spent),
      })),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;
  const { role } = req.body;

  try {
    // Prevent admin from accidentally demoting themselves if they are the only admin
    if (parseInt(id, 10) === req.user!.userId && role !== 'admin') {
      const adminCountRes = await pool.query("SELECT COUNT(*)::int as count FROM users WHERE role = 'admin'");
      if (adminCountRes.rows[0].count <= 1) {
        throw new AppError('Cannot demote the only remaining administrator account.', 400);
      }
    }

    const result = await pool.query(
      'UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email, role, status',
      [role, id]
    );

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    res.status(200).json({
      success: true,
      message: `User role updated to ${role}`,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    if (parseInt(id, 10) === req.user!.userId) {
      throw new AppError('You cannot disable your own administrator account.', 400);
    }

    const result = await pool.query(
      'UPDATE users SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email, role, status',
      [status, id]
    );

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    res.status(200).json({
      success: true,
      message: `User account is now ${status}`,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const getAllReviews = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { rating, search, page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (rating && !isNaN(Number(rating))) {
      conditions.push(`r.rating = $${paramIndex}`);
      params.push(Number(rating));
      paramIndex++;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      conditions.push(`(r.comment ILIKE $${paramIndex} OR p.name ILIKE $${paramIndex} OR u.email ILIKE $${paramIndex})`);
      params.push(`%${search.trim()}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await pool.query(
      `SELECT COUNT(DISTINCT r.id) as total
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       JOIN users u ON u.id = r.user_id
       ${whereClause}`,
      params
    );
    const total = parseInt(countRes.rows[0].total, 10);

    const reviewsRes = await pool.query(
      `SELECT 
        r.id, r.product_id, r.user_id, r.rating, r.comment, r.created_at, r.updated_at,
        p.name as product_name, p.slug as product_slug,
        u.email as user_email,
        prof.first_name, prof.last_name, prof.avatar_url
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       JOIN users u ON u.id = r.user_id
       LEFT JOIN profiles prof ON prof.user_id = u.id
       ${whereClause}
       ORDER BY r.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limitNum, offset]
    );

    res.status(200).json({
      success: true,
      data: reviewsRes.rows,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

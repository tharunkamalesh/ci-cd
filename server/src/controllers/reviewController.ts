import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool, getClient } from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5'),
  comment: z.string().min(5, 'Review comment must be at least 5 characters'),
});

const updateProductRatingStats = async (productId: number, client: any) => {
  const statsRes = await client.query(
    `SELECT 
      COALESCE(AVG(rating), 0) as avg_rating,
      COUNT(id)::int as review_count
     FROM reviews 
     WHERE product_id = $1`,
    [productId]
  );

  const avg = parseFloat(statsRes.rows[0].avg_rating).toFixed(2);
  const count = statsRes.rows[0].review_count;

  await client.query(
    `UPDATE products 
     SET rating_avg = $1, rating_count = $2, updated_at = NOW() 
     WHERE id = $3`,
    [avg, count, productId]
  );
};

export const getProductReviews = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { productId } = req.params;

  try {
    const isNumeric = !isNaN(Number(productId));
    let resolvedProductId = Number(productId);

    if (!isNumeric) {
      const prodRes = await pool.query('SELECT id FROM products WHERE slug = $1', [productId]);
      if (prodRes.rows.length === 0) {
        throw new AppError('Product not found', 404);
      }
      resolvedProductId = prodRes.rows[0].id;
    }

    const reviewsRes = await pool.query(
      `SELECT 
        r.id, r.product_id, r.user_id, r.rating, r.comment, r.created_at, r.updated_at,
        p.first_name, p.last_name, p.avatar_url,
        u.email
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN profiles p ON p.user_id = u.id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC`,
      [resolvedProductId]
    );

    // Calculate rating breakdown
    const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalScore = 0;

    reviewsRes.rows.forEach(r => {
      breakdown[r.rating] = (breakdown[r.rating] || 0) + 1;
      totalScore += r.rating;
    });

    const count = reviewsRes.rows.length;
    const average = count > 0 ? parseFloat((totalScore / count).toFixed(1)) : 0;

    // Check if current authenticated user has purchased this product
    let canReview = false;
    let hasReviewed = false;

    if (req.user) {
      const existingUserReview = reviewsRes.rows.find(r => r.user_id === req.user!.userId);
      if (existingUserReview) {
        hasReviewed = true;
      }

      const purchaseCheck = await pool.query(
        `SELECT oi.id
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE o.user_id = $1 AND oi.product_id = $2 AND o.status IN ('delivered', 'shipped', 'confirmed', 'processing')
         LIMIT 1`,
        [req.user.userId, resolvedProductId]
      );
      canReview = purchaseCheck.rows.length > 0;
    }

    res.status(200).json({
      success: true,
      data: {
        reviews: reviewsRes.rows,
        stats: {
          average,
          count,
          breakdown,
        },
        userStatus: {
          canReview,
          hasReviewed,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createReview = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;
  const { productId } = req.params;
  const { rating, comment } = req.body;

  const client = await getClient();

  try {
    await client.query('BEGIN');

    const isNumeric = !isNaN(Number(productId));
    let resolvedProductId = Number(productId);

    if (!isNumeric) {
      const prodRes = await client.query('SELECT id FROM products WHERE slug = $1', [productId]);
      if (prodRes.rows.length === 0) {
        throw new AppError('Product not found', 404);
      }
      resolvedProductId = prodRes.rows[0].id;
    }

    // Verify verified purchaser requirement
    const purchaseCheck = await client.query(
      `SELECT oi.id
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.user_id = $1 AND oi.product_id = $2
       LIMIT 1`,
      [userId, resolvedProductId]
    );

    if (purchaseCheck.rows.length === 0 && req.user!.role !== 'admin') {
      throw new AppError('Only customers who have purchased this product can submit a verified review.', 403);
    }

    // Insert or update review
    const reviewRes = await client.query(
      `INSERT INTO reviews (product_id, user_id, rating, comment, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (product_id, user_id)
       DO UPDATE SET rating = $3, comment = $4, updated_at = NOW()
       RETURNING *`,
      [resolvedProductId, userId, rating, comment.trim()]
    );

    // Update product rating stats
    await updateProductRatingStats(resolvedProductId, client);

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      data: reviewRes.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

export const deleteReview = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;
  const client = await getClient();

  try {
    await client.query('BEGIN');

    const reviewRes = await client.query('SELECT product_id FROM reviews WHERE id = $1', [id]);
    if (reviewRes.rows.length === 0) {
      throw new AppError('Review not found', 404);
    }

    const productId = reviewRes.rows[0].product_id;

    await client.query('DELETE FROM reviews WHERE id = $1', [id]);
    await updateProductRatingStats(productId, client);

    await client.query('COMMIT');

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

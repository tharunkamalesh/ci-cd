import { Response, NextFunction } from 'express';
import { pool } from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const getOrCreateWishlist = async (userId: number): Promise<number> => {
  let wishRes = await pool.query('SELECT id FROM wishlists WHERE user_id = $1', [userId]);
  if (wishRes.rows.length === 0) {
    wishRes = await pool.query('INSERT INTO wishlists (user_id) VALUES ($1) RETURNING id', [userId]);
  }
  return wishRes.rows[0].id;
};

export const getWishlist = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;

  try {
    const wishlistId = await getOrCreateWishlist(userId);

    const result = await pool.query(
      `SELECT 
        wi.id, wi.wishlist_id, wi.product_id, wi.created_at,
        p.name, p.slug, p.price, p.discount_price, p.stock_quantity,
        p.rating_avg, p.rating_count, p.is_active,
        (
          SELECT image_url 
          FROM product_images 
          WHERE product_id = p.id 
          ORDER BY is_primary DESC, display_order ASC, id ASC 
          LIMIT 1
        ) as image_url
       FROM wishlist_items wi
       JOIN products p ON p.id = wi.product_id
       WHERE wi.wishlist_id = $1
       ORDER BY wi.created_at DESC`,
      [wishlistId]
    );

    res.status(200).json({
      success: true,
      data: result.rows.map(row => ({
        ...row,
        price: parseFloat(row.price),
        discount_price: row.discount_price ? parseFloat(row.discount_price) : null,
        rating_avg: parseFloat(row.rating_avg),
        imageUrl: row.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const addItem = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;
  const { productId } = req.body;

  try {
    const productCheck = await pool.query('SELECT id FROM products WHERE id = $1', [productId]);
    if (productCheck.rows.length === 0) {
      throw new AppError('Product not found', 404);
    }

    const wishlistId = await getOrCreateWishlist(userId);

    await pool.query(
      `INSERT INTO wishlist_items (wishlist_id, product_id)
       VALUES ($1, $2)
       ON CONFLICT (wishlist_id, product_id) DO NOTHING`,
      [wishlistId, productId]
    );

    return getWishlist(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const removeItem = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;
  const { productId } = req.params;

  try {
    const wishlistId = await getOrCreateWishlist(userId);

    await pool.query(
      'DELETE FROM wishlist_items WHERE wishlist_id = $1 AND product_id = $2',
      [wishlistId, productId]
    );

    return getWishlist(req, res, next);
  } catch (error) {
    next(error);
  }
};

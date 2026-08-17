import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const addToCartSchema = z.object({
  productId: z.number().int().positive('Valid product ID required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0, 'Quantity must be 0 or more'),
});

const getOrCreateCart = async (userId: number): Promise<number> => {
  let cartRes = await pool.query('SELECT id FROM carts WHERE user_id = $1', [userId]);
  if (cartRes.rows.length === 0) {
    cartRes = await pool.query('INSERT INTO carts (user_id) VALUES ($1) RETURNING id', [userId]);
  }
  return cartRes.rows[0].id;
};

export const getCart = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;

  try {
    const cartId = await getOrCreateCart(userId);

    const itemsRes = await pool.query(
      `SELECT 
        ci.id, ci.cart_id, ci.product_id, ci.quantity, ci.created_at, ci.updated_at,
        p.name, p.slug, p.price, p.discount_price, p.stock_quantity, p.is_active,
        (
          SELECT image_url 
          FROM product_images 
          WHERE product_id = p.id 
          ORDER BY is_primary DESC, display_order ASC, id ASC 
          LIMIT 1
        ) as image_url
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = $1
       ORDER BY ci.created_at DESC`,
      [cartId]
    );

    const items = itemsRes.rows.map((row) => {
      const unitPrice = row.discount_price ? parseFloat(row.discount_price) : parseFloat(row.price);
      return {
        id: row.id,
        productId: row.product_id,
        name: row.name,
        slug: row.slug,
        price: parseFloat(row.price),
        discountPrice: row.discount_price ? parseFloat(row.discount_price) : null,
        unitPrice,
        stockQuantity: row.stock_quantity,
        isActive: row.is_active,
        imageUrl: row.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        quantity: row.quantity,
        subtotal: parseFloat((unitPrice * row.quantity).toFixed(2)),
      };
    });

    const subtotal = items.reduce((acc, item) => acc + item.subtotal, 0);
    const shippingCost = subtotal > 100 || subtotal === 0 ? 0.00 : 15.00;
    const total = parseFloat((subtotal + shippingCost).toFixed(2));
    const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

    res.status(200).json({
      success: true,
      data: {
        cartId,
        items,
        totalItems,
        subtotal: parseFloat(subtotal.toFixed(2)),
        shippingCost,
        total,
      },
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
  const { productId, quantity = 1 } = req.body;

  try {
    // Verify product
    const productRes = await pool.query(
      'SELECT id, name, stock_quantity, is_active FROM products WHERE id = $1',
      [productId]
    );

    if (productRes.rows.length === 0) {
      throw new AppError('Product not found', 404);
    }

    const product = productRes.rows[0];
    if (!product.is_active) {
      throw new AppError('Product is currently unavailable', 400);
    }

    if (product.stock_quantity < quantity) {
      throw new AppError(`Only ${product.stock_quantity} units available in stock.`, 400);
    }

    const cartId = await getOrCreateCart(userId);

    // Check if already in cart
    const existingItem = await pool.query(
      'SELECT id, quantity FROM cart_items WHERE cart_id = $1 AND product_id = $2',
      [cartId, productId]
    );

    if (existingItem.rows.length > 0) {
      const newQty = existingItem.rows[0].quantity + quantity;
      if (product.stock_quantity < newQty) {
        throw new AppError(`Cannot add more. Only ${product.stock_quantity} available in stock.`, 400);
      }

      await pool.query(
        'UPDATE cart_items SET quantity = $1, updated_at = NOW() WHERE id = $2',
        [newQty, existingItem.rows[0].id]
      );
    } else {
      await pool.query(
        'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)',
        [cartId, productId, quantity]
      );
    }

    // Return updated cart
    return getCart(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const updateItem = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params; // cart item id
  const { quantity } = req.body;

  try {
    const cartId = await getOrCreateCart(userId);

    if (quantity <= 0) {
      await pool.query('DELETE FROM cart_items WHERE id = $1 AND cart_id = $2', [id, cartId]);
      return getCart(req, res, next);
    }

    // Check stock
    const itemRes = await pool.query(
      `SELECT ci.id, ci.product_id, p.stock_quantity 
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.id = $1 AND ci.cart_id = $2`,
      [id, cartId]
    );

    if (itemRes.rows.length === 0) {
      throw new AppError('Cart item not found', 404);
    }

    if (itemRes.rows[0].stock_quantity < quantity) {
      throw new AppError(`Only ${itemRes.rows[0].stock_quantity} units available in stock.`, 400);
    }

    await pool.query(
      'UPDATE cart_items SET quantity = $1, updated_at = NOW() WHERE id = $2 AND cart_id = $3',
      [quantity, id, cartId]
    );

    return getCart(req, res, next);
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
  const { id } = req.params;

  try {
    const cartId = await getOrCreateCart(userId);
    await pool.query('DELETE FROM cart_items WHERE id = $1 AND cart_id = $2', [id, cartId]);
    return getCart(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;

  try {
    const cartId = await getOrCreateCart(userId);
    await pool.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId]);
    res.status(200).json({
      success: true,
      message: 'Cart cleared successfully',
      data: {
        cartId,
        items: [],
        totalItems: 0,
        subtotal: 0,
        shippingCost: 0,
        total: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

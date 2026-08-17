import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool, getClient } from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const createOrderSchema = z.object({
  shippingAddress: z.object({
    fullName: z.string().min(2, 'Full name is required'),
    phone: z.string().min(5, 'Phone number is required'),
    streetAddress: z.string().min(5, 'Street address is required'),
    city: z.string().min(2, 'City is required'),
    state: z.string().min(2, 'State is required'),
    postalCode: z.string().min(3, 'Postal code is required'),
    country: z.string().default('United States'),
  }),
  paymentMethod: z.string().default('mock_card'),
  items: z.array(z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().positive(),
  })).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
});

const generateOrderNumber = (): string => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `ORD-2026-${timestamp}${random}`;
};

export const createOrder = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;
  const { shippingAddress, paymentMethod = 'mock_card', items: requestedItems } = req.body;
  const client = await getClient();

  try {
    await client.query('BEGIN');

    let orderItemsToProcess: Array<{ productId: number; quantity: number }> = [];

    if (requestedItems && requestedItems.length > 0) {
      orderItemsToProcess = requestedItems;
    } else {
      // Fetch user's cart
      const cartRes = await client.query('SELECT id FROM carts WHERE user_id = $1', [userId]);
      if (cartRes.rows.length === 0) {
        throw new AppError('Your cart is empty', 400);
      }
      const cartId = cartRes.rows[0].id;
      const cartItemsRes = await client.query(
        'SELECT product_id, quantity FROM cart_items WHERE cart_id = $1',
        [cartId]
      );
      if (cartItemsRes.rows.length === 0) {
        throw new AppError('Your cart is empty', 400);
      }
      orderItemsToProcess = cartItemsRes.rows.map(r => ({
        productId: r.product_id,
        quantity: r.quantity,
      }));
    }

    let subtotal = 0;
    const resolvedItems: Array<{
      productId: number;
      name: string;
      price: number;
      imageUrl: string;
      quantity: number;
      itemSubtotal: number;
    }> = [];

    for (const item of orderItemsToProcess) {
      const prodRes = await client.query(
        `SELECT 
          p.id, p.name, p.price, p.discount_price, p.stock_quantity, p.is_active,
          (
            SELECT image_url 
            FROM product_images 
            WHERE product_id = p.id 
            ORDER BY is_primary DESC, display_order ASC, id ASC 
            LIMIT 1
          ) as image_url
         FROM products p
         WHERE p.id = $1 FOR UPDATE`,
        [item.productId]
      );

      if (prodRes.rows.length === 0) {
        throw new AppError(`Product ID ${item.productId} not found`, 404);
      }

      const product = prodRes.rows[0];
      if (!product.is_active) {
        throw new AppError(`Product "${product.name}" is no longer available`, 400);
      }

      if (product.stock_quantity < item.quantity) {
        throw new AppError(`Insufficient stock for "${product.name}". Available: ${product.stock_quantity}`, 400);
      }

      const unitPrice = product.discount_price ? parseFloat(product.discount_price) : parseFloat(product.price);
      const itemSubtotal = parseFloat((unitPrice * item.quantity).toFixed(2));
      subtotal += itemSubtotal;

      resolvedItems.push({
        productId: product.id,
        name: product.name,
        price: unitPrice,
        imageUrl: product.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        quantity: item.quantity,
        itemSubtotal,
      });

      // Deduct stock
      await client.query(
        'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2',
        [item.quantity, product.id]
      );
    }

    const shippingCost = subtotal > 100 ? 0.00 : 15.00;
    const totalAmount = parseFloat((subtotal + shippingCost).toFixed(2));
    const orderNumber = generateOrderNumber();

    const orderRes = await client.query(
      `INSERT INTO orders (order_number, user_id, status, subtotal, shipping_cost, total_amount, shipping_address, payment_method, payment_status)
       VALUES ($1, $2, 'confirmed', $3, $4, $5, $6, $7, 'paid')
       RETURNING *`,
      [
        orderNumber,
        userId,
        subtotal.toFixed(2),
        shippingCost.toFixed(2),
        totalAmount.toFixed(2),
        JSON.stringify(shippingAddress),
        paymentMethod,
      ]
    );

    const order = orderRes.rows[0];

    for (const item of resolvedItems) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, product_price, product_image, quantity, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [order.id, item.productId, item.name, item.price, item.imageUrl, item.quantity, item.itemSubtotal]
      );
    }

    // Clear cart
    const userCart = await client.query('SELECT id FROM carts WHERE user_id = $1', [userId]);
    if (userCart.rows.length > 0) {
      await client.query('DELETE FROM cart_items WHERE cart_id = $1', [userCart.rows[0].id]);
    }

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: {
        ...order,
        subtotal: parseFloat(order.subtotal),
        shipping_cost: parseFloat(order.shipping_cost),
        total_amount: parseFloat(order.total_amount),
        items: resolvedItems,
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

export const getMyOrders = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;

  try {
    const ordersRes = await pool.query(
      `SELECT 
        o.id, o.order_number, o.status, o.subtotal, o.shipping_cost, o.total_amount,
        o.shipping_address, o.payment_method, o.payment_status, o.created_at, o.updated_at,
        COUNT(oi.id)::int as item_count
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [userId]
    );

    // Fetch items for each order
    const orderIds = ordersRes.rows.map(o => o.id);
    let itemsMap: Record<number, any[]> = {};

    if (orderIds.length > 0) {
      const itemsRes = await pool.query(
        `SELECT id, order_id, product_id, product_name, product_price, product_image, quantity, subtotal
         FROM order_items
         WHERE order_id = ANY($1::int[])`,
        [orderIds]
      );
      itemsRes.rows.forEach(item => {
        if (!itemsMap[item.order_id]) itemsMap[item.order_id] = [];
        itemsMap[item.order_id].push({
          ...item,
          product_price: parseFloat(item.product_price),
          subtotal: parseFloat(item.subtotal),
        });
      });
    }

    const orders = ordersRes.rows.map(o => ({
      ...o,
      subtotal: parseFloat(o.subtotal),
      shipping_cost: parseFloat(o.shipping_cost),
      total_amount: parseFloat(o.total_amount),
      items: itemsMap[o.id] || [],
    }));

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;
  const userRole = req.user!.role;
  const { id } = req.params;

  try {
    const isNumeric = !isNaN(Number(id));
    const whereClause = isNumeric ? 'o.id = $1' : 'o.order_number = $1';

    const orderRes = await pool.query(
      `SELECT 
        o.id, o.order_number, o.user_id, o.status, o.subtotal, o.shipping_cost, o.total_amount,
        o.shipping_address, o.payment_method, o.payment_status, o.created_at, o.updated_at,
        u.email as customer_email,
        p.first_name, p.last_name, p.phone as customer_phone
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       LEFT JOIN profiles p ON p.user_id = u.id
       WHERE ${whereClause}`,
      [id]
    );

    if (orderRes.rows.length === 0) {
      throw new AppError('Order not found', 404);
    }

    const order = orderRes.rows[0];

    // Authorization check: only owner or admin can view
    if (userRole !== 'admin' && order.user_id !== userId) {
      throw new AppError('Forbidden: You do not have access to view this order.', 403);
    }

    const itemsRes = await pool.query(
      `SELECT id, product_id, product_name, product_price, product_image, quantity, subtotal
       FROM order_items
       WHERE order_id = $1`,
      [order.id]
    );

    res.status(200).json({
      success: true,
      data: {
        ...order,
        subtotal: parseFloat(order.subtotal),
        shipping_cost: parseFloat(order.shipping_cost),
        total_amount: parseFloat(order.total_amount),
        items: itemsRes.rows.map(it => ({
          ...it,
          product_price: parseFloat(it.product_price),
          subtotal: parseFloat(it.subtotal),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const result = await pool.query(
      `UPDATE orders
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Order not found', 404);
    }

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, search, page = '1', limit = '15' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 15));
    const offset = (pageNum - 1) * limitNum;

    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (status && typeof status === 'string' && status !== 'all') {
      conditions.push(`o.status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      conditions.push(`(o.order_number ILIKE $${paramIndex} OR u.email ILIKE $${paramIndex} OR p.first_name ILIKE $${paramIndex} OR p.last_name ILIKE $${paramIndex})`);
      params.push(`%${search.trim()}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await pool.query(
      `SELECT COUNT(DISTINCT o.id) as total
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       LEFT JOIN profiles p ON p.user_id = u.id
       ${whereClause}`,
      params
    );
    const total = parseInt(countRes.rows[0].total, 10);

    const ordersRes = await pool.query(
      `SELECT 
        o.id, o.order_number, o.user_id, o.status, o.subtotal, o.shipping_cost, o.total_amount,
        o.shipping_address, o.payment_method, o.payment_status, o.created_at, o.updated_at,
        u.email as customer_email,
        p.first_name, p.last_name, p.phone as customer_phone,
        COUNT(oi.id)::int as item_count
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       LEFT JOIN profiles p ON p.user_id = u.id
       LEFT JOIN order_items oi ON oi.order_id = o.id
       ${whereClause}
       GROUP BY o.id, u.email, p.first_name, p.last_name, p.phone
       ORDER BY o.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limitNum, offset]
    );

    res.status(200).json({
      success: true,
      data: ordersRes.rows.map(o => ({
        ...o,
        subtotal: parseFloat(o.subtotal),
        shipping_cost: parseFloat(o.shipping_cost),
        total_amount: parseFloat(o.total_amount),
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

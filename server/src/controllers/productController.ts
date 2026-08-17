import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool, getClient } from '../config/db';
import { AppError } from '../middleware/errorHandler';

export const createProductSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().positive('Price must be greater than 0'),
  discountPrice: z.number().positive().nullable().optional(),
  stockQuantity: z.number().int().min(0, 'Stock cannot be negative'),
  categoryId: z.number().int().positive().nullable().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  images: z.array(z.object({
    url: z.string().url('Image must be a valid URL'),
    isPrimary: z.boolean().optional(),
  })).min(1, 'At least one product image is required'),
});

export const updateProductSchema = createProductSchema.partial();

const slugify = (text: string): string => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      inStock,
      featured,
      sort = 'newest',
      page = '1',
      limit = '12',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 12));
    const offset = (pageNum - 1) * limitNum;

    const conditions: string[] = ['p.is_active = true'];
    const params: any[] = [];
    let paramIndex = 1;

    if (search && typeof search === 'string' && search.trim() !== '') {
      conditions.push(`(p.name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`);
      params.push(`%${search.trim()}%`);
      paramIndex++;
    }

    if (category && typeof category === 'string' && category.trim() !== '') {
      if (!isNaN(Number(category))) {
        conditions.push(`p.category_id = $${paramIndex}`);
        params.push(Number(category));
        paramIndex++;
      } else {
        conditions.push(`c.slug = $${paramIndex}`);
        params.push(category.trim());
        paramIndex++;
      }
    }

    if (minPrice && !isNaN(Number(minPrice))) {
      conditions.push(`COALESCE(p.discount_price, p.price) >= $${paramIndex}`);
      params.push(Number(minPrice));
      paramIndex++;
    }

    if (maxPrice && !isNaN(Number(maxPrice))) {
      conditions.push(`COALESCE(p.discount_price, p.price) <= $${paramIndex}`);
      params.push(Number(maxPrice));
      paramIndex++;
    }

    if (inStock === 'true') {
      conditions.push('p.stock_quantity > 0');
    }

    if (featured === 'true') {
      conditions.push('p.is_featured = true');
    }

    let orderBy = 'p.created_at DESC';
    if (sort === 'price_asc') {
      orderBy = 'COALESCE(p.discount_price, p.price) ASC';
    } else if (sort === 'price_desc') {
      orderBy = 'COALESCE(p.discount_price, p.price) DESC';
    } else if (sort === 'rating') {
      orderBy = 'p.rating_avg DESC, p.rating_count DESC';
    } else if (sort === 'popular') {
      orderBy = 'p.rating_count DESC, p.created_at DESC';
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(DISTINCT p.id) as total
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ${whereClause}
    `;
    const countRes = await pool.query(countQuery, params);
    const total = parseInt(countRes.rows[0].total, 10);

    // Get products with primary image & category info
    const dataQuery = `
      SELECT 
        p.id, p.name, p.slug, p.description, p.price, p.discount_price,
        p.stock_quantity, p.category_id, p.is_featured, p.is_active,
        p.rating_avg, p.rating_count, p.created_at, p.updated_at,
        c.name as category_name, c.slug as category_slug,
        (
          SELECT image_url 
          FROM product_images 
          WHERE product_id = p.id 
          ORDER BY is_primary DESC, display_order ASC, id ASC 
          LIMIT 1
        ) as primary_image
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    const dataRes = await pool.query(dataQuery, [...params, limitNum, offset]);

    res.status(200).json({
      success: true,
      data: dataRes.rows.map(row => ({
        ...row,
        price: parseFloat(row.price),
        discount_price: row.discount_price ? parseFloat(row.discount_price) : null,
        rating_avg: parseFloat(row.rating_avg),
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

export const getFeaturedProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = `
      SELECT 
        p.id, p.name, p.slug, p.description, p.price, p.discount_price,
        p.stock_quantity, p.category_id, p.is_featured, p.is_active,
        p.rating_avg, p.rating_count, p.created_at,
        c.name as category_name, c.slug as category_slug,
        (
          SELECT image_url 
          FROM product_images 
          WHERE product_id = p.id 
          ORDER BY is_primary DESC, display_order ASC, id ASC 
          LIMIT 1
        ) as primary_image
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = true AND p.is_featured = true
      ORDER BY p.rating_avg DESC, p.created_at DESC
      LIMIT 8
    `;
    const result = await pool.query(query);

    res.status(200).json({
      success: true,
      data: result.rows.map(row => ({
        ...row,
        price: parseFloat(row.price),
        discount_price: row.discount_price ? parseFloat(row.discount_price) : null,
        rating_avg: parseFloat(row.rating_avg),
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getProductByIdOrSlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { identifier } = req.params;

  try {
    const isNumeric = !isNaN(Number(identifier));
    const whereCondition = isNumeric ? 'p.id = $1' : 'p.slug = $1';

    const productRes = await pool.query(
      `SELECT 
        p.id, p.name, p.slug, p.description, p.price, p.discount_price,
        p.stock_quantity, p.category_id, p.is_featured, p.is_active,
        p.rating_avg, p.rating_count, p.created_at, p.updated_at,
        c.name as category_name, c.slug as category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE ${whereCondition}`,
      [identifier]
    );

    if (productRes.rows.length === 0) {
      throw new AppError('Product not found', 404);
    }

    const product = productRes.rows[0];

    // Fetch images
    const imagesRes = await pool.query(
      `SELECT id, image_url, is_primary, display_order
       FROM product_images
       WHERE product_id = $1
       ORDER BY is_primary DESC, display_order ASC, id ASC`,
      [product.id]
    );

    // Fetch related products in same category
    const relatedRes = await pool.query(
      `SELECT 
        p.id, p.name, p.slug, p.price, p.discount_price, p.rating_avg, p.rating_count,
        (
          SELECT image_url 
          FROM product_images 
          WHERE product_id = p.id 
          ORDER BY is_primary DESC, display_order ASC, id ASC 
          LIMIT 1
        ) as primary_image
       FROM products p
       WHERE p.category_id = $1 AND p.id != $2 AND p.is_active = true
       ORDER BY p.rating_avg DESC
       LIMIT 4`,
      [product.category_id, product.id]
    );

    res.status(200).json({
      success: true,
      data: {
        ...product,
        price: parseFloat(product.price),
        discount_price: product.discount_price ? parseFloat(product.discount_price) : null,
        rating_avg: parseFloat(product.rating_avg),
        images: imagesRes.rows,
        primary_image: imagesRes.rows.find(img => img.is_primary)?.image_url || imagesRes.rows[0]?.image_url || null,
        relatedProducts: relatedRes.rows.map(r => ({
          ...r,
          price: parseFloat(r.price),
          discount_price: r.discount_price ? parseFloat(r.discount_price) : null,
          rating_avg: parseFloat(r.rating_avg),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const {
    name,
    description,
    price,
    discountPrice,
    stockQuantity,
    categoryId,
    isFeatured = false,
    isActive = true,
    images = [],
  } = req.body;

  const client = await getClient();

  try {
    await client.query('BEGIN');

    let slug = slugify(name);
    // Ensure unique slug
    const slugCheck = await client.query('SELECT id FROM products WHERE slug = $1', [slug]);
    if (slugCheck.rows.length > 0) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const prodRes = await client.query(
      `INSERT INTO products (name, slug, description, price, discount_price, stock_quantity, category_id, is_featured, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [name, slug, description, price, discountPrice || null, stockQuantity, categoryId || null, isFeatured, isActive]
    );
    const product = prodRes.rows[0];

    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      await client.query(
        `INSERT INTO product_images (product_id, image_url, is_primary, display_order)
         VALUES ($1, $2, $3, $4)`,
        [product.id, img.url, img.isPrimary || i === 0, i]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;
  const {
    name,
    description,
    price,
    discountPrice,
    stockQuantity,
    categoryId,
    isFeatured,
    isActive,
    images,
  } = req.body;

  const client = await getClient();

  try {
    await client.query('BEGIN');

    const existingRes = await client.query('SELECT * FROM products WHERE id = $1', [id]);
    if (existingRes.rows.length === 0) {
      throw new AppError('Product not found', 404);
    }

    const existing = existingRes.rows[0];
    let slug = existing.slug;
    if (name && name !== existing.name) {
      slug = slugify(name);
      const slugCheck = await client.query('SELECT id FROM products WHERE slug = $1 AND id != $2', [slug, id]);
      if (slugCheck.rows.length > 0) {
        slug = `${slug}-${Date.now().toString().slice(-4)}`;
      }
    }

    const updatedRes = await client.query(
      `UPDATE products 
       SET name = COALESCE($1, name),
           slug = COALESCE($2, slug),
           description = COALESCE($3, description),
           price = COALESCE($4, price),
           discount_price = $5,
           stock_quantity = COALESCE($6, stock_quantity),
           category_id = $7,
           is_featured = COALESCE($8, is_featured),
           is_active = COALESCE($9, is_active),
           updated_at = NOW()
       WHERE id = $10
       RETURNING *`,
      [
        name,
        slug,
        description,
        price,
        discountPrice !== undefined ? discountPrice : existing.discount_price,
        stockQuantity,
        categoryId !== undefined ? categoryId : existing.category_id,
        isFeatured !== undefined ? isFeatured : existing.is_featured,
        isActive !== undefined ? isActive : existing.is_active,
        id,
      ]
    );

    if (images && Array.isArray(images) && images.length > 0) {
      await client.query('DELETE FROM product_images WHERE product_id = $1', [id]);
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        await client.query(
          `INSERT INTO product_images (product_id, image_url, is_primary, display_order)
           VALUES ($1, $2, $3, $4)`,
          [id, img.url, img.isPrimary || i === 0, i]
        );
      }
    }

    await client.query('COMMIT');

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedRes.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      throw new AppError('Product not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

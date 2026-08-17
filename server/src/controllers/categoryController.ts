import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { AppError } from '../middleware/errorHandler';

export const createCategorySchema = z.object({
  name: z.string().min(2, 'Category name is required'),
  description: z.string().optional(),
  imageUrl: z.string().url('Image must be a valid URL').optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

const slugify = (text: string): string => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = `
      SELECT 
        c.id, c.name, c.slug, c.description, c.image_url, c.created_at,
        COUNT(p.id)::int as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_active = true
      GROUP BY c.id
      ORDER BY c.name ASC
    `;
    const result = await pool.query(query);

    res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;

  try {
    const isNumeric = !isNaN(Number(id));
    const whereClause = isNumeric ? 'c.id = $1' : 'c.slug = $1';

    const query = `
      SELECT 
        c.id, c.name, c.slug, c.description, c.image_url, c.created_at,
        COUNT(p.id)::int as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_active = true
      WHERE ${whereClause}
      GROUP BY c.id
    `;
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      throw new AppError('Category not found', 404);
    }

    res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { name, description = '', imageUrl = '' } = req.body;

  try {
    let slug = slugify(name);
    const existing = await pool.query('SELECT id FROM categories WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const result = await pool.query(
      `INSERT INTO categories (name, slug, description, image_url)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name.trim(), slug, description.trim(), imageUrl.trim()]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;
  const { name, description, imageUrl } = req.body;

  try {
    const existingRes = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
    if (existingRes.rows.length === 0) {
      throw new AppError('Category not found', 404);
    }

    const existing = existingRes.rows[0];
    let slug = existing.slug;
    if (name && name !== existing.name) {
      slug = slugify(name);
    }

    const result = await pool.query(
      `UPDATE categories 
       SET name = COALESCE($1, name),
           slug = COALESCE($2, slug),
           description = COALESCE($3, description),
           image_url = COALESCE($4, image_url)
       WHERE id = $5
       RETURNING *`,
      [name, slug, description, imageUrl, id]
    );

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      throw new AppError('Category not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

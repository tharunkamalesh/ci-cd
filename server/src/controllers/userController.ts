import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool, getClient } from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const addressSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().min(5, 'Phone number is required'),
  streetAddress: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(3, 'Postal code is required'),
  country: z.string().default('United States'),
  isDefault: z.boolean().optional(),
});

export const getAddresses = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;

  try {
    const result = await pool.query(
      `SELECT id, user_id, full_name, phone, street_address, city, state, postal_code, country, is_default, created_at
       FROM addresses
       WHERE user_id = $1
       ORDER BY is_default DESC, created_at DESC`,
      [userId]
    );

    res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

export const createAddress = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;
  const { fullName, phone, streetAddress, city, state, postalCode, country = 'United States', isDefault = false } = req.body;

  const client = await getClient();

  try {
    await client.query('BEGIN');

    if (isDefault) {
      await client.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [userId]);
    }

    const result = await client.query(
      `INSERT INTO addresses (user_id, full_name, phone, street_address, city, state, postal_code, country, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [userId, fullName.trim(), phone.trim(), streetAddress.trim(), city.trim(), state.trim(), postalCode.trim(), country.trim(), isDefault]
    );

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Address saved successfully',
      data: result.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

export const updateAddress = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const { fullName, phone, streetAddress, city, state, postalCode, country = 'United States', isDefault = false } = req.body;

  const client = await getClient();

  try {
    await client.query('BEGIN');

    if (isDefault) {
      await client.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [userId]);
    }

    const result = await client.query(
      `UPDATE addresses 
       SET full_name = $1, phone = $2, street_address = $3, city = $4, state = $5, postal_code = $6, country = $7, is_default = $8
       WHERE id = $9 AND user_id = $10
       RETURNING *`,
      [fullName.trim(), phone.trim(), streetAddress.trim(), city.trim(), state.trim(), postalCode.trim(), country.trim(), isDefault, id, userId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Address not found', 404);
    }

    await client.query('COMMIT');

    res.status(200).json({
      success: true,
      message: 'Address updated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

export const deleteAddress = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
    if (result.rows.length === 0) {
      throw new AppError('Address not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Address deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { z } from 'zod';
import { pool, getClient } from '../config/db';
import { ENV } from '../config/env';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { JwtPayload, UserWithProfile } from '../types';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const updateProfileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
  avatarUrl: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_EXPIRES_IN as any,
  });
};

export const register = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { email, password, firstName, lastName, phone } = req.body;
  const client = await getClient();

  try {
    // Check existing email
    const existing = await client.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existing.rows.length > 0) {
      throw new AppError('An account with this email address already exists.', 400);
    }

    await client.query('BEGIN');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const userRes = await client.query(
      `INSERT INTO users (email, password_hash, role, status)
       VALUES ($1, $2, 'customer', 'active')
       RETURNING id, email, role, status, created_at`,
      [email.toLowerCase().trim(), passwordHash]
    );
    const user = userRes.rows[0];

    const profileRes = await client.query(
      `INSERT INTO profiles (user_id, first_name, last_name, phone)
       VALUES ($1, $2, $3, $4)
       RETURNING first_name, last_name, phone, avatar_url`,
      [user.id, firstName.trim(), lastName.trim(), phone || '']
    );
    const profile = profileRes.rows[0];

    // Create default cart and wishlist
    await client.query('INSERT INTO carts (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [user.id]);
    await client.query('INSERT INTO wishlists (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [user.id]);

    await client.query('COMMIT');

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          status: user.status,
          firstName: profile.first_name,
          lastName: profile.last_name,
          phone: profile.phone,
          avatarUrl: profile.avatar_url,
          createdAt: user.created_at,
        },
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

export const login = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { email, password } = req.body;

  try {
    const userRes = await pool.query(
      `SELECT u.id, u.email, u.password_hash, u.role, u.status, u.created_at,
              p.first_name, p.last_name, p.phone, p.avatar_url
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       WHERE u.email = $1`,
      [email.toLowerCase().trim()]
    );

    if (userRes.rows.length === 0) {
      throw new AppError('Invalid email or password', 401);
    }

    const user = userRes.rows[0];

    if (user.status === 'disabled') {
      throw new AppError('Your account has been disabled. Please contact support.', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          status: user.status,
          firstName: user.first_name || '',
          lastName: user.last_name || '',
          phone: user.phone || '',
          avatarUrl: user.avatar_url || '',
          createdAt: user.created_at,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userRes = await pool.query(
      `SELECT u.id, u.email, u.role, u.status, u.created_at,
              p.first_name, p.last_name, p.phone, p.avatar_url
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user!.userId]
    );

    if (userRes.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    const user = userRes.rows[0];

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        phone: user.phone || '',
        avatarUrl: user.avatar_url || '',
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { email } = req.body;

  try {
    const userRes = await pool.query('SELECT id, email FROM users WHERE email = $1', [email.toLowerCase().trim()]);

    if (userRes.rows.length === 0) {
      // Return 200 for security to prevent user enumeration
      res.status(200).json({
        success: true,
        message: 'If an account with that email exists, password reset instructions have been generated.',
      });
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour

    await pool.query(
      'UPDATE users SET reset_password_token = $1, reset_password_expires = $2 WHERE id = $3',
      [resetToken, expiresAt, userRes.rows[0].id]
    );

    res.status(200).json({
      success: true,
      message: 'Password reset link generated.',
      data: {
        resetToken, // Included for demonstration / demo testing
        expiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { token, newPassword } = req.body;

  try {
    const userRes = await pool.query(
      `SELECT id FROM users 
       WHERE reset_password_token = $1 AND reset_password_expires > NOW()`,
      [token]
    );

    if (userRes.rows.length === 0) {
      throw new AppError('Invalid or expired password reset token.', 400);
    }

    const userId = userRes.rows[0].id;
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await pool.query(
      `UPDATE users 
       SET password_hash = $1, reset_password_token = NULL, reset_password_expires = NULL, updated_at = NOW()
       WHERE id = $2`,
      [passwordHash, userId]
    );

    res.status(200).json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { firstName, lastName, phone, avatarUrl } = req.body;
  const userId = req.user!.userId;

  try {
    const result = await pool.query(
      `INSERT INTO profiles (user_id, first_name, last_name, phone, avatar_url, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (user_id) 
       DO UPDATE SET first_name = $2, last_name = $3, phone = $4, avatar_url = $5, updated_at = NOW()
       RETURNING first_name, last_name, phone, avatar_url`,
      [userId, firstName.trim(), lastName.trim(), phone || '', avatarUrl || '']
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        firstName: result.rows[0].first_name,
        lastName: result.rows[0].last_name,
        phone: result.rows[0].phone,
        avatarUrl: result.rows[0].avatar_url,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user!.userId;

  try {
    const userRes = await pool.query('SELECT password_hash FROM users WHERE id = $1', [userId]);
    if (userRes.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, userRes.rows[0].password_hash);
    if (!isMatch) {
      throw new AppError('Current password is incorrect', 400);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await pool.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [passwordHash, userId]);

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

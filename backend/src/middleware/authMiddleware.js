/**
 * server/middleware/authMiddleware.js
 * JWT cookie & Bearer token verification middleware + cookie helper
 */
import jwt from 'jsonwebtoken';
import { getAdminAuthConfig, getEnvConfig } from '../config/env.js';

export function getCookieOptions() {
  const { isProd, allowedOrigins } = getEnvConfig();
  const isCrossOrigin = allowedOrigins.some((u) => !u.includes('localhost') && !u.includes('127.0.0.1'));

  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd && isCrossOrigin ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000
  };
}

export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token =
    req.cookies?.token ||
    (authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null);

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. Please log in.' });
  }

  const { jwtSecret } = getAdminAuthConfig();
  if (!jwtSecret) {
    console.error('[AUTH ERROR] JWT_SECRET is not configured in environment variables.');
    return res.status(500).json({ success: false, message: 'Server authentication configuration missing (JWT_SECRET).' });
  }

  try {
    const verified = jwt.verify(token, jwtSecret);
    req.user = verified;
    next();
  } catch {
    return res.status(403).json({ success: false, message: 'Invalid or expired session token.' });
  }
}

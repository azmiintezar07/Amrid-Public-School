/**
 * server/controllers/authController.js
 */
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getAdminAuthConfig } from '../config/env.js';
import { getCookieOptions } from '../middleware/authMiddleware.js';
import { rateLimitStore } from '../middleware/rateLimiter.js';

export function login(req, res) {
  const username = (req.body?.username || '').trim();
  const password = (req.body?.password || '').trim();

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Please provide both username and password.' });
  }

  const { username: validUsername, passwordHash, jwtSecret } = getAdminAuthConfig();
  if (!jwtSecret) {
    return res.status(500).json({ success: false, message: 'Server configuration error: JWT_SECRET not set.' });
  }

  if (username.toLowerCase() !== validUsername.toLowerCase()) {
    return res.status(401).json({ success: false, message: 'Invalid username or password.' });
  }

  const passValid = bcrypt.compareSync(password, passwordHash);
  if (!passValid) {
    return res.status(401).json({ success: false, message: 'Invalid username or password.' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip = (forwarded ? forwarded.split(',')[0].trim() : req.socket.remoteAddress) || 'unknown-ip';
  rateLimitStore.delete(ip);

  const token = jwt.sign({ username: validUsername }, jwtSecret, { expiresIn: '1d' });
  res.cookie('token', token, getCookieOptions(req));

  res.json({
    success: true,
    token,
    username: validUsername,
    message: 'Login successful.'
  });
}

export function logout(req, res) {
  res.clearCookie('token', getCookieOptions(req));
  res.json({ success: true, message: 'Logged out successfully.' });
}

export function checkSession(req, res) {
  res.json({ success: true, username: req.user.username });
}

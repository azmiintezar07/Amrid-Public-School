/**
 * server/routes/authRoutes.js
 */
import express from 'express';
import { login, logout, checkSession } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post(
  '/login',
  rateLimiter(10, 15 * 60 * 1000, 'Too many login attempts. Please wait 15 minutes before trying again.'),
  login
);
router.post('/logout', logout);
router.get('/check-session', authenticateToken, checkSession);

export default router;

/**
 * server/routes/authRoutes.js
 */
import express from 'express';
import {
  login,
  logout,
  checkSession,
  requestPasswordReset,
  verifyPasswordResetOtp,
  resetPasswordWithOtp,
  getAdminCredentials,
  updateAdminCredentials
} from '../controllers/authController.js';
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

router.post(
  '/forgot-password/request',
  rateLimiter(5, 15 * 60 * 1000, 'Too many password reset requests. Please wait 15 minutes before trying again.'),
  requestPasswordReset
);
router.post(
  '/forgot-password/verify',
  rateLimiter(10, 15 * 60 * 1000, 'Too many verification attempts. Please wait 15 minutes before trying again.'),
  verifyPasswordResetOtp
);
router.post(
  '/forgot-password/reset',
  rateLimiter(10, 15 * 60 * 1000, 'Too many password reset attempts. Please wait 15 minutes before trying again.'),
  resetPasswordWithOtp
);

router.get('/admin/credentials', authenticateToken, getAdminCredentials);
router.put('/admin/credentials', authenticateToken, updateAdminCredentials);

export default router;

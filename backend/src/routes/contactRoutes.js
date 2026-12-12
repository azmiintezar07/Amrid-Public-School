/**
 * server/routes/contactRoutes.js
 */
import express from 'express';
import { createContactMessage, retryContactNotification } from '../controllers/contactController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post(
  '/contact',
  rateLimiter(10, 60 * 60 * 1000, 'Too many messages sent. Please wait before submitting again.'),
  createContactMessage
);
router.post('/contacts/:id/retry-notification', authenticateToken, retryContactNotification);

export default router;

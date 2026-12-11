/**
 * server/routes/enquiryRoutes.js
 */
import express from 'express';
import {
  createEnquiry,
  addEnquiryNote,
  getNotificationHistory,
  retryNotification
} from '../controllers/enquiryController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post(
  '/enquiry',
  rateLimiter(10, 60 * 60 * 1000, 'Too many enquiry requests. Please wait before submitting again.'),
  createEnquiry
);
router.post('/enquiry-note', authenticateToken, addEnquiryNote);
router.get('/notifications/history', authenticateToken, getNotificationHistory);
router.post('/enquiries/:id/retry-notification', authenticateToken, retryNotification);

export default router;

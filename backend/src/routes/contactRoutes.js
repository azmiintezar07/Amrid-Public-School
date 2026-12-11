/**
 * server/routes/contactRoutes.js
 */
import express from 'express';
import { createContactMessage } from '../controllers/contactController.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post(
  '/contact',
  rateLimiter(10, 60 * 60 * 1000, 'Too many messages sent. Please wait before submitting again.'),
  createContactMessage
);

export default router;

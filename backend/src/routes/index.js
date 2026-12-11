/**
 * server/routes/index.js
 * Aggregates all MVC API routes under /api
 */
import express from 'express';
import { getHealth } from '../controllers/healthController.js';
import authRoutes from './authRoutes.js';
import contentRoutes from './contentRoutes.js';
import mediaRoutes from './mediaRoutes.js';
import enquiryRoutes from './enquiryRoutes.js';
import contactRoutes from './contactRoutes.js';
import submissionRoutes from './submissionRoutes.js';

const router = express.Router();

router.get('/health', getHealth);
router.use(authRoutes);
router.use(contentRoutes);
router.use(mediaRoutes);
router.use(enquiryRoutes);
router.use(contactRoutes);
router.use(submissionRoutes);

export default router;

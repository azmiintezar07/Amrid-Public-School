/**
 * server/routes/contentRoutes.js
 */
import express from 'express';
import { getContent, saveContent } from '../controllers/contentController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/content', getContent);
router.post('/save-content', authenticateToken, saveContent);

export default router;

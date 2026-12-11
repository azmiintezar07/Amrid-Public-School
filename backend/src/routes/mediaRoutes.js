/**
 * server/routes/mediaRoutes.js
 */
import express from 'express';
import { uploadMedia, listMedia, deleteMedia } from '../controllers/mediaController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { uploadMediaMiddleware } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/upload', authenticateToken, (req, res, next) => {
  uploadMediaMiddleware(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
}, uploadMedia);

router.get('/media', authenticateToken, listMedia);
router.delete('/media/:id', authenticateToken, deleteMedia);
router.delete('/media', authenticateToken, deleteMedia);

export default router;

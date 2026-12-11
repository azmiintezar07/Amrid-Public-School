/**
 * server/routes/submissionRoutes.js
 */
import express from 'express';
import { getSubmissions, updateSubmission, deleteSubmission } from '../controllers/submissionController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/submissions', authenticateToken, getSubmissions);
router.post('/update-submission', authenticateToken, updateSubmission);
router.delete('/submission', authenticateToken, deleteSubmission);

export default router;

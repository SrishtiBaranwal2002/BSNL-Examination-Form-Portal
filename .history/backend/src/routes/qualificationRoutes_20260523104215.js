import express from 'express';
import { getFullPreview } from '../controllers/previewController.js';

const router = express.Router();

// Yeh endpoint banayein
router.get('/preview/:registrationno', getFullPreview);

export default router;
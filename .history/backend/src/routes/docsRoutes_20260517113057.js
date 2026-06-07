import express from 'express';
const router =express.Router();
import {docs} from '../controllers/docsController.js';
router.post('/docs',docs);
export default router;
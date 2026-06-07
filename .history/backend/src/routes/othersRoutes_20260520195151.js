import express from 'express';
const router =express.Router();
import {otherinfo} from '../controllers/othersController.js';
router.post('/otherdetails',otherinfo);
router.get('/otherdetails',otherinfo)
export default router;
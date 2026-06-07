import express from 'express';
const router = express.Router();
// Dhyaan dein: File extension .js likhna zaroori hai
import { savePersonalInfo } from '../controllers/candidateController.js'; 

// Route path ko simple rakhein kyunki prefix server.js mein define hoga
router.post('/personalinfo', savePersonalInfo);

export default router;
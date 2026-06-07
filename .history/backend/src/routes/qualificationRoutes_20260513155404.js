import express from 'express';
const router = express.Router();
// Dhyaan dein: File extension .js likhna zaroori hai
import { qualification } from '../controllers/qualificationController.js'; 

// Route path ko simple rakhein kyunki prefix server.js mein define hoga
router.post('/qualification', qualification);

export default router;
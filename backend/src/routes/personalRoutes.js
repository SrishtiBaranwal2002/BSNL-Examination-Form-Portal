import express from 'express';
const router = express.Router();
// अब यहाँ getPersonalInfo को भी import करें
import { savePersonalInfo, getPersonalInfo } from '../controllers/personalController.js'; 

router.post('/personalinfo', savePersonalInfo);

// यहाँ getPersonalInfo फंक्शन को जोड़ें
router.get("/personalinfo/:registrationno", getPersonalInfo); 

export default router;
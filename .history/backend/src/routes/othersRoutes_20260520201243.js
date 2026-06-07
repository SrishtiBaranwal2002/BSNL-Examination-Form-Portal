import express from 'express';
const router = express.Router();
// दोनों फंक्शन्स को कंट्रोलर से इम्पोर्ट करें
import { otherinfo, getOtherInfo } from '../controllers/othersController.js';

// 📥 डेटा सेव करने का राउट (POST)
router.post('/otherdetails', otherinfo);

// 📤 डेटा वापस फ़ेच करने का राउट (GET) -> उदा. /api/v1/otherdetails/BSNL2026457625
router.get('/otherdetails/:regNo', getOtherInfo);

export default router;
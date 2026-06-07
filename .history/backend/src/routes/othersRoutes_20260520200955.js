import express from 'express';
const router = express.Router();
// दोनों फंक्शन्स इम्पोर्ट करें
import { otherinfo, getOtherInfo } from '../controllers/othersController.js';

router.post('/otherdetails', otherinfo);            // डेटा सेव करने के लिए
router.get('/otherdetails/:regNo', getOtherInfo);   // रजिस्ट्रेशन नंबर से डेटा शो करने के लिए

export default router;
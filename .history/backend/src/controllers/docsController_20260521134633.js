// src/routes/docsRoutes.js

import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs'; 
import { fileURLToPath } from 'url'; 

// 🎯 कंट्रोलर से दोनों फंक्शन्स (Save और Get) इम्पोर्ट करें
import { saveDocuments, getUploadedDocs } from '../controllers/docsController.js'; 

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../../uploads'); 

// यदि 'uploads' फ़ोल्डर गायब है, तो उसे ऑटो-क्रिएट करें
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`📁 Dynamic folder created at: ${uploadDir}`);
}

// Multer स्टोरेज कॉन्फ़िगरेशन
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); 
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

const cpUpload = upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'sign', maxCount: 1 },
  { name: 'tenth', maxCount: 1 },
  { name: 'ca_cma', maxCount: 1 },
  { name: 'id_proof', maxCount: 1 }
]);

// 📤 1. POST API: डेटाबेस और स्टोरेज में फ़ाइलें सेव करने के लिए
router.post('/docs', cpUpload, saveDocuments);

// 📥 2. GET API: प्रीव्यू पेज पर डेटा और इमेजेस दिखाने के लिए (यह बेहद ज़रूरी है)
router.get('/docs/:registrationno', getUploadedDocs);

export default router;
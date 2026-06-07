// src/routes/docsRoutes.js

import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs'; // 👈 फ़ोल्डर खुद बनाने के लिए इम्पोर्ट करें
import { fileURLToPath } from 'url'; // 👈 सटीक रास्ता निकालने के लिए

import { docs } from '../controllers/docsController.js'; 

const router = express.Router();

// 🛠️ सुधार: वर्तमान फ़ाइल के आधार पर रूट 'uploads' फ़ोल्डर का सटीक रास्ता निकालना
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// यह कोड हमेशा सही 'backend/uploads' फ़ोल्डर का रास्ता बनाएगा, चाहे टर्मिनल कहीं से भी खुला हो
const uploadDir = path.join(__dirname, '../../uploads'); 

// 🛠️ सुरक्षा कवच: यदि 'uploads' फ़ोल्डर गायब है, तो कोड इसे फ़ाइल सेव करने से ठीक पहले बना देगा
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`📁 Dynamic folder created at: ${uploadDir}`);
}

// Multer स्टोरेज कॉन्फ़िगरेशन
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); // 👈 अब यह 100% सही रास्ते पर फ़ाइल भेजेगा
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

router.post('/docs', cpUpload, docs);
router.get ('/docs',cpUpload,docs );

export default router;
// src/routes/docsRoutes.js

import express from 'express';
import multer from 'multer';
import path from 'path';

// 1. सही कंट्रोलर पाथ (चेक करें कि ऊपर कोई फालतू या गलत इम्पोर्ट न हो)
import { docs } from '../controllers/docsController.js'; 

const router = express.Router();

// Multer स्टोरेज कॉन्फ़िगरेशन
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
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

// 2. रूट को डिफाइन करें
router.post('/docs', cpUpload, docs);

export default router;
import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs'; 
import { fileURLToPath } from 'url'; 

// 🌟 FIX: Controller se docs aur getDocs dono ko import kiya
import { docs, getDocs } from '../controllers/docsController.js'; 

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../../uploads'); 

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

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

// 📂 Data save karne ke liye route (POST)
router.post('/docs', cpUpload, docs);

// 🔍 FIX: Data frontend par dikhane ke liye route (GET) - No cpUpload required
router.get('/docs', getDocs); 

export default router;
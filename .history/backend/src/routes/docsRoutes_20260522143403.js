import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs'; 
import { fileURLToPath } from 'url'; 

// Controller se docs (POST) aur getDocs (GET) dono functions ko import kiya
import { docs, getDocs } from '../controllers/docsController.js'; 

const router = express.Router();

// Upload Directory Path Management
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../../uploads'); 

// Check if folder exists, else create dynamically
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`📁 Dynamic folder created at: ${uploadDir}`);
}

// Multer configurations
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

// 📂 Route for saving documents (POST)
router.post('/docs', cpUpload, docs);

// 🔍 FIX: Route for fetching/showing documents (GET) - No cpUpload required here
router.get('/docs/:registrationno', getDocs);

export default router;
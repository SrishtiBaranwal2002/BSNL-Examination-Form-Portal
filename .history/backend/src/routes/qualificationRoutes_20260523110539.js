import express from "express";
const router = express.Router();
import { addQualification } from "../controllers/qualificationController.js"; // Aapka controller

// Route definition (Agar index.js mein /api/v1 prefix hai, toh yahan sirf '/qualification' likhein)
router.post("/qualification", addQualification); 

export default router;
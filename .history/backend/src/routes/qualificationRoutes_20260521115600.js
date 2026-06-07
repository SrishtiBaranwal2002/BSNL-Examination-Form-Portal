import express from "express";
import { saveQualification, getQualification } from "../controllers/qualificationController.js";

const router = express.Router();

router.post("/qualification", saveQualification);
router.get("/qualification/:registrationno", getQualification); // ✅ Fixed param and function

export default router;
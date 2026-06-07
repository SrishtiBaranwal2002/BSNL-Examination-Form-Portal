import express from "express";
import { saveQualification } from "../controllers/qualificationController.js";

const router = express.Router();

router.post("/qualification", saveQualification);
router.get("/qualification", saveQualification)

export default router;
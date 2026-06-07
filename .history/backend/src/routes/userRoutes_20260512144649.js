// ❌ Galat (bin .js ke)
// import { registerUser } from "../controllers/userController"; 

// ✅ Sahi (.js extension ke saath)
import { registerUser, getUsers } from "../controllers/userController.js"; 
import express from "express";

const router = express.Router();

router.post("/candidate_details/register", registerUser);
router.get("/candidate_details", getUsers);

export default router;
import express from "express";
import { registerUser, getUsers, loginCheck } from "../controllers/userController.js";

const router = express.Router();

router.post("/candidate_details/register", registerUser);

// 🚨 यहाँ "/candidate_details/users" को बदलकर "/candidate_details/register" कर दें
router.get("/candidate_details/register", getUsers); 

router.post("/candidate_details/loginCheck", loginCheck);

export default router;
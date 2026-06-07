import express from "express";
import { registerUser, getUsers } from "../controllers/userController.js";

const router = express.Router();

router.post("/candidate_details/register", registerUser);



export default router;
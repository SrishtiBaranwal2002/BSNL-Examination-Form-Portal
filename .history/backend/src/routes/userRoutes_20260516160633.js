import express from "express";
import { registerUser, getUsers , loginCheck} from "../controllers/userController.js";

const router = express.Router();

router.post("/candidate_details/register", registerUser);
router.get("/candidate_details/users", getUsers);
router.post("/candidate_details/loginCheck", loginCheck);


export default router;
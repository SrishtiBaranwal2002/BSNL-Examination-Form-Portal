// backend/src/controllers/userController.js
import CandidateDetails from "../models/userModels.js";


export const registerUser = async (req, res) => {
  try {
    const user = await CandidateDetails.create(req.body); // form data insert
    res.json({ message: "User registered successfully!", user });
  } catch (err) {
    console.error("DB Error:", err);
    res.status(500).json({ error: "Database insert failed" });
  }
};

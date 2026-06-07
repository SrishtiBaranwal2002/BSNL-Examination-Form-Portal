import express from "express";
import cors from "cors";
import userRoutes from "./src/routes/userRoutes.js";
import User from "../models/userModels.js";

const app = express();
const PORT = 8000;

app.use(cors({ origin: ["http://localhost:5173","http://localhost:5174"], credentials: true }));
app.use(express.json());

app.use("/api/v1/users", userRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

import express from "express";
import cors from "cors";
import userRoutes from "./src/routes/userRoutes.js";


const app = express();
const PORT = 8000;

app.use(cors({ origin: ["http://localhost:5173","http://localhost:5174"], credentials: true }));
app.use(express.json());

import userRoutes from "./src/routes/userRoutes.js"; // Import check karein

app.use("/api/v1", userRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

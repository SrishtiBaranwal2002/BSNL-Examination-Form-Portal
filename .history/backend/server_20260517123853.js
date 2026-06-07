import express from "express";
import cors from "cors";
import fs from "fs"; // 👈 Added to safely manage directories
import userRoutes from "./src/routes/userRoutes.js";
import personalRoutes from "./src/routes/personalRoutes.js";
import othersRoutes from "./src/routes/othersRoutes.js";
import qualificationRoutes from "./src/routes/qualificationRoutes.js";
import Docs from "./src/routes/docsRoutes.js";

const app = express();
const PORT = 8000;

// Middleware Setup
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"], credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // 👈 1. Added to parse rich multi-part text data

// 👈 2. Added to serve uploaded documents/images statically to the frontend
app.use('/uploads', express.static('uploads'));

// 👈 3. Guard: Automatically creates the 'uploads' directory if it's missing on server start
if (!fs.existsSync('./uploads')) {
    fs.mkdirSync('./uploads');
}

// Routes Mapping
app.use("/api/v1/", userRoutes);
app.use('/api/v1/', personalRoutes);
app.use('/api/v1/', othersRoutes);
app.use('/api/v1/', qualificationRoutes);
app.use('/api/v1/', Docs); // 👈 Correctly wired up

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
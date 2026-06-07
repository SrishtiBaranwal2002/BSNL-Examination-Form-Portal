import express from "express";
import cors from "cors";
import path from "path";

// Routes Imports
import userRoutes from "./src/routes/userRoutes.js";
import personalRoutes from "./src/routes/personalRoutes.js";
import othersRoutes from "./src/routes/othersRoutes.js";
import qualificationRoutes from "./src/routes/qualificationRoutes.js";
import Docs from "./src/routes/docsRoutes.js";
import previewRoutes from "./src/routes/previewRoutes.js"; // Sahi naam use karein

const app = express();
const PORT = 8000;

app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"], credentials: true }));
app.use(express.json());

// Routes
app.use("/api/v1", userRoutes);
app.use('/api/v1', personalRoutes);
app.use('/api/v1', othersRoutes);
app.use('/api/v1', qualificationRoutes);
app.use('/api/v1', Docs);
app.use('/api/v1', previewRoutes); // Ab ye error nahi dega

// Static Files (Sirf ek baar)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
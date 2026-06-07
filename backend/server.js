import express from "express";
import cors from "cors";
import userRoutes from "./src/routes/userRoutes.js";
import personalRoutes from "./src/routes/personalRoutes.js";
import othersRoutes from "./src/routes/othersRoutes.js";
import qualificationRoutes from"./src/routes/qualificationRoutes.js";
import Docs from "./src/routes/docsRoutes.js";
import path from "path";
import multer from "multer";





const app = express();
const PORT = 8000;

app.use(cors({ origin: ["http://localhost:5173","http://localhost:5174"], credentials: true }));
app.use((req, res, next) => {
    console.log(`📡 Incoming Request: ${req.method} ${req.url}`);
    next();
});
app.use(express.json());


app.use("/api/v1", userRoutes);
app.use('/api/v1', personalRoutes);
app.use('/api/v1',othersRoutes);
app.use('/api/v1',qualificationRoutes);
app.use('/api/v1', Docs);
app.use('/uploads', express.static(path.resolve('uploads')));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
// अगर आपका इमेज फोल्डर रूट पर 'uploads' नाम से है:
app.use('/uploads', express.static('uploads'));




app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

import express from "express";
import cors from "cors";
import userRoutes from "./src/routes/userRoutes.js";
import personalRoutes from "./src/routes/personalRoutes.js";
import othersRoutes from "./src/routes/othersRoutes.js";
import qualificationRoutes from"./src/routes/qualificationRoutes.js";
import docsRoutes from"./src/routes/docsRoutes";



const app = express();
const PORT = 8000;

app.use(cors({ origin: ["http://localhost:5173","http://localhost:5174"], credentials: true }));
app.use(express.json());


app.use("/api/v1/", userRoutes);
app.use('/api/v1/', personalRoutes);
app.use('/api/v1/',othersRoutes)
app.use('/api/v1/',qualificationRoutes)
app.use('/api/v1/',docsRoutes)

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

import express from "express";
import cors from "cors";
import userRoutes from "./src/routes/userRoutes.js";


const app = express();
const PORT = 8000;

app.use(cors({ origin: ["http://localhost:5173","http://localhost:5174"], credentials: true }));
app.use(express.json());

app.use("http://localhost:8000/api/v1/candidate_details/register");

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

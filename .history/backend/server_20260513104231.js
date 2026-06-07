import express from "express";
import cors from "cors";
import userRoutes from "./src/routes/userRoutes.js";
import personalRoutes from "./src/routes/personalRoutes.js";


const app = express();
const PORT = 8000;

app.use(cors({ origin: ["http://localhost:5173","http://localhost:5174"], credentials: true }));
app.use(express.json());


app.use("/api/v1/", userRoutes);
// server.js mein ise badlein:
app.use('/api/v1/candidate_details', personalRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

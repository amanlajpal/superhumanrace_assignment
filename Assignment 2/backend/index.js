import express, { json } from "express";
import cors from "cors";
import dashboardRoutes from "./routes/dashboard.routes.js";
import dotenv from "dotenv";

dotenv.config()
const PORT = process.env.PORT;

const app = express();

app.use(cors());
app.use(json());

app.use("/api/dashboards", dashboardRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

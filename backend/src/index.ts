require("dotenv").config();
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { connectDB } from "./config/db";
import aiRouter from "./Router/aiRoutes";
import authRouter from "./Router/authRoutes";

const app = express();
const PORT = process.env.PORT || 3000;
connectDB();


app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));

app.use("/", aiRouter);
app.use("/api/auth", authRouter);

app.listen(PORT, () => {
  console.log(`DevPilot Server running on http://localhost:${PORT}`);
});

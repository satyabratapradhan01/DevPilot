require("dotenv").config();
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { connectDB } from "./config/db";
import { verifyMailer } from "./config/mailer";
import aiRouter from "./Router/aiRoutes";
import authRouter from "./Router/authRoutes";
import { requireDb } from "./middleware/requireDb";

const app = express();
const PORT = process.env.PORT || 3000;

void connectDB();
void verifyMailer();

// FRONTEND_URL may hold several comma-separated origins. Any localhost port is
// allowed outside production so Vite falling back to another port still works.
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
const isDev = process.env.NODE_ENV !== "production";

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      if (isDev && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return cb(null, true);
      return cb(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));

app.use("/", aiRouter);
app.use("/api/auth", requireDb, authRouter);

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

app.listen(PORT, () => {
  console.log(`DevPilot Server running on http://localhost:${PORT}`);
});

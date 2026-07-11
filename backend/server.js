import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import { GoogleGenAI } from "@google/genai";

import { dbConect } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
const app = express();
const PORT = process.env.PORT || 5000;

dbConect();
app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({});

app.get("/", async (req, res) => {
  res.setHeader("Content-Type", "text/plain");
  res.setHeader("Transfer-Encoding", "chunked");

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-lite",
    contents: "can you create tobo app",
  });

  for await (const chunk of response) {
    res.write(response.text);
  }

  res.send(response.text);
});

// mongoose.connect(process.env.MONGO_URI)
// .then(()=> console.log("MongoDB Connected"))
// .catch(err=>console.log(err));

app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
  console.log("server is run port no. 8080");
});

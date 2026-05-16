import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import { dbConect } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config({
  path: "./.env",
});

const app = express();
const PORT = process.env.PORT || 5000;

dbConect();
app.use(cors());
app.use(express.json());



app.get("/", (req, res) => {
  console.log("API is working..");
});

// mongoose.connect(process.env.MONGO_URI)
// .then(()=> console.log("MongoDB Connected"))
// .catch(err=>console.log(err));

app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
  console.log("server is run port no. 8080");
});

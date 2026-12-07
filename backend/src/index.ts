require("dotenv").config();
import express from "express";
import cors from "cors";

import aiRouter from "./Router/aiRoutes";

const app = express();
const PORT = process.env.PORT || 3000; 


app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/", aiRouter);

app.listen(PORT, () => {
  console.log(`DevPilot Server running on http://localhost:${PORT}`);
});

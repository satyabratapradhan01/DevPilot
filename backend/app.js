import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.get("/", async (req, res) => {
  try {
    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Transfer-Encoding", "chunked");

    // UPDATED: Switched from gemini-1.5-flash to gemini-2.5-flash
    const stream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash", 
      contents: "Can you create a todo app?",
    });
console.log("\n--- AI Response Started ---");
    for await (const chunk of stream) {
        console.log(chunk.text);
      res.write(chunk.text); // send chunks continuously
    }
console.log("\n--- AI Response Finished ---\n");
    res.end(); // finish stream

  } catch (err) {
    console.error("Gemini Error:", err);
    
    // Safety check: if an error happens during streaming, handle it cleanly
    if (!res.headersSent) {
      if (err.status === 503) {
        return res.status(503).send("AI servers are busy. Please refresh in a few seconds.");
      }
      res.status(500).send("Error generating response");
    } else {
      res.end();
    }
  }
});

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
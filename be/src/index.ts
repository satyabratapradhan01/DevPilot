require("dotenv").config();

import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";

import { BASE_PROMPT, getSystemPrompt } from "./prompts";
import { basePrompt as reactBasePrompt } from "./defaults/react";
import { basePrompt as nodeBasePrompt } from "./defaults/node";

const app = express();

app.use(cors());
app.use(express.json());

// -------------------------
// AI Clients
// -------------------------

const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

// console.log(gemini)
// console.log(groq)
// -------------------------
// Gemini (Default)
// -------------------------

async function askGemini(
  prompt: string,
  systemPrompt: string,
  maxTokens = 8000,
): Promise<string> {
  const response = await gemini.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      systemInstruction: systemPrompt,
      maxOutputTokens: maxTokens,
    },
  });

  return response.text ?? "";
}

// -------------------------
// Groq (Fallback)
// -------------------------

async function askGroq(
  prompt: string,
  systemPrompt: string,
  maxTokens = 8000,
): Promise<string> {
  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",

    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: prompt,
      },
    ],

    max_completion_tokens: maxTokens,
  });

  return response.choices[0].message.content || "";
}

// -------------------------
// AI Router
// Gemini -> Groq
// -------------------------

async function generateResponse(
  prompt: string,
  systemPrompt: string,
  maxTokens = 3000,
): Promise<string> {
  try {
    console.log("Using Gemini...");

    return await askGemini(prompt, systemPrompt, maxTokens);
  } catch (err) {
    console.error("Gemini Error:", err);
    console.log("Gemini failed. Switching to Groq...");

    return await askGroq(prompt, systemPrompt, maxTokens);
  }
}

// =======================================================
// TEMPLATE API
// =======================================================

app.post("/template", async (req, res) => {
  try {
    const prompt = req.body.prompt;

   console.log(`prompt:- ${prompt}`);

    const templatePrompt = `
You are a classifier.

Your task is to classify the user's request.

Rules:
- Output EXACTLY one word.
- Only valid outputs are:
node
react
- Do not explain.
- Do not use markdown.
- Do not use bold.
- Do not add punctuation.
- Do not add new lines.
- Do not add any other text.

If the project is a frontend/UI/web app, output:
react

If the project is a backend/API/server, output:
node
`;

    const answer = (
      await generateResponse(
        prompt,
        templatePrompt,
        20,
      )
    )
      .trim()
      .toLowerCase();

    console.log(`answer:- ${answer}`);

    if (answer === "react") {
      return res.json({
        prompts: [
          BASE_PROMPT,
          `Here is an artifact that contains all files of the project visible to you.
Consider the contents of ALL files in the project.

${reactBasePrompt}

Here is a list of files that exist on the file system but are not being shown to you:

- .gitignore
- package-lock.json`,
        ],
        uiPrompts: [reactBasePrompt],
      });
    }

    if (answer === "node") {
      return res.json({
        prompts: [
          BASE_PROMPT,
          `Here is an artifact that contains all files of the project visible to you.
Consider the contents of ALL files in the project.

${nodeBasePrompt}

Here is a list of files that exist on the file system but are not being shown to you:

- .gitignore
- package-lock.json`,
        ],
        uiPrompts: [nodeBasePrompt],
      });
    }

    return res.status(400).json({
      message: "Unable to determine project type.",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// =======================================================
// CHAT API
// =======================================================

app.post("/chat", async (req, res) => {
  try {
    const messages = req.body.messages;

    const prompt = messages
      .map((msg: any) => `${msg.role}: ${msg.content}`)
      .join("\n");

    const response = await generateResponse(prompt, getSystemPrompt(), 8000);
    console.log(`response:- ${response}`);
    return res.json({
      response,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// =======================================================

app.listen(3000, () => {
  console.log("DevPilot Server running on http://localhost:3000");
});

import {Request, Response} from "express";
import {getSystemPrompt}  from "../prompts";
import { ChatMessage } from "../types/ai.types";
import { generateResponse, parseTemplateType } from "../services/aiService";
import { basePrompt as reactBasePrompt } from "../defaults/react";
import { basePrompt as nodeBasePrompt } from "../defaults/node";

// =======================================================
// CHAT API
// =======================================================
const generateProject  = async (req: Request, res: Response) => {
  try {
    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        message: "'messages' must be a non-empty array.",
      });
    }

    const hasInvalidMessage = messages.some(
      (msg: any) =>
        !msg ||
        typeof msg.content !== "string" ||
        !msg.content.trim() ||
        (msg.role !== "user" && msg.role !== "assistant" && msg.role !== "system"),
    );

    if (hasInvalidMessage) {
      return res.status(400).json({
        message: "Each message must include a valid 'role' and non-empty 'content' string.",
      });
    }

    const prompt = messages
      .map((msg: { role: string; content: string }) => `${msg.role}: ${msg.content}`)
      .join("\n");

    const response = await generateResponse(
      messages as ChatMessage[],
      getSystemPrompt(),
      65536,
    );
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
};
export default generateProject ;
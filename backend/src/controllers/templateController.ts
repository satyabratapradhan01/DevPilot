import {Request, Response} from "express";
import {getSystemPrompt}  from "../prompts";
import { BASE_PROMPT } from "../prompts";
import { generateResponse, parseTemplateType } from "../services/aiService";
import { basePrompt as reactBasePrompt } from "../defaults/react";
import { basePrompt as nodeBasePrompt } from "../defaults/node";

// =======================================================
// TEMPLATE API
// =======================================================
const detectTemplate  = async (req: Request, res: Response) => {
  try {
      const prompt = req.body?.prompt;
      if (typeof prompt !== "string" || !prompt.trim()) {
        return res.status(400).json({
          message: "A non-empty 'prompt' string is required.",
        });
      }
  
      const cleanPrompt = prompt.trim();
      console.log(`prompt:- ${cleanPrompt}`);
  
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
  
      const rawAnswer = await generateResponse(
        [{ role: "user", content: cleanPrompt }],
        templatePrompt,
        20,
      );
      const answer = parseTemplateType(rawAnswer);
  
      console.log(`answer:- ${rawAnswer.trim()} -> ${answer}`);
  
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
};
export default detectTemplate ;
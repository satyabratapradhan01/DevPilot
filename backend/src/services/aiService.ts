import { gemini, groq } from "../config/aiClients";
import { BASE_PROMPT, CONTINUE_PROMPT, getSystemPrompt } from "../prompts";
import { ChatMessage } from "../types/ai.types";


export async function askGemini(
  messages: ChatMessage[],
  systemPrompt: string,
  maxTokens = 65536,
): Promise<string> {
  const extraSystem = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n");

  const fullSystemInstruction = extraSystem
    ? `${systemPrompt}\n${extraSystem}`
    : systemPrompt;

  const contents: Array<{
    role: "user" | "model";
    parts: Array<{ text: string }>;
  }> = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  if (contents.length === 0) {
    contents.push({ role: "user", parts: [{ text: "" }] });
  }

  let fullText = "";
  const maxContinuations = maxTokens > 100 ? 3 : 0;

  for (let attempt = 0; attempt <= maxContinuations; attempt++) {
    const response = await gemini.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction: fullSystemInstruction,
        maxOutputTokens: maxTokens,
        thinkingConfig: {
          thinkingBudget: maxTokens > 100 ? 1024 : 0,
        },
      },
    });

    const chunk = response.text ?? "";
    fullText += chunk;

    const finishReason = response.candidates?.[0]?.finishReason;
    const isUnclosedArtifact =
      maxTokens > 100 &&
      fullText.includes("<boltArtifact") &&
      !fullText.includes("</boltArtifact>");

    if ((finishReason !== "MAX_TOKENS" && !isUnclosedArtifact) || !chunk) {
      break;
    }

    console.log(
      `Gemini response incomplete (finishReason=${finishReason}, attempt=${attempt + 1}); requesting continuation...`,
    );
    contents.push(
      { role: "model", parts: [{ text: chunk }] },
      { role: "user", parts: [{ text: CONTINUE_PROMPT }] },
    );
  }

  if (
    maxTokens > 100 &&
    fullText.includes("<boltArtifact") &&
    !fullText.includes("</boltArtifact>")
  ) {
    const lastOpenAction = fullText.lastIndexOf("<boltAction");
    const lastCloseAction = fullText.lastIndexOf("</boltAction>");
    if (lastOpenAction > lastCloseAction) {
      fullText += "\n</boltAction>";
    }
    fullText += "\n</boltArtifact>";
  }

  return fullText;
}

export async function askGroq(
  messages: ChatMessage[],
  systemPrompt: string,
  maxTokens = 8000,
): Promise<string> {
  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [
      { role: "system", content: systemPrompt },
      ...messages,
    ],
    max_completion_tokens: Math.min(maxTokens, 8192),
  });

  return response.choices[0].message.content || "";
}

export async function generateResponse(
  messages: ChatMessage[],
  systemPrompt: string,
  maxTokens = 3000,
): Promise<string> {
  try {
    console.log("Using Gemini...");
    return await askGemini(messages, systemPrompt, maxTokens);
  } catch (err) {
    console.error("Gemini Error:", err);
    console.log("Gemini failed. Switching to Groq...");
    return await askGroq(messages, systemPrompt, maxTokens);
  }
}

export function parseTemplateType(raw: string): "react" | "node" | null {
  const cleaned = raw.trim().toLowerCase();
  const hasReact = /\breact\b/.test(cleaned);
  const hasNode = /\bnode\b/.test(cleaned);

  if (hasReact && !hasNode) return "react";
  if (hasNode && !hasReact) return "node";

  const lettersOnly = cleaned.replace(/[^a-z]/g, "");
  if (lettersOnly === "react" || lettersOnly === "node") {
    return lettersOnly;
  }

  return null;
}

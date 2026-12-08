import { gemini, groq } from "../config/aiClients";
import { CONTINUE_PROMPT } from "../prompts";
import { ChatMessage } from "../types/ai.types";

export type StreamEvent =
  | { type: "status"; message: string }
  | { type: "thinking"; text: string }
  | { type: "text"; text: string }
  | { type: "provider"; name: string; model: string }
  | { type: "usage"; outputTokens?: number; thoughtTokens?: number }
  | { type: "done"; finishReason?: string }
  | { type: "error"; message: string };

type Emit = (e: StreamEvent) => void;

const GEMINI_MODEL = "gemini-2.5-flash";
const GROQ_MODEL = "openai/gpt-oss-120b";
const MAX_CONTINUATIONS = 3;

function splitMessages(messages: ChatMessage[], systemPrompt: string) {
  const extraSystem = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n");
  const systemInstruction = extraSystem ? `${systemPrompt}\n${extraSystem}` : systemPrompt;
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? ("model" as const) : ("user" as const),
      parts: [{ text: m.content }],
    }));
  return { systemInstruction, contents };
}

const artifactOpen = (s: string) => s.includes("<boltArtifact") && !s.includes("</boltArtifact>");

/**
 * Streams a Gemini response, forwarding thought summaries and text as they arrive.
 * Continues automatically when the output hits the token limit mid-artifact.
 * Returns true if anything was emitted (so a fallback must not start over).
 */
async function streamGemini(
  messages: ChatMessage[],
  systemPrompt: string,
  emit: Emit,
  signal: AbortSignal,
): Promise<{ emitted: boolean; text: string }> {
  const { systemInstruction, contents } = splitMessages(messages, systemPrompt);
  let full = "";
  let emitted = false;
  let outputTokens = 0;
  let thoughtTokens = 0;

  emit({ type: "provider", name: "Gemini", model: GEMINI_MODEL });

  for (let attempt = 0; attempt <= MAX_CONTINUATIONS; attempt++) {
    const stream = await gemini.models.generateContentStream({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction,
        maxOutputTokens: 65536,
        thinkingConfig: { thinkingBudget: 2048, includeThoughts: true },
        abortSignal: signal,
      },
    });

    let chunkText = "";
    let finishReason: string | undefined;
    let usage: { candidatesTokenCount?: number; thoughtsTokenCount?: number } | undefined;

    for await (const chunk of stream) {
      if (signal.aborted) return { emitted, text: full };
      const cand = chunk.candidates?.[0];
      for (const part of cand?.content?.parts ?? []) {
        if (!part.text) continue;
        if (part.thought) {
          emit({ type: "thinking", text: part.text });
        } else {
          chunkText += part.text;
          full += part.text;
          emit({ type: "text", text: part.text });
        }
        emitted = true;
      }
      if (cand?.finishReason) finishReason = String(cand.finishReason);
      if (chunk.usageMetadata) usage = chunk.usageMetadata;
    }
    if (usage) {
      outputTokens += usage.candidatesTokenCount ?? 0;
      thoughtTokens += usage.thoughtsTokenCount ?? 0;
      emit({ type: "usage", outputTokens, thoughtTokens });
    }

    if ((finishReason !== "MAX_TOKENS" && !artifactOpen(full)) || !chunkText) {
      emit({ type: "done", finishReason });
      return { emitted, text: full };
    }

    emit({ type: "status", message: "Output limit reached, continuing where it left off…" });
    contents.push(
      { role: "model", parts: [{ text: chunkText }] },
      { role: "user", parts: [{ text: CONTINUE_PROMPT }] },
    );
  }

  emit({ type: "done", finishReason: "MAX_CONTINUATIONS" });
  return { emitted, text: full };
}

async function streamGroq(messages: ChatMessage[], systemPrompt: string, emit: Emit, signal: AbortSignal) {
  emit({ type: "provider", name: "Groq", model: GROQ_MODEL });
  const stream = await groq.chat.completions.create(
    {
      model: GROQ_MODEL,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      max_completion_tokens: 8192,
      stream: true,
    },
    { signal },
  );
  for await (const chunk of stream) {
    if (signal.aborted) return;
    const delta: any = chunk.choices?.[0]?.delta ?? {};
    if (delta.reasoning) emit({ type: "thinking", text: delta.reasoning });
    if (delta.content) emit({ type: "text", text: delta.content });
  }
  emit({ type: "done" });
}

/** Gemini first; if it fails before producing output, stream from Groq instead. */
export async function streamResponse(
  messages: ChatMessage[],
  systemPrompt: string,
  emit: Emit,
  signal: AbortSignal,
): Promise<void> {
  let emitted = false;
  try {
    ({ emitted } = await streamGemini(messages, systemPrompt, emit, signal));
    return;
  } catch (err: any) {
    if (signal.aborted) return;
    console.error("Gemini stream error:", err?.message ?? err);
    if (emitted) {
      emit({ type: "error", message: "The model stopped unexpectedly. Ask it to continue." });
      return;
    }
  }

  try {
    emit({ type: "status", message: "Gemini is unavailable, switching to Groq…" });
    await streamGroq(messages, systemPrompt, emit, signal);
  } catch (err: any) {
    if (signal.aborted) return;
    console.error("Groq stream error:", err?.message ?? err);
    emit({ type: "error", message: "Both AI providers failed. Check the API keys in backend/.env." });
  }
}

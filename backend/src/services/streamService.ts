import { gemini, groq } from "../config/aiClients";
import { getObject } from "../config/r2";
import { CONTINUE_PROMPT } from "../prompts";
import { Attachment, ChatMessage, ModelId } from "../types/ai.types";

export type Phase = "plan" | "build" | "test" | "fix";

export type StreamEvent =
  | { type: "status"; message: string }
  | { type: "thinking"; text: string }
  | { type: "text"; text: string }
  | { type: "plan"; text: string }
  | { type: "phase"; phase: Phase; state: "start" | "done" | "skip"; detail?: string }
  | { type: "check"; round: number; ok: boolean; issues: string[] }
  | { type: "provider"; name: string; model: string }
  | { type: "usage"; outputTokens?: number; thoughtTokens?: number }
  | { type: "done"; finishReason?: string }
  | { type: "error"; message: string };

export type Emit = (e: StreamEvent) => void;

const GROQ_MODEL = "openai/gpt-oss-120b";
const MAX_CONTINUATIONS = 3;

export interface GenerateOptions {
  model: ModelId;
  /** Receives answer text as it streams. */
  onText: (text: string) => void;
  thinkingBudget?: number;
  showThinking?: boolean;
}

/* ----------------------------- attachments ----------------------------- */

const r2Cache = new Map<string, string>();

async function attachmentData(a: Attachment): Promise<string | null> {
  if (a.data) return a.data;
  if (!a.key) return null;
  if (r2Cache.has(a.key)) return r2Cache.get(a.key)!;
  try {
    const { body } = await getObject(a.key);
    const b64 = body.toString("base64");
    if (r2Cache.size > 50) r2Cache.delete(r2Cache.keys().next().value!);
    r2Cache.set(a.key, b64);
    return b64;
  } catch (err: any) {
    console.error(`Could not read attachment ${a.key}:`, err?.message ?? err);
    return null;
  }
}

type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

async function toGemini(messages: ChatMessage[], systemPrompt: string) {
  const extraSystem = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
  const systemInstruction = extraSystem ? `${systemPrompt}\n${extraSystem}` : systemPrompt;
  const contents: { role: "user" | "model"; parts: GeminiPart[] }[] = [];
  for (const m of messages) {
    if (m.role === "system") continue;
    const parts: GeminiPart[] = [];
    for (const a of m.attachments ?? []) {
      const data = await attachmentData(a);
      if (data) {
        parts.push({ text: `Attached file: ${a.name}` });
        parts.push({ inlineData: { mimeType: a.mimeType, data } });
      } else {
        parts.push({ text: `(The attached file ${a.name} could not be loaded.)` });
      }
    }
    parts.push({ text: m.content });
    contents.push({ role: m.role === "assistant" ? "model" : "user", parts });
  }
  return { systemInstruction, contents };
}

function toGroq(messages: ChatMessage[], systemPrompt: string) {
  return [
    { role: "system" as const, content: systemPrompt },
    ...messages.map((m) => {
      const note = (m.attachments ?? []).map((a) => `[Attached ${a.name}: this model cannot view files.]`).join("\n");
      return { role: m.role, content: note ? `${note}\n${m.content}` : m.content };
    }),
  ];
}

const hasAttachments = (messages: ChatMessage[]) => messages.some((m) => m.attachments?.length);

/* ------------------------------- providers ------------------------------- */

const artifactOpen = (s: string) =>
  (s.match(/<boltArtifact/g) || []).length > (s.match(/<\/boltArtifact>/g) || []).length;

async function streamGemini(
  model: string,
  messages: ChatMessage[],
  systemPrompt: string,
  emit: Emit,
  signal: AbortSignal,
  opts: GenerateOptions,
  state: { emitted: boolean },
): Promise<string> {
  const { systemInstruction, contents } = await toGemini(messages, systemPrompt);
  let full = "";
  let outputTokens = 0;
  let thoughtTokens = 0;
  // 2.5 Pro cannot turn thinking off; Flash can.
  const budget = model.includes("pro") ? Math.max(opts.thinkingBudget ?? 2048, 128) : (opts.thinkingBudget ?? 2048);

  emit({ type: "provider", name: model.includes("pro") ? "Gemini Pro" : "Gemini", model });

  for (let attempt = 0; attempt <= MAX_CONTINUATIONS; attempt++) {
    const stream = await gemini.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction,
        maxOutputTokens: 65536,
        thinkingConfig: { thinkingBudget: budget, includeThoughts: opts.showThinking !== false && budget > 0 },
        abortSignal: signal,
      },
    });

    let chunkText = "";
    let finishReason: string | undefined;
    let usage: { candidatesTokenCount?: number; thoughtsTokenCount?: number } | undefined;

    let dropped = false;
    try {
      for await (const chunk of stream) {
        if (signal.aborted) return full;
        const cand = chunk.candidates?.[0];
        for (const part of cand?.content?.parts ?? []) {
          if (!part.text) continue;
          if (part.thought) {
            if (opts.showThinking !== false) emit({ type: "thinking", text: part.text });
          } else {
            chunkText += part.text;
            full += part.text;
            opts.onText(part.text);
          }
          state.emitted = true;
        }
        if (cand?.finishReason) finishReason = String(cand.finishReason);
        if (chunk.usageMetadata) usage = chunk.usageMetadata;
      }
    } catch (err: any) {
      // The SDK throws "Incomplete JSON segment" when the stream is cut mid-chunk.
      // If we already have answer text, resume from it instead of failing the turn.
      if (signal.aborted || !chunkText) throw err;
      // A drop after the finish signal lost nothing; only resume a cut-off answer.
      if (!finishReason || artifactOpen(full)) {
        console.warn("Gemini stream dropped, resuming:", err?.message ?? err);
        dropped = true;
      }
    }
    if (usage) {
      outputTokens += usage.candidatesTokenCount ?? 0;
      thoughtTokens += usage.thoughtsTokenCount ?? 0;
      emit({ type: "usage", outputTokens, thoughtTokens });
    }

    if (!dropped && ((finishReason !== "MAX_TOKENS" && !artifactOpen(full)) || !chunkText)) return full;

    emit({ type: "status", message: dropped ? "Connection dropped, resuming where it left off…" : "Output limit reached, continuing where it left off…" });
    contents.push(
      { role: "model", parts: [{ text: chunkText }] },
      { role: "user", parts: [{ text: CONTINUE_PROMPT }] },
    );
  }
  return full;
}

async function streamGroq(
  messages: ChatMessage[],
  systemPrompt: string,
  emit: Emit,
  signal: AbortSignal,
  opts: GenerateOptions,
  state: { emitted: boolean },
): Promise<string> {
  emit({ type: "provider", name: "Groq", model: GROQ_MODEL });
  let full = "";
  const stream = await groq.chat.completions.create(
    { model: GROQ_MODEL, messages: toGroq(messages, systemPrompt) as any, max_completion_tokens: 32768, stream: true },
    { signal },
  );
  for await (const chunk of stream) {
    if (signal.aborted) return full;
    const delta: any = chunk.choices?.[0]?.delta ?? {};
    if (delta.reasoning && opts.showThinking !== false) emit({ type: "thinking", text: delta.reasoning });
    if (delta.content) {
      full += delta.content;
      opts.onText(delta.content);
      state.emitted = true;
    }
  }
  return full;
}

/**
 * One model call with fallback. Gemini models fall back to Groq (and Groq to
 * Gemini Flash) only if nothing was streamed yet, so output never restarts.
 * Returns the full answer text.
 */
export async function generate(
  messages: ChatMessage[],
  systemPrompt: string,
  emit: Emit,
  signal: AbortSignal,
  opts: GenerateOptions,
): Promise<string> {
  // Groq can't see images, so "auto" and the Groq pick go to Gemini when files are attached.
  const wantsGroq = opts.model === "gpt-oss-120b" && !hasAttachments(messages);
  const geminiModel = opts.model === "gemini-2.5-pro" ? "gemini-2.5-pro" : "gemini-2.5-flash";
  if (opts.model === "gpt-oss-120b" && !wantsGroq) {
    emit({ type: "status", message: "GPT-OSS can't read attachments, using Gemini for this step." });
  }

  const chain: Array<(s: { emitted: boolean }) => Promise<string>> = wantsGroq
    ? [(s) => streamGroq(messages, systemPrompt, emit, signal, opts, s), (s) => streamGemini("gemini-2.5-flash", messages, systemPrompt, emit, signal, opts, s)]
    : [
        (s) => streamGemini(geminiModel, messages, systemPrompt, emit, signal, opts, s),
        ...(geminiModel === "gemini-2.5-pro" ? [(s: { emitted: boolean }) => streamGemini("gemini-2.5-flash", messages, systemPrompt, emit, signal, opts, s)] : []),
        (s: { emitted: boolean }) => streamGroq(messages, systemPrompt, emit, signal, opts, s),
      ];

  let lastErr: any;
  for (let i = 0; i < chain.length; i++) {
    const state = { emitted: false };
    try {
      return await chain[i](state);
    } catch (err: any) {
      if (signal.aborted) return "";
      lastErr = err;
      console.error(`model call ${i + 1}/${chain.length} failed:`, err?.message ?? err);
      if (state.emitted) throw new Error("The model stopped unexpectedly. Ask it to continue.");
      if (i < chain.length - 1) emit({ type: "status", message: "That model is unavailable, switching to a backup…" });
    }
  }
  throw new Error(lastErr?.message?.includes("API key") ? "The AI providers rejected the API keys in backend/.env." : "All AI providers failed. Try again in a moment.");
}

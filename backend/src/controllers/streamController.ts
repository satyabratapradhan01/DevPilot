import { Request, Response } from "express";
import { getSystemPrompt } from "../prompts";
import { ChatMessage } from "../types/ai.types";
import { streamResponse, StreamEvent } from "../services/streamService";

// Lets the model narrate briefly, like a coding agent, around the artifact.
const RESPONSE_SHAPE = `
RESPONSE SHAPE (overrides earlier verbosity rules):
1. Start with ONE short sentence (max 25 words) saying what you are about to build or change.
2. Then output the single <boltArtifact> with all actions.
3. End with ONE or TWO short sentences summarising what was built and suggesting a sensible next step.
Never put code outside the artifact.`;

function validMessages(messages: unknown): messages is ChatMessage[] {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every(
      (m: any) =>
        m &&
        typeof m.content === "string" &&
        m.content.trim() &&
        (m.role === "user" || m.role === "assistant" || m.role === "system"),
    )
  );
}

/**
 * POST /chat/stream — Server-Sent Events.
 * Each event is `data: <json StreamEvent>\n\n`.
 */
export default async function streamProject(req: Request, res: Response) {
  const messages = req.body?.messages;
  if (!validMessages(messages)) {
    return res.status(400).json({
      message: "'messages' must be a non-empty array of { role, content } objects.",
    });
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders?.();

  const controller = new AbortController();
  res.on("close", () => controller.abort());

  const emit = (e: StreamEvent) => {
    if (!res.writableEnded) res.write(`data: ${JSON.stringify(e)}\n\n`);
  };
  // Keeps proxies from closing the connection during long thinking phases.
  const heartbeat = setInterval(() => !res.writableEnded && res.write(": ping\n\n"), 15000);

  const started = Date.now();
  try {
    await streamResponse(messages, getSystemPrompt() + RESPONSE_SHAPE, emit, controller.signal);
  } catch (err: any) {
    console.error("stream error:", err);
    emit({ type: "error", message: err?.message || "Generation failed." });
  } finally {
    clearInterval(heartbeat);
    console.log(`stream finished in ${((Date.now() - started) / 1000).toFixed(1)}s${controller.signal.aborted ? " (client closed)" : ""}`);
    if (!res.writableEnded) res.end();
  }
}

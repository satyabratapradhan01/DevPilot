import { Request, Response } from "express";
import { Attachment, ChatMessage, HarnessMode, ModelId } from "../types/ai.types";
import { StreamEvent } from "../services/streamService";
import { runHarness } from "../services/harness";

const MODES: HarnessMode[] = ["auto", "plan", "manual"];
const MODELS: ModelId[] = ["auto", "gemini-2.5-flash", "gemini-2.5-pro", "gpt-oss-120b"];
const ATTACHMENT_TYPES = /^(image\/(png|jpeg|webp|gif)|application\/pdf)$/;

function validAttachment(a: any): a is Attachment {
  return (
    a &&
    typeof a.name === "string" &&
    typeof a.mimeType === "string" &&
    ATTACHMENT_TYPES.test(a.mimeType) &&
    (typeof a.key === "string" || typeof a.data === "string")
  );
}

function validMessages(messages: unknown): messages is ChatMessage[] {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every(
      (m: any) =>
        m &&
        typeof m.content === "string" &&
        (m.content.trim() || m.attachments?.length) &&
        (m.role === "user" || m.role === "assistant" || m.role === "system") &&
        (m.attachments === undefined || (Array.isArray(m.attachments) && m.attachments.every(validAttachment))),
    )
  );
}

const SNAPSHOT_SKIP = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$|\.(png|jpe?g|gif|webp|ico|woff2?|ttf|mp4|zip)$/i;
const SNAPSHOT_MAX = 900_000;

/** Text files only, lockfiles skipped, capped so a huge project can't blow the context. */
function cleanSnapshot(input: unknown): Record<string, string> | undefined {
  if (!input || typeof input !== "object" || Array.isArray(input)) return undefined;
  const out: Record<string, string> = {};
  let size = 0;
  for (const [path, content] of Object.entries(input as Record<string, unknown>)) {
    if (typeof content !== "string" || SNAPSHOT_SKIP.test(path)) continue;
    size += content.length;
    if (size > SNAPSHOT_MAX) break;
    out[path] = content;
  }
  return Object.keys(out).length ? out : undefined;
}

/**
 * POST /chat/stream: Server-Sent Events, one `data: <json StreamEvent>` per event.
 * Body: { messages, mode?, model?, plan?, files?, packageJson?, snapshot? }
 */
export default async function streamProject(req: Request, res: Response) {
  const { messages, plan, files, packageJson, snapshot } = req.body ?? {};
  const mode: HarnessMode = MODES.includes(req.body?.mode) ? req.body.mode : "auto";
  const model: ModelId = MODELS.includes(req.body?.model) ? req.body.model : "auto";

  if (!validMessages(messages)) {
    return res.status(400).json({
      message: "'messages' must be a non-empty array of { role, content, attachments? } objects.",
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
    await runHarness(
      {
        messages,
        mode,
        model,
        plan: typeof plan === "string" ? plan : undefined,
        files: Array.isArray(files) ? files.filter((f: unknown) => typeof f === "string") : [],
        packageJson: typeof packageJson === "string" ? packageJson : undefined,
        snapshot: cleanSnapshot(snapshot),
      },
      emit,
      controller.signal,
    );
    emit({ type: "done" });
  } catch (err: any) {
    console.error("stream error:", err);
    emit({ type: "error", message: err?.message || "Generation failed." });
  } finally {
    clearInterval(heartbeat);
    console.log(`stream (${mode}, ${model}) finished in ${((Date.now() - started) / 1000).toFixed(1)}s${controller.signal.aborted ? " (client closed)" : ""}`);
    if (!res.writableEnded) res.end();
  }
}

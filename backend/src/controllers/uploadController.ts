import { randomUUID } from "crypto";
import { Response } from "express";
import { AuthRequest } from "../models/auth.types";
import { putObject, r2Enabled, signedUrl } from "../config/r2";

/** What the model can read directly. Text files are inlined by the browser instead. */
export const UPLOAD_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
]);
const MAX_BYTES = 12 * 1024 * 1024;

/**
 * POST /api/uploads  { name, mimeType, data: base64 }
 * Stores the file in R2 under the user's folder and returns its key.
 */
export async function uploadFile(req: AuthRequest, res: Response) {
  if (!r2Enabled) return res.status(503).json({ message: "File storage is not configured." });

  const { name, mimeType, data } = req.body ?? {};
  if (typeof data !== "string" || typeof mimeType !== "string" || !UPLOAD_TYPES.has(mimeType)) {
    return res.status(400).json({ message: "Send an image (PNG, JPEG, WebP, GIF) or a PDF as base64." });
  }
  const body = Buffer.from(data, "base64");
  if (!body.length || body.length > MAX_BYTES) {
    return res.status(413).json({ message: "Files can be up to 12 MB." });
  }

  const safeName = String(name || "file").replace(/[^\w.-]+/g, "-").slice(-80);
  const key = `uploads/${req.userId}/${Date.now()}-${randomUUID().slice(0, 8)}-${safeName}`;
  try {
    await putObject(key, body, mimeType);
    return res.json({ key, url: await signedUrl(key, 60 * 60 * 24) });
  } catch (err: any) {
    console.error("R2 upload failed:", err?.message ?? err);
    return res.status(502).json({ message: "Could not store the file. Try again." });
  }
}

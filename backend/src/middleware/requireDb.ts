import { NextFunction, Request, Response } from "express";
import { ensureDB } from "../config/db";

/** Awaits DB connection on cold starts and returns a clear 503 if MongoDB is unreachable. */
export async function requireDb(_req: Request, res: Response, next: NextFunction) {
  if (await ensureDB()) return next();
  return res.status(503).json({
    message: "The database is not connected right now, so sign-in is unavailable. Please try again in a moment.",
  });
}

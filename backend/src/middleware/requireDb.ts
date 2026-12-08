import { NextFunction, Request, Response } from "express";
import { isDbReady } from "../config/db";

/** Returns a clear 503 instead of hanging when MongoDB is down. */
export function requireDb(_req: Request, res: Response, next: NextFunction) {
  if (isDbReady()) return next();
  return res.status(503).json({
    message: "The database is not connected right now, so sign-in is unavailable. Please try again in a moment.",
  });
}

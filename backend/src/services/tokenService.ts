import jwt from "jsonwebtoken";
import { JwtUserPayload, RegistrationJwtPayload } from "../models/auth.types";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set in backend/.env");
  return secret;
}

export function signAuthToken(userId: string): string {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: "7d" });
}

export function verifyAuthToken(token: string): JwtUserPayload {
  return jwt.verify(token, getJwtSecret()) as JwtUserPayload;
}

export function signRegistrationToken(email: string): string {
  const payload: RegistrationJwtPayload = {
    email,
    purpose: "complete-register",
  };
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "15m" });
}

export function verifyRegistrationToken(token: string): RegistrationJwtPayload {
  const payload = jwt.verify(token, getJwtSecret()) as RegistrationJwtPayload;
  if (payload.purpose !== "complete-register" || !payload.email) {
    throw new Error("Invalid registration token");
  }
  return payload;
}
import { Request } from "express";

export interface JwtUserPayload {
  id: string;
}

export interface RegistrationJwtPayload {
  email: string;
  purpose: "complete-register";
}

export interface AuthRequest extends Request {
  userId?: string;
}

export type OAuthProvider = "google" | "github";

export interface OAuthProfile {
  provider: OAuthProvider;
  providerId: string;
  email: string;
  name: string;
  avatar?: string;
}

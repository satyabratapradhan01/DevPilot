import crypto from "crypto";
import { Request, Response } from "express";
import User from "../models/User";
import { OAuthProfile } from "../models/auth.types";
import { signAuthToken } from "../services/tokenService";

const STATE_COOKIE = "oauth_state";

function getFrontendUrl() {
  return (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
}

function getBackendUrl() {
  return (process.env.BACKEND_URL || "http://localhost:3000").replace(/\/+$/, "");
}

function setStateCookie(res: Response): string {
  const state = crypto.randomBytes(24).toString("hex");
  res.cookie(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 10 * 60 * 1000,
  });
  return state;
}

function verifyState(req: Request, res: Response): boolean {
  const state = req.query.state;
  const cookieState = req.cookies?.[STATE_COOKIE];
  res.clearCookie(STATE_COOKIE);
  return typeof state === "string" && typeof cookieState === "string" && state === cookieState;
}

async function upsertOAuthUserAndRedirect(res: Response, profile: OAuthProfile) {
  const idField = profile.provider === "google" ? "googleId" : "githubId";

  let user = await User.findOne({ [idField]: profile.providerId });
  if (!user) {
    user = await User.findOne({ email: profile.email.toLowerCase() });
  }

  if (!user) {
    user = await User.create({
      name: profile.name,
      email: profile.email.toLowerCase(),
      [idField]: profile.providerId,
      avatar: profile.avatar,
      authProviders: [profile.provider],
    });
  } else {
    (user as any)[idField] = profile.providerId;
    if (!user.avatar && profile.avatar) user.avatar = profile.avatar;
    if (!user.authProviders.includes(profile.provider)) {
      user.authProviders.push(profile.provider);
    }
    await user.save();
  }

  const token = signAuthToken(user._id.toString());
  return res.redirect(`${getFrontendUrl()}/oauth/callback#token=${encodeURIComponent(token)}`);
}

function redirectWithError(res: Response, msg: string) {
  return res.redirect(`${getFrontendUrl()}/oauth/callback?error=${encodeURIComponent(msg)}`);
}

export const googleAuth = (_req: Request, res: Response) => {
  const state = setStateCookie(res);
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${getBackendUrl()}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
};

export const googleCallback = async (req: Request, res: Response) => {
  try {
    if (!verifyState(req, res)) return redirectWithError(res, "Invalid OAuth state.");
    const code = req.query.code as string | undefined;
    if (!code) return redirectWithError(res, "Google authorization canceled.");

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${getBackendUrl()}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) return redirectWithError(res, "Failed to get Google token.");

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const gUser = (await userRes.json()) as {
      id?: string;
      email?: string;
      verified_email?: boolean;
      name?: string;
      picture?: string;
    };

    if (!gUser.id || !gUser.email || !gUser.verified_email) {
      return redirectWithError(res, "Google email is not verified.");
    }

    return await upsertOAuthUserAndRedirect(res, {
      provider: "google",
      providerId: gUser.id,
      email: gUser.email,
      name: gUser.name || gUser.email.split("@")[0],
      avatar: gUser.picture,
    });
  } catch (err) {
    console.error("Google OAuth error:", err);
    return redirectWithError(res, "Google authentication failed.");
  }
};

export const githubAuth = (_req: Request, res: Response) => {
  const state = setStateCookie(res);
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: `${getBackendUrl()}/api/auth/github/callback`,
    scope: "read:user user:email",
    state,
  });
  return res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
};

export const githubCallback = async (req: Request, res: Response) => {
  try {
    if (!verifyState(req, res)) return redirectWithError(res, "Invalid OAuth state.");
    const code = req.query.code as string | undefined;
    if (!code) return redirectWithError(res, "GitHub authorization canceled.");

    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID!,
        client_secret: process.env.GITHUB_CLIENT_SECRET!,
        code,
        redirect_uri: `${getBackendUrl()}/api/auth/github/callback`,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) return redirectWithError(res, "Failed to get GitHub token.");

    const headers = {
      Authorization: `Bearer ${tokenData.access_token}`,
      "User-Agent": "DevPilot",
    };
    const [userRes, emailsRes] = await Promise.all([
      fetch("https://api.github.com/user", { headers }),
      fetch("https://api.github.com/user/emails", { headers }),
    ]);

    const ghUser = (await userRes.json()) as { id?: number; name?: string; login?: string; avatar_url?: string };
    const emails = (await emailsRes.json()) as Array<{ email: string; primary: boolean; verified: boolean }>;
    const primaryEmail = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified);

    if (!ghUser.id || !primaryEmail) {
      return redirectWithError(res, "No verified GitHub email found.");
    }

    return await upsertOAuthUserAndRedirect(res, {
      provider: "github",
      providerId: String(ghUser.id),
      email: primaryEmail.email,
      name: ghUser.name || ghUser.login || "GitHub User",
      avatar: ghUser.avatar_url,
    });
  } catch (err) {
    console.error("GitHub OAuth error:", err);
    return redirectWithError(res, "GitHub authentication failed.");
  }
};
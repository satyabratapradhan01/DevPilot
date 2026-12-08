import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Request, Response } from "express";
import { AuthRequest } from "../models/auth.types";
import User from "../models/User";
import { getObject, putObject, r2Enabled } from "../config/r2";

/* -------------------------------------------------------------------------- */
/*  Shared                                                                    */
/* -------------------------------------------------------------------------- */

const frontendUrl = () => (process.env.FRONTEND_URL || "http://localhost:5173").split(",")[0].trim().replace(/\/+$/, "");
const backendUrl = () => (process.env.BACKEND_URL || "http://localhost:3000").replace(/\/+$/, "");
const secret = () => process.env.JWT_SECRET || "";

// AES-256-GCM so a leaked database dump doesn't leak GitHub access.
const key = () => crypto.createHash("sha256").update(`gh:${secret()}`).digest();
function encrypt(text: string) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64")).join(".");
}
function decrypt(blob: string) {
  const [iv, tag, enc] = blob.split(".").map((p) => Buffer.from(p, "base64"));
  const d = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "app";

/* -------------------------------------------------------------------------- */
/*  GitHub                                                                    */
/* -------------------------------------------------------------------------- */

// A subdirectory of the OAuth app's registered callback, so no extra setup is needed on GitHub.
const CONNECT_CALLBACK = () => `${backendUrl()}/api/auth/github/callback/connect`;

/** POST /api/github/connect { returnTo } -> { url } to send the browser to. */
export function githubConnectUrl(req: AuthRequest, res: Response) {
  const returnTo = typeof req.body?.returnTo === "string" && req.body.returnTo.startsWith("/") ? req.body.returnTo : "/dashboard";
  const state = jwt.sign({ id: req.userId, purpose: "gh-connect", returnTo }, secret(), { expiresIn: "10m" });
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: CONNECT_CALLBACK(),
    scope: "repo",
    state,
  });
  return res.json({ url: `https://github.com/login/oauth/authorize?${params}` });
}

/** GET /api/auth/github/callback/connect: stores the repo token, then returns to the editor. */
export async function githubConnectCallback(req: Request, res: Response) {
  let returnTo = "/dashboard";
  try {
    const st = jwt.verify(String(req.query.state || ""), secret()) as { id: string; purpose: string; returnTo: string };
    if (st.purpose !== "gh-connect") throw new Error("bad state");
    returnTo = st.returnTo;
    const code = String(req.query.code || "");
    if (!code) throw new Error("GitHub access was not granted.");

    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: CONNECT_CALLBACK(),
      }),
    });
    const { access_token } = (await tokenRes.json()) as { access_token?: string };
    if (!access_token) throw new Error("GitHub did not return a token.");
    const me = (await (await fetch("https://api.github.com/user", { headers: gh(access_token) })).json()) as { login?: string };
    await User.findByIdAndUpdate(st.id, { githubToken: encrypt(access_token), githubLogin: me.login });
    const sep = returnTo.includes("?") ? "&" : "?";
    return res.redirect(`${frontendUrl()}${returnTo}${sep}github=connected`);
  } catch (err: any) {
    console.error("GitHub connect failed:", err?.message ?? err);
    const sep = returnTo.includes("?") ? "&" : "?";
    return res.redirect(`${frontendUrl()}${returnTo}${sep}github=error`);
  }
}

const gh = (token: string) => ({
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "User-Agent": "DevPilot",
  "X-GitHub-Api-Version": "2022-11-28",
});

async function ghJson(token: string, path: string, init: RequestInit = {}) {
  const r = await fetch(`https://api.github.com${path}`, { ...init, headers: { ...gh(token), "Content-Type": "application/json" } });
  const body: any = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, body };
}

/** GET /api/github/status */
export async function githubStatus(req: AuthRequest, res: Response) {
  const user = await User.findById(req.userId).select("+githubToken githubLogin");
  return res.json({ connected: Boolean(user?.githubToken), login: user?.githubLogin ?? null });
}

/** POST /api/github/disconnect */
export async function githubDisconnect(req: AuthRequest, res: Response) {
  await User.findByIdAndUpdate(req.userId, { $unset: { githubToken: 1, githubLogin: 1 } });
  return res.json({ ok: true });
}

/**
 * POST /api/github/push { repo, private?, message?, files: { path: text } }
 * Creates the repo when needed, then commits every file as one commit on the default branch.
 */
export async function githubPush(req: AuthRequest, res: Response) {
  const { repo, files, message } = req.body ?? {};
  const isPrivate = req.body?.private !== false;
  if (typeof repo !== "string" || !/^[\w.-]{1,100}$/.test(repo)) return res.status(400).json({ message: "Use a repository name with letters, numbers, dashes or dots." });
  if (!files || typeof files !== "object" || !Object.keys(files).length) return res.status(400).json({ message: "There are no files to push yet." });

  const user = await User.findById(req.userId).select("+githubToken githubLogin");
  if (!user?.githubToken) return res.status(401).json({ message: "Connect GitHub first.", needsConnect: true });
  let token: string;
  try {
    token = decrypt(user.githubToken);
  } catch {
    return res.status(401).json({ message: "Reconnect GitHub.", needsConnect: true });
  }

  try {
    const me = await ghJson(token, "/user");
    if (me.status === 401) return res.status(401).json({ message: "GitHub access expired. Reconnect GitHub.", needsConnect: true });
    const owner = me.body.login as string;

    let info = await ghJson(token, `/repos/${owner}/${repo}`);
    let created = false;
    if (info.status === 404) {
      info = await ghJson(token, "/user/repos", {
        method: "POST",
        body: JSON.stringify({ name: repo, private: isPrivate, auto_init: true, description: "Built with DevPilot" }),
      });
      if (!info.ok) return res.status(400).json({ message: info.body?.message || "Could not create the repository." });
      created = true;
    }
    const branch = info.body.default_branch || "main";

    // auto_init needs a moment before the branch exists.
    let ref = await ghJson(token, `/repos/${owner}/${repo}/git/ref/heads/${branch}`);
    for (let i = 0; i < 5 && !ref.ok; i++) {
      await new Promise((r) => setTimeout(r, 800));
      ref = await ghJson(token, `/repos/${owner}/${repo}/git/ref/heads/${branch}`);
    }
    const parent = ref.ok ? ref.body.object.sha : null;

    const tree = Object.entries(files as Record<string, string>)
      .filter(([p, c]) => typeof c === "string" && !p.includes(".."))
      .map(([path, content]) => ({ path: path.replace(/^\/+/, ""), mode: "100644", type: "blob", content }));
    if (!Object.keys(files).some((p) => /^readme\.md$/i.test(p))) {
      tree.push({ path: "README.md", mode: "100644", type: "blob", content: `# ${repo}\n\nBuilt with DevPilot.\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n` });
    }

    const newTree = await ghJson(token, `/repos/${owner}/${repo}/git/trees`, { method: "POST", body: JSON.stringify({ tree }) });
    if (!newTree.ok) return res.status(400).json({ message: newTree.body?.message || "Could not upload the files." });
    const commit = await ghJson(token, `/repos/${owner}/${repo}/git/commits`, {
      method: "POST",
      body: JSON.stringify({ message: (typeof message === "string" && message.trim()) || "Update from DevPilot", tree: newTree.body.sha, parents: parent ? [parent] : [] }),
    });
    if (!commit.ok) return res.status(400).json({ message: commit.body?.message || "Could not create the commit." });
    const update = ref.ok
      ? await ghJson(token, `/repos/${owner}/${repo}/git/refs/heads/${branch}`, { method: "PATCH", body: JSON.stringify({ sha: commit.body.sha, force: true }) })
      : await ghJson(token, `/repos/${owner}/${repo}/git/refs`, { method: "POST", body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.body.sha }) });
    if (!update.ok) return res.status(400).json({ message: update.body?.message || "Could not update the branch." });

    return res.json({ ok: true, created, url: `https://github.com/${owner}/${repo}`, commitUrl: `https://github.com/${owner}/${repo}/commit/${commit.body.sha}` });
  } catch (err: any) {
    console.error("GitHub push failed:", err?.message ?? err);
    return res.status(502).json({ message: "GitHub could not be reached. Try again." });
  }
}

/* -------------------------------------------------------------------------- */
/*  Publish (static build hosted from R2)                                     */
/* -------------------------------------------------------------------------- */

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8", json: "application/json", svg: "image/svg+xml", png: "image/png",
  jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", ico: "image/x-icon",
  woff: "font/woff", woff2: "font/woff2", txt: "text/plain; charset=utf-8", map: "application/json",
};
const typeOf = (p: string) => TYPES[p.split(".").pop()!.toLowerCase()] || "application/octet-stream";

/** Stable per user + project, so publishing again updates the same link. */
const siteSlug = (userId: string, projectId: string, title: string) =>
  `${slugify(title)}-${crypto.createHash("sha256").update(`${userId}:${projectId}`).digest("hex").slice(0, 6)}`;

/** POST /api/publish { projectId, title, files: { path: base64 } } -> { url } */
export async function publishSite(req: AuthRequest, res: Response) {
  if (!r2Enabled) return res.status(503).json({ message: "Hosting storage is not configured." });
  const { projectId, title, files } = req.body ?? {};
  if (typeof projectId !== "string" || !files || typeof files !== "object") return res.status(400).json({ message: "Nothing to publish." });
  const entries = Object.entries(files as Record<string, string>);
  if (!entries.some(([p]) => p === "index.html")) return res.status(400).json({ message: "The build has no index.html." });
  if (entries.length > 400) return res.status(413).json({ message: "The build has too many files." });

  const slug = siteSlug(String(req.userId), projectId, typeof title === "string" ? title : "app");
  try {
    const version = Date.now().toString(36);
    // Each publish goes to a fresh folder; a small pointer marks the live one.
    await Promise.all(
      entries.map(([path, b64]) =>
        putObject(`sites/${slug}/${version}/${path.replace(/^\/+/, "")}`, Buffer.from(b64, "base64"), typeOf(path)),
      ),
    );
    await putObject(`sites/${slug}/live.json`, Buffer.from(JSON.stringify({ version, at: Date.now() })), "application/json");
    liveCache.delete(slug);
    return res.json({ ok: true, slug, url: `${backendUrl()}/s/${slug}/` });
  } catch (err: any) {
    console.error("Publish failed:", err?.message ?? err);
    return res.status(502).json({ message: "Could not upload the site. Try again." });
  }
}

const liveCache = new Map<string, { version: string; at: number }>();

/** GET /s/:slug/* serves the live version; unknown paths fall back to index.html (SPA routing). */
export async function serveSite(req: Request, res: Response) {
  const slug = req.params.slug;
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) return res.status(404).send("Not found");
  if (req.path === `/s/${slug}`) return res.redirect(301, `/s/${slug}/`);
  try {
    let live = liveCache.get(slug);
    if (!live || Date.now() - live.at > 30_000) {
      const { body } = await getObject(`sites/${slug}/live.json`);
      live = { version: JSON.parse(body.toString()).version, at: Date.now() };
      liveCache.set(slug, live);
    }
    const rest = (req.params[0] || "").replace(/^\/+/, "") || "index.html";
    if (rest.includes("..")) return res.status(400).end();
    let obj;
    try {
      obj = await getObject(`sites/${slug}/${live.version}/${rest}`);
    } catch {
      if (/\.[a-z0-9]+$/i.test(rest)) return res.status(404).send("Not found");
      obj = await getObject(`sites/${slug}/${live.version}/index.html`);
    }
    res.setHeader("Content-Type", obj.contentType || typeOf(rest));
    res.setHeader("Cache-Control", rest.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache");
    return res.send(obj.body);
  } catch {
    return res.status(404).send("This site has not been published yet.");
  }
}

import mongoose from "mongoose";

const RETRY_MS = 5000;
let connecting: Promise<boolean> | null = null;
let listenersBound = false;

/** True once MongoDB is reachable. Routes that need the database check this first. */
export function isDbReady(): boolean {
  return mongoose.connection.readyState === 1;
}

function bindListeners() {
  if (listenersBound) return;
  listenersBound = true;
  mongoose.connection.on("disconnected", () => console.warn("⚠ MongoDB disconnected"));
  mongoose.connection.on("reconnected", () => console.log("✔ MongoDB reconnected"));
}

/**
 * Connects to MongoDB cleanly on both local persistent servers and Vercel serverless
 * cold starts. Reuses an in-flight connection promise so concurrent requests share one attempt.
 */
export async function connectDB(): Promise<boolean> {
  if (isDbReady()) return true;
  if (connecting) return connecting;

  const rawUri = process.env.MONGO_URI?.trim();
  const uri = rawUri?.replace(/^MONGODB_URI=/i, "").trim();
  if (!uri) {
    console.error("MONGO_URI is not set in environment variables. Login and sign-up will not work.");
    return false;
  }

  // Fail fast instead of buffering queries for 10s when the DB is down.
  mongoose.set("bufferCommands", false);
  bindListeners();

  const tryConnect = async (n: number): Promise<boolean> => {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      console.log("MongoDB connected");
      return true;
    } catch (err: any) {
      const host = uri.replace(/\/\/[^@]*@/, "//***@").split("?")[0];
      console.error(
        `MongoDB not reachable at ${host} (attempt ${n}): ${err?.message ?? err}\n` +
          ` Start MongoDB (e.g. "docker start devpilot-mongo") – retrying in ${RETRY_MS / 1000}s…`,
      );
      if (!process.env.VERCEL) {
        setTimeout(() => void tryConnect(n + 1), RETRY_MS);
      }
      return false;
    }
  };

  connecting = tryConnect(1).finally(() => {
    connecting = null;
  });
  return connecting;
}

/** Awaits MongoDB connection before executing database-backed routes on cold starts. */
export async function ensureDB(): Promise<boolean> {
  if (isDbReady()) return true;
  return connectDB();
}

import mongoose from "mongoose";

const RETRY_MS = 5000;

/** True once MongoDB is reachable. Routes that need the database check this first. */
export function isDbReady(): boolean {
  return mongoose.connection.readyState === 1;
}

/**
 * Connects to MongoDB and keeps retrying in the background instead of
 * crashing the server when the database is not up yet.
 */
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("✖ MONGO_URI is not set in backend/.env. Login and sign-up will not work.");
    return;
  }

  // Fail fast instead of buffering queries for 10s when the DB is down.
  mongoose.set("bufferCommands", false);

  mongoose.connection.on("disconnected", () => console.warn("⚠ MongoDB disconnected"));
  mongoose.connection.on("reconnected", () => console.log("✔ MongoDB reconnected"));

  const attempt = async (n: number): Promise<void> => {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
      console.log("✔ MongoDB connected");
    } catch (err: any) {
      const host = uri.replace(/\/\/[^@]*@/, "//***@").split("?")[0];
      console.error(
        `✖ MongoDB not reachable at ${host} (attempt ${n}): ${err?.message ?? err}\n` +
          `  Start MongoDB (e.g. "docker start devpilot-mongo") – retrying in ${RETRY_MS / 1000}s…`,
      );
      setTimeout(() => void attempt(n + 1), RETRY_MS);
    }
  };

  await attempt(1);
}

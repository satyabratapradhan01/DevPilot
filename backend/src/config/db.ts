import mongoose from "mongoose";

let connecting: Promise<boolean> | null = null;

// Mongoose readyState === 1 means connected.
export function isDbReady(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectDB(): Promise<boolean> {
  if (isDbReady()) return true;
  if (connecting) return connecting; // Share one connection attempt across concurrent requests

  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    console.error("MONGO_URI is missing in .env");
    return false;
  }

  // By default (true), if MongoDB is down and a route runs User.findOne(...), Mongoose pauses and buffers that query for ~10 seconds waiting for a connection. With false, it fails immediately so the user gets a quick error instead of a hanging request.
  // Tells Mongoose not to wait/queue database queries when MongoDB is disconnected.
  // Throw errors immediately if DB is down instead of hanging for 10s.
  
  mongoose.set("bufferCommands", false);

  connecting = (async () => {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      console.log("MongoDB connected");
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("MongoDB connection failed:", message);
      return false;
    } finally {
      connecting = null;
    }
  })();

  return connecting;
}

// Used by requireDb middleware before handling database routes
export async function ensureDB(): Promise<boolean> {
  return connectDB();
}
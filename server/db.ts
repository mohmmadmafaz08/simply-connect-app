import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "";

/** Connect to MongoDB. Call this once when your server starts. */
export async function connectDB(): Promise<typeof mongoose> {
  if (!MONGODB_URI) {
    console.log("[MongoDB] No MONGODB_URI provided, running without database");
    return mongoose;
  }
  
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }
  
  try {
    const conn = await mongoose.connect(MONGODB_URI);
    console.log("[MongoDB] Connected to", conn.connection.host);
    return conn;
  } catch (error) {
    console.log("[MongoDB] Failed to connect, running without database:", error);
    return mongoose;
  }
}

/** Disconnect from MongoDB (e.g. on server shutdown). */
export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log("[MongoDB] Disconnected.");
  }
}

export default mongoose;

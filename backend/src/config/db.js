
const dns = require("node:dns");
const mongoose = require("mongoose");

// Local Windows DNS workaround
if (process.env.VERCEL !== "1") {
  try {
    dns.setServers([
      "8.8.8.8",
      "8.8.4.4",
      "1.1.1.1",
    ]);
  } catch (error) {
    console.warn("Using default DNS resolver");
  }
}

// Reuse MongoDB connection in serverless environment
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = {
    conn: null,
    promise: null,
  };
}

const connectDB = async () => {
  const MONGO_URI = process.env.MONGO_URI;

  if (!MONGO_URI) {
    throw new Error("MONGO_URI is missing. Check environment variables.");
  }

  // Return existing connection
  if (cached.conn) {
    return cached.conn;
  }

  // Create connection only once
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGO_URI)
      .then((mongooseInstance) => {
        console.log("MongoDB connected successfully");
        return mongooseInstance;
      })
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;

  return cached.conn;
};

module.exports = connectDB;

import mongoose from "mongoose";

export async function connectDb() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGO_URL;

  if (!mongoUri) {
    console.warn("MONGO_URI not set. API will use in-memory storage.");
    return;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed. Falling back to in-memory storage.");
    console.error(error.message);
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

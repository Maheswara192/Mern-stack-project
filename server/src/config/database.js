import mongoose from "mongoose";

import { env } from "./env.js";

export async function connectDatabase() {
  await mongoose.connect(env.MONGODB_URI);
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export function getDatabaseStatus() {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  return {
    status: states[mongoose.connection.readyState] ?? "unknown",
    readyState: mongoose.connection.readyState
  };
}

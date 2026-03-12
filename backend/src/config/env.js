import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const backendRoot = path.resolve(path.dirname(currentFile), "..", "..");

function resolvePath(value, fallback) {
  const target = value || fallback;
  return path.isAbsolute(target) ? target : path.resolve(backendRoot, target);
}

export const env = {
  backendRoot,
  port: Number(process.env.PORT || 3005),
  backendUrl: process.env.BACKEND_URL || "http://localhost:3005",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  databaseUrl: resolvePath(process.env.DATABASE_URL, "./data/app.db"),
  betterAuthSecret:
    process.env.BETTER_AUTH_SECRET ||
    "local-development-secret-change-me-2026",
};

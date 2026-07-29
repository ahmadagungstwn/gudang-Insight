import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const backendRoot = path.resolve(path.dirname(currentFile), "..", "..");

function resolvePath(value, fallback) {
  const target = value || fallback;
  return path.isAbsolute(target) ? target : path.resolve(backendRoot, target);
}

function parseOrigins(value, fallback) {
  return (value || fallback)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function normalizeOrigin(value) {
  try {
    return new URL(value).origin;
  } catch {
    return value;
  }
}

function isLoopbackOrigin(origin) {
  try {
    const { protocol, hostname } = new URL(origin);
    return (
      (protocol === "http:" || protocol === "https:") &&
      (hostname === "localhost" || hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

const frontendUrls = parseOrigins(
  process.env.FRONTEND_URL,
  "http://localhost:5173",
).map(normalizeOrigin);

const backendUrl = normalizeOrigin(process.env.BACKEND_URL || "http://localhost:3005");

const trustedOrigins = [...new Set([
  ...frontendUrls,
  backendUrl,
  "http://localhost:*",
  "http://127.0.0.1:*",
])];

export const env = {
  backendRoot,
  port: Number(process.env.PORT || 3005),
  backendUrl,
  frontendUrl: frontendUrls[0] || "http://localhost:5173",
  frontendUrls,
  trustedOrigins,
  databaseUrl: resolvePath(process.env.DATABASE_URL, "./data/app.db"),
  betterAuthSecret:
    process.env.BETTER_AUTH_SECRET ||
    "local-development-secret-change-me-2026",
};

export function isAllowedOrigin(origin) {
  if (!origin) {
    return true;
  }

  return env.frontendUrls.includes(origin) || origin === env.backendUrl || isLoopbackOrigin(origin);
}

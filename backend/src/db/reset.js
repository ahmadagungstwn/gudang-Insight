import fs from "node:fs";
import { env } from "../config/env.js";

if (fs.existsSync(env.databaseUrl)) {
  fs.rmSync(env.databaseUrl, { force: true });
}

console.log("Database file removed.");

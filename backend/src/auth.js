import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db/client.js";
import { env } from "./config/env.js";
import { schema } from "./db/schema.js";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema,
    camelCase: true,
  }),
  secret: env.betterAuthSecret,
  baseURL: env.backendUrl,
  basePath: "/api/auth",
  trustedOrigins: [env.frontendUrl, env.backendUrl],
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "Operator",
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "Aktif",
      },
      lastActiveAt: {
        type: "date",
        required: false,
      },
    },
  },
});

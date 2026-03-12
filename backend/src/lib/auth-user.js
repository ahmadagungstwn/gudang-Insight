import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { db } from "../db/client.js";
import { account, user } from "../db/schema.js";

export async function createAuthUser(input) {
  const now = input.now || new Date();
  const userId = crypto.randomUUID();
  const accountId = crypto.randomUUID();
  const passwordHash = await hashPassword(input.password);

  await db.insert(user).values({
    id: userId,
    name: input.name,
    email: input.email.toLowerCase(),
    emailVerified: true,
    image: input.image || null,
    role: input.role || "Operator",
    status: input.status || "Aktif",
    lastActiveAt: input.lastActiveAt || now,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(account).values({
    id: accountId,
    accountId: userId,
    providerId: "credential",
    userId,
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  });

  return userId;
}

export async function findUserByEmail(email) {
  const [existing] = await db
    .select()
    .from(user)
    .where(eq(user.email, email.toLowerCase()));

  return existing || null;
}

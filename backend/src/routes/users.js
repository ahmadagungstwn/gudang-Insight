import { Router } from "express";
import { z } from "zod";
import { createAuthUser, findUserByEmail } from "../lib/auth-user.js";
import { getUsersPayload } from "../services/inventory-service.js";

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(8),
  role: z.string().min(2),
  status: z.string().min(2).default("Aktif"),
});

export const usersRouter = Router();

usersRouter.get("/", async (_req, res) => {
  const payload = await getUsersPayload();
  res.json(payload);
});

usersRouter.post("/", async (req, res) => {
  const body = createUserSchema.parse(req.body);
  const existing = await findUserByEmail(body.email);

  if (existing) {
    return res.status(409).json({
      error: {
        message: "Email pengguna sudah terdaftar.",
        status: 409,
      },
    });
  }

  const id = await createAuthUser(body);
  return res.status(201).json({ id, email: body.email.toLowerCase() });
});

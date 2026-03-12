import { Router } from "express";
import { getLoginPayload } from "../services/inventory-service.js";

export const publicRouter = Router();

publicRouter.get("/login", async (_req, res) => {
  const payload = await getLoginPayload();
  res.json(payload);
});

import { Router } from "express";
import { getBatchesPayload } from "../services/inventory-service.js";

export const batchesRouter = Router();

batchesRouter.get("/", async (_req, res) => {
  const payload = await getBatchesPayload();
  res.json(payload);
});

import { Router } from "express";
import { z } from "zod";
import {
  createStockOut,
  getStockOutPayload,
} from "../services/inventory-service.js";

const stockOutSchema = z.object({
  batchId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().positive(),
  userId: z.string().min(8),
  kind: z.string().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

export const stockOutRouter = Router();

stockOutRouter.get("/", async (_req, res) => {
  const payload = await getStockOutPayload();
  res.json(payload);
});

stockOutRouter.post("/", async (req, res) => {
  const body = stockOutSchema.parse(req.body);
  const created = await createStockOut(body);
  res.status(201).json(created);
});

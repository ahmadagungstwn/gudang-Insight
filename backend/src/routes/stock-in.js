import { Router } from "express";
import { z } from "zod";
import {
  createStockIn,
  getStockInPayload,
} from "../services/inventory-service.js";

const stockInSchema = z.object({
  productId: z.coerce.number().int().positive(),
  batchNumber: z.string().min(3),
  quantity: z.coerce.number().int().positive(),
  expiryDate: z.string().min(8),
  userId: z.string().min(8),
  notes: z.string().optional(),
  reference: z.string().optional(),
  qcStatus: z.enum(["pending", "released"]).optional(),
});

export const stockInRouter = Router();

stockInRouter.get("/", async (_req, res) => {
  const payload = await getStockInPayload();
  res.json(payload);
});

stockInRouter.post("/", async (req, res) => {
  const body = stockInSchema.parse(req.body);
  const created = await createStockIn(body);
  res.status(201).json(created);
});

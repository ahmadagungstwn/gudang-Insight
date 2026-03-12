import { Router } from "express";
import { z } from "zod";
import {
  createProduct,
  getProductsPayload,
} from "../services/inventory-service.js";

const createProductSchema = z.object({
  name: z.string().min(2),
  sku: z.string().min(2),
  unit: z.string().min(1),
  rackLocation: z.string().min(2),
  minStock: z.coerce.number().int().positive(),
});

export const productsRouter = Router();

productsRouter.get("/", async (_req, res) => {
  const payload = await getProductsPayload();
  res.json(payload);
});

productsRouter.post("/", async (req, res) => {
  const body = createProductSchema.parse(req.body);
  const created = await createProduct(body);
  res.status(201).json(created);
});

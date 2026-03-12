import { Router } from "express";
import { getTransactionsPayload } from "../services/inventory-service.js";

export const transactionsRouter = Router();

transactionsRouter.get("/", async (_req, res) => {
  const payload = await getTransactionsPayload();
  res.json(payload);
});

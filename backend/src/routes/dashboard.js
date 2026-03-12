import { Router } from "express";
import { getDashboardPayload } from "../services/inventory-service.js";

export const dashboardRouter = Router();

dashboardRouter.get("/", async (_req, res) => {
  const payload = await getDashboardPayload();
  res.json(payload);
});

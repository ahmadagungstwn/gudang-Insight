import cors from "cors";
import express from "express";
import { toNodeHandler } from "better-auth/node";
import { ZodError } from "zod";
import { auth } from "./auth.js";
import { env, isAllowedOrigin } from "./config/env.js";
import { requireSession } from "./lib/session.js";
import { getSessionProfile } from "./services/inventory-service.js";
import { batchesRouter } from "./routes/batches.js";
import { dashboardRouter } from "./routes/dashboard.js";
import { productsRouter } from "./routes/products.js";
import { publicRouter } from "./routes/public.js";
import { stockInRouter } from "./routes/stock-in.js";
import { stockOutRouter } from "./routes/stock-out.js";
import { transactionsRouter } from "./routes/transactions.js";
import { usersRouter } from "./routes/users.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin(origin, callback) {
        callback(null, isAllowedOrigin(origin));
      },
      credentials: true,
    }),
  );

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "inventory-backend" });
  });

  app.use("/api/public", publicRouter);

  app.all("/api/auth/*splat", toNodeHandler(auth));

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/me", requireSession, async (req, res) => {
    const profile = await getSessionProfile(req.auth.user);

    res.json({
      user: profile || req.auth.user,
      session: req.auth.session,
    });
  });

  app.use("/api/dashboard", requireSession, dashboardRouter);
  app.use("/api/products", requireSession, productsRouter);
  app.use("/api/stock-in", requireSession, stockInRouter);
  app.use("/api/stock-out", requireSession, stockOutRouter);
  app.use("/api/transactions", requireSession, transactionsRouter);
  app.use("/api/batches", requireSession, batchesRouter);
  app.use("/api/users", requireSession, usersRouter);

  app.use((req, res) => {
    res.status(404).json({
      error: {
        message: `Route ${req.method} ${req.originalUrl} tidak ditemukan.`,
        status: 404,
      },
    });
  });

  app.use((error, _req, res, _next) => {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: {
          message: "Payload tidak valid.",
          status: 400,
          details: error.flatten(),
        },
      });
    }

    const status = error.status || 500;
    return res.status(status).json({
      error: {
        message: error.message || "Terjadi kesalahan pada server.",
        status,
      },
    });
  });

  return app;
}

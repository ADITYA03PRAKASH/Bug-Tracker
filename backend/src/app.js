import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "./config/env.js";
import { authRoutes } from "./routes/authRoutes.js";
import { bugRoutes } from "./routes/bugRoutes.js";
import { commentRoutes } from "./routes/commentRoutes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("dev"));

  app.get("/health", (req, res) => res.json({ ok: true }));

  app.use("/api/auth", authRoutes);
  app.use("/api/bugs", bugRoutes);
  app.use("/api", commentRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}


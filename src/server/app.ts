import { Request, Response, NextFunction } from "express";
import cors from "cors";
import express from "express";

import {
  securityHeadersMiddleware,
  noSqlSanitizerMiddleware,
} from "./middleware/security.js";

import { requestLoggerMiddleware } from "./utils/logger.js";
import { apiGeneralRateLimiter } from "./middleware/rateLimiter.js";
import { getDbStatus } from "./config/db.js";
import { ENV } from "./config/env.js";

import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import inquiryRoutes from "./routes/inquiryRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import usageRoutes from "./routes/usageRoutes.js";
import templateRoutes from "./routes/templateRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import followUpRoutes from "./routes/followUpRoutes.js";

import { errorHandler } from "./middleware/error.js";

import {
  ghostExpressErrorMiddleware,
  ghostExpressMiddleware,
  GhostRequest,
} from "@ghost-request/node";

// Lightweight zero-dependency cookie parser
function simpleCookieParser(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const cookieHeader = req.headers.cookie;
  (req as any).cookies = {};

  if (cookieHeader) {
    const pairs = cookieHeader.split(";");

    for (const pair of pairs) {
      const idx = pair.indexOf("=");

      if (idx > 0) {
        const key = pair.substring(0, idx).trim();
        const val = pair.substring(idx + 1).trim();

        try {
          (req as any).cookies[key] = decodeURIComponent(val);
        } catch {
          (req as any).cookies[key] = val;
        }
      }
    }
  }

  next();
}

// GhostRequest SDK
export const ghost = new GhostRequest({
  apiKey: process.env.GHOST_REQUEST_API_KEY!,
  endpoint: process.env.GHOST_REQUEST_ENDPOINT,
  serviceName: "fiverr-ai-assistant-be1a",
  environment: ENV.NODE_ENV,
  enabled: true,
  sampleRate: 1,
  flushInterval: 3002,
  debug: true,
});

export function createApp() {
  const app = express();

  // Security & Observability Middlewares
  app.use(securityHeadersMiddleware);
  app.use(requestLoggerMiddleware);

  app.use(
    ghostExpressMiddleware(ghost, {
      setResponseTraceHeader: true,
      captureHeaders: false,
    }),
  );

  // CORS configuration
  app.use(
    cors({
      origin: true,
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    }),
  );

  // Body parsers
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ limit: "10mb", extended: true }));
  app.use(simpleCookieParser);

  // NoSQL injection defense
  app.use(noSqlSanitizerMiddleware);

  // Health Check
  app.get("/api/health", (_req: Request, res: Response) => {
    const dbStatus = getDbStatus();

    res.json({
      status: "healthy",
      service: "Freelancer AI Copilot Backend",
      version: "1.0.0",
      environment: ENV.NODE_ENV,
      database: dbStatus,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  // Readiness Check
  app.get("/api/ready", (_req: Request, res: Response) => {
    const dbStatus = getDbStatus();

    if (dbStatus.connected) {
      res.json({
        status: "ready",
        database: dbStatus,
      });
    } else {
      res.status(503).json({
        status: "not_ready",
        database: dbStatus,
      });
    }
  });

  // GhostRequest Integration Test
  app.get("/api/ghost-test", async (_req: Request, res: Response) => {
    try {
      const result = await ghost.trace(
        "ghost.integration.test",
        async () => ({ ok: true }),
        { eventType: "db.query" },
      );

      // Force telemetry delivery before the response completes
      await ghost.flush();

      res.json({
        success: true,
        service: "fiverr-ai-assistant-be1a",
        result,
        stats: ghost.getStats(),
      });
    } catch (error) {
      console.error("GhostRequest test failed:", error);

      res.status(500).json({
        success: false,
        error: "GhostRequest trace test failed",
      });
    }
  });

  // Global rate limiter
  app.use("/api", apiGeneralRateLimiter);

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/profile", profileRoutes);
  app.use("/api/templates", templateRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/followups", followUpRoutes);
  app.use("/api/analytics", analyticsRoutes);
  app.use("/api/usage", usageRoutes);

  // Error Handling
  app.use(ghostExpressErrorMiddleware(ghost));
  app.use(errorHandler);

  return app;
}

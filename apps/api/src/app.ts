import compression from "compression";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { HttpError } from "./lib/http-error.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { apiLimiter, authLimiter } from "./middleware/rate-limit.js";
import { adminRouter } from "./modules/admin/admin.routes.js";
import { catalogRouter } from "./modules/catalog/catalog.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { bookingsRouter } from "./modules/bookings/bookings.routes.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { hotelsRouter } from "./modules/hotels/hotels.routes.js";

export function createApp(): Express {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new HttpError(403, `Origin ${origin} is not allowed.`));
      },
      credentials: true,
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: "100kb" }));
  app.use(pinoHttp({ logger, autoLogging: !env.isTest }));

  // Root mirrors the Duset API so a deploy check can hit either path.
  app.get("/", (_request, response) => {
    response.json({ status: "ok", uptime: Math.round(process.uptime()) });
  });

  app.use("/api", apiLimiter);
  app.use("/api/health", healthRouter);
  app.use("/api/auth", authLimiter, authRouter);
  app.use("/api/hotels", hotelsRouter);
  app.use("/api/bookings", bookingsRouter);
  app.use("/api/admin/catalog", catalogRouter);
  app.use("/api/admin", adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

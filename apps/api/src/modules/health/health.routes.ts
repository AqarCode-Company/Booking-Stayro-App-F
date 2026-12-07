import { Router } from "express";
import type { HealthStatus } from "@stayro/shared";
import { checkDatabase } from "../../config/database.js";
import { API_NAME, API_VERSION } from "../../lib/app-info.js";

export const healthRouter: Router = Router();

/** Liveness: the process is up. Mirrors the Duset API shape. */
healthRouter.get("/", (_request, response) => {
  const body: HealthStatus = {
    status: "ok",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    version: `${API_NAME}@${API_VERSION}`,
  };
  response.json(body);
});

/** Readiness: the process can reach Postgres. */
healthRouter.get("/ready", async (_request, response) => {
  const database = await checkDatabase();
  const body: HealthStatus = {
    status: database ? "ok" : "degraded",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    version: `${API_NAME}@${API_VERSION}`,
    database: database ? "up" : "down",
  };
  response.status(database ? 200 : 503).json(body);
});

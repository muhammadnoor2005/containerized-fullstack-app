import cors from "cors";
import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { createPracticeController } from "../controllers/practice.controller.js";
import {
  healthController,
  metricsController,
  rootController,
  statusController,
} from "../controllers/system.controller.js";
import { config } from "../service/config.service.js";
import { log } from "../service/logger.service.js";
import { httpDuration } from "../service/metrics.service.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: "64kb" }));
  app.use(pinoHttp({ logger: log }));
  app.use((req, res, next) => {
    const end = httpDuration.startTimer();
    res.on("finish", () => {
      end({
        method: req.method,
        route: req.route?.path || req.path,
        status: String(res.statusCode),
      });
    });
    next();
  });

  app.get("/", rootController);
  app.get("/health", healthController);
  app.get("/status", statusController);
  app.post("/practice", createPracticeController);
  app.get("/metrics", metricsController);

  return app;
}

import express from "express";

import { getDatabaseStatus } from "./config/database.js";
import { incidentRouter } from "./routes/incidentRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";

export const app = express();

app.use(express.json());

app.get("/api/health", (_request, response) => {
  const database = getDatabaseStatus();
  const healthy = database.status === "connected";
  response.status(healthy ? 200 : 503).json(
    healthy
      ? {
          success: true,
          data: { server: "ok", mongo: database.status }
        }
      : {
          success: false,
          error: {
            code: "SERVICE_UNAVAILABLE",
            message: "MongoDB is not connected",
            details: { server: "ok", mongo: database.status }
          }
        }
  );
});

app.use("/api/incidents", incidentRouter);
app.use(notFound);
app.use(errorHandler);

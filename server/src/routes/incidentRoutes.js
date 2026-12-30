import { Router } from "express";

import { incidentController } from "../controllers/incidentController.js";
import { validate } from "../middleware/validate.js";
import {
  createIncidentSchema,
  incidentQuerySchema,
  objectIdSchema,
  timelineUpdateSchema,
  updateIncidentSchema
} from "../validators/incidentValidators.js";

export const incidentRouter = Router();

incidentRouter.get(
  "/metrics",
  incidentController.metrics
);

incidentRouter
  .route("/")
  .get(
    validate({ query: incidentQuerySchema }),
    incidentController.list
  )
  .post(
    validate({ body: createIncidentSchema }),
    incidentController.create
  );

incidentRouter
  .route("/:id")
  .get(
    validate({ params: objectIdSchema }),
    incidentController.get
  )
  .patch(
    validate({ params: objectIdSchema, body: updateIncidentSchema }),
    incidentController.update
  )
  .put(
    validate({ params: objectIdSchema, body: updateIncidentSchema }),
    incidentController.update
  )
  .delete(
    validate({ params: objectIdSchema }),
    incidentController.delete
  );

incidentRouter.post(
  "/:id/updates",
  validate({ params: objectIdSchema, body: timelineUpdateSchema }),
  incidentController.addUpdate
);

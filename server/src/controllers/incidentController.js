import {
  addTimelineUpdate,
  createIncident,
  deleteIncident,
  getIncident,
  getIncidentMetrics,
  listIncidents,
  updateIncident
} from "../services/incidentService.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";

export const incidentController = {
  create: asyncHandler(async (request, response) => {
    const incident = await createIncident(request.body);
    sendSuccess(response, 201, incident);
  }),

  list: asyncHandler(async (request, response) => {
    const result = await listIncidents(request.validatedQuery);
    sendSuccess(response, 200, result.items, result.meta);
  }),

  get: asyncHandler(async (request, response) => {
    const incident = await getIncident(request.params.id);
    sendSuccess(response, 200, incident);
  }),

  update: asyncHandler(async (request, response) => {
    const incident = await updateIncident(request.params.id, request.body);
    sendSuccess(response, 200, incident);
  }),

  delete: asyncHandler(async (request, response) => {
    await deleteIncident(request.params.id);
    sendSuccess(response, 200, { deleted: true });
  }),

  addUpdate: asyncHandler(async (request, response) => {
    const timelineEntry = await addTimelineUpdate(request.params.id, request.body);
    sendSuccess(response, 201, timelineEntry);
  }),

  metrics: asyncHandler(async (_request, response) => {
    const metrics = await getIncidentMetrics();
    sendSuccess(response, 200, metrics);
  })
};

import mongoose from "mongoose";
import { z } from "zod";

const statuses = ["open", "investigating", "mitigated", "resolved"];
const severities = ["SEV1", "SEV2", "SEV3", "SEV4"];

export const objectIdSchema = z.object({
  id: z.string().refine((value) => mongoose.Types.ObjectId.isValid(value), "Invalid incident id")
});

const incidentFields = {
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(4000),
  service: z.string().trim().min(2).max(100),
  severity: z.enum(severities),
  rootCause: z.string().trim().min(10).max(4000).optional()
};

export const createIncidentSchema = z.object({
  title: incidentFields.title,
  description: incidentFields.description,
  service: incidentFields.service,
  severity: incidentFields.severity,
  status: z.literal("open").optional().default("open"),
  rootCause: incidentFields.rootCause
});

export const updateIncidentSchema = z.object({
  title: incidentFields.title.optional(),
  description: incidentFields.description.optional(),
  service: incidentFields.service.optional(),
  severity: incidentFields.severity.optional(),
  status: z.enum(statuses).optional(),
  rootCause: incidentFields.rootCause
}).refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const timelineUpdateSchema = z.object({
  message: z.string().trim().min(3).max(1000),
  author: z.string().trim().min(2).max(100)
});

export const incidentQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(""),
  status: z.enum(statuses).optional(),
  severity: z.enum(severities).optional(),
  service: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  sort: z.enum(["createdAt", "-createdAt", "updatedAt", "-updatedAt", "severity", "-severity"]).optional().default("-createdAt")
});

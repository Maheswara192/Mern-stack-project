import { Incident } from "../models/Incident.js";
import { ApiError } from "../utils/ApiError.js";

const allowedTransitions = {
  open: ["investigating", "mitigated", "resolved"],
  investigating: ["mitigated", "resolved"],
  mitigated: ["resolved", "investigating"],
  resolved: ["investigating"]
};

export function getAllowedTransitions(status) {
  return allowedTransitions[status] ?? [];
}

function assertValidTransition(currentStatus, nextStatus) {
  if (!allowedTransitions[currentStatus]?.includes(nextStatus)) {
    throw new ApiError(
      409,
      "INVALID_STATUS_TRANSITION",
      `Cannot transition incident from "${currentStatus}" to "${nextStatus}".`
    );
  }
}

export async function createIncident(payload) {
  return Incident.create(payload);
}

export async function listIncidents(query) {
  const filter = {};

  if (query.status) filter.status = query.status;
  if (query.severity) filter.severity = query.severity;
  if (query.service) filter.service = query.service;
  if (query.search) {
    const pattern = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [
      { title: pattern },
      { description: pattern },
      { service: pattern }
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    Incident.find(filter).sort(query.sort).skip(skip).limit(query.limit).lean(),
    Incident.countDocuments(filter)
  ]);

  return {
    items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit)
    }
  };
}

export async function getIncident(id) {
  const incident = await Incident.findById(id);
  if (!incident) {
    throw new ApiError(404, "INCIDENT_NOT_FOUND", "Incident not found");
  }
  return incident;
}

export async function updateIncident(id, payload) {
  const incident = await getIncident(id);
  const nextStatus = payload.status;

  if (nextStatus && nextStatus !== incident.status) {
    assertValidTransition(incident.status, nextStatus);

    if (nextStatus === "resolved") {
      const rootCause = payload.rootCause?.trim() || incident.rootCause?.trim();
      if (!rootCause || rootCause.length < 10) {
        throw new ApiError(
          400,
          "ROOT_CAUSE_REQUIRED",
          "A rootCause summary of at least 10 characters is required before resolving."
        );
      }
      incident.rootCause = rootCause;
      incident.resolvedAt = new Date();
      incident.resolutionMinutes = Math.max(
        0,
        Math.round((incident.resolvedAt.getTime() - incident.createdAt.getTime()) / 60000)
      );
    }

    if (nextStatus === "investigating" && incident.status === "resolved") {
      incident.resolvedAt = null;
      incident.resolutionMinutes = null;
    }

    incident.status = nextStatus;
  }

  for (const field of ["title", "description", "service", "severity", "rootCause"]) {
    if (payload[field] !== undefined && field !== "rootCause") {
      incident[field] = payload[field];
    }
  }

  if (payload.rootCause !== undefined && nextStatus !== "resolved") {
    incident.rootCause = payload.rootCause;
  }

  return incident.save();
}

export async function deleteIncident(id) {
  const incident = await Incident.findByIdAndDelete(id);
  if (!incident) {
    throw new ApiError(404, "INCIDENT_NOT_FOUND", "Incident not found");
  }
  return incident;
}

export async function addTimelineUpdate(id, payload) {
  const incident = await getIncident(id);
  incident.timeline.push(payload);
  await incident.save();
  return incident.timeline.at(-1);
}

export async function getIncidentMetrics() {
  const [metrics] = await Incident.aggregate([
    {
      $facet: {
        total: [{ $count: "count" }],
        statuses: [
          { $group: { _id: "$status", count: { $sum: 1 } } }
        ],
        severities: [
          { $group: { _id: "$severity", count: { $sum: 1 } } }
        ],
        activeSev1: [
          { $match: { severity: "SEV1", status: { $ne: "resolved" } } },
          { $count: "count" }
        ],
        resolution: [
          { $match: { status: "resolved", resolutionMinutes: { $ne: null } } },
          { $group: { _id: null, averageMinutes: { $avg: "$resolutionMinutes" } } }
        ]
      }
    },
    {
      $project: {
        totalCount: { $ifNull: [{ $arrayElemAt: ["$total.count", 0] }, 0] },
        statuses: "$statuses",
        severities: "$severities",
        activeSev1Count: { $ifNull: [{ $arrayElemAt: ["$activeSev1.count", 0] }, 0] },
        averageResolutionMinutes: {
          $cond: [
            { $gt: [{ $size: "$resolution" }, 0] },
            { $round: [{ $arrayElemAt: ["$resolution.averageMinutes", 0] }, 2] },
            null
          ]
        }
      }
    }
  ]);

  const statusCounts = Object.fromEntries(["open", "investigating", "mitigated", "resolved"].map((status) => [status, 0]));
  const severityCounts = Object.fromEntries(["SEV1", "SEV2", "SEV3", "SEV4"].map((severity) => [severity, 0]));

  for (const row of metrics.statuses) statusCounts[row._id] = row.count;
  for (const row of metrics.severities) severityCounts[row._id] = row.count;

  return {
    totalCount: metrics.totalCount,
    total: metrics.totalCount,
    activeSev1Count: metrics.activeSev1Count,
    statusCounts,
    byStatus: statusCounts,
    severityCounts,
    bySeverity: severityCounts,
    averageResolutionMinutes: metrics.averageResolutionMinutes,
    averageResolutionTimeMinutes: metrics.averageResolutionMinutes,
    mttrMinutes: metrics.averageResolutionMinutes
  };
}

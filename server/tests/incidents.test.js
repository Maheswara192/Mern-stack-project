import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { Incident } from "../src/models/Incident.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";

beforeAll(async () => {
  await connectDatabase();
});

beforeEach(async () => {
  await Incident.deleteMany({});
});

afterAll(async () => {
  await disconnectDatabase();
});

async function createIncident(overrides = {}) {
  const payload = {
    title: "API latency elevated",
    description: "The API is responding slower than normal for customers.",
    service: "api-gateway",
    severity: "SEV2",
    ...overrides
  };
  const response = await request(app).post("/api/incidents").send(payload);
  expect(response.status).toBe(201);
  return response.body.data;
}

describe("Incident API", () => {
  it("creates a valid incident", async () => {
    const incident = await createIncident();
    expect(incident.status).toBe("open");
    expect(incident._id).toBeDefined();
  });

  it("rejects missing and invalid incident fields", async () => {
    const missing = await request(app).post("/api/incidents").send({});
    expect(missing.status).toBe(422);
    expect(missing.body.success).toBe(false);

    const invalid = await request(app).post("/api/incidents").send({
      title: "x",
      description: "too short",
      service: "",
      severity: "SEV9"
    });
    expect(invalid.status).toBe(422);
  });

  it("fetches incidents with search, filters, sorting, and pagination", async () => {
    await createIncident({ title: "Checkout timeout", service: "checkout", severity: "SEV1" });
    await createIncident({ title: "Search timeout", service: "search", severity: "SEV3" });

    const response = await request(app).get("/api/incidents")
      .query({ search: "timeout", severity: "SEV1", service: "checkout", page: 1, limit: 1, sort: "-createdAt" });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.meta.total).toBe(1);
    expect(response.body.meta.totalPages).toBe(1);
  });

  it("supports valid state transitions and reopen", async () => {
    const incident = await createIncident();

    const investigating = await request(app).patch(`/api/incidents/${incident._id}`)
      .send({ status: "investigating" });
    expect(investigating.status).toBe(200);
    expect(investigating.body.data.status).toBe("investigating");

    const resolved = await request(app).patch(`/api/incidents/${incident._id}`)
      .send({ status: "resolved", rootCause: "Database connection pool exhaustion." });
    expect(resolved.status).toBe(200);
    expect(resolved.body.data.resolvedAt).toBeDefined();
    expect(resolved.body.data.resolutionMinutes).toBeGreaterThanOrEqual(0);

    const reopened = await request(app).patch(`/api/incidents/${incident._id}`)
      .send({ status: "investigating" });
    expect(reopened.status).toBe(200);
    expect(reopened.body.data.resolvedAt).toBeNull();
  });

  it("rejects an invalid state transition with 409", async () => {
    const incident = await createIncident();
    const resolved = await request(app).patch(`/api/incidents/${incident._id}`)
      .send({ status: "resolved", rootCause: "A verified database timeout issue." });
    expect(resolved.status).toBe(200);

    const invalid = await request(app).patch(`/api/incidents/${incident._id}`)
      .send({ status: "mitigated" });
    expect(invalid.status).toBe(409);
    expect(invalid.body.error.code).toBe("INVALID_STATUS_TRANSITION");
  });

  it("rejects resolution without a root cause", async () => {
    const incident = await createIncident();
    const response = await request(app).patch(`/api/incidents/${incident._id}`)
      .send({ status: "resolved" });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("ROOT_CAUSE_REQUIRED");
  });

  it("creates timeline updates and handles bad or unknown ids", async () => {
    const incident = await createIncident();
    const created = await request(app).post(`/api/incidents/${incident._id}/updates`)
      .send({ message: "Database failover is in progress.", author: "Test Engineer" });
    expect(created.status).toBe(201);
    expect(created.body.data.message).toBe("Database failover is in progress.");

    const malformed = await request(app).post("/api/incidents/not-an-id/updates")
      .send({ message: "This update is malformed.", author: "Test Engineer" });
    expect(malformed.status).toBe(400);

    const unknownId = new mongoose.Types.ObjectId();
    const unknown = await request(app).post(`/api/incidents/${unknownId}/updates`)
      .send({ message: "This incident does not exist.", author: "Test Engineer" });
    expect(unknown.status).toBe(404);
  });

  it("returns the metrics aggregation response shape", async () => {
    await createIncident();
    await createIncident({ severity: "SEV1", status: undefined });

    const response = await request(app).get("/api/incidents/metrics");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toMatchObject({
      totalCount: expect.any(Number),
      statusCounts: expect.any(Object),
      severityCounts: expect.any(Object)
    });
  });

  it("deletes an incident and verifies it is gone", async () => {
    const incident = await createIncident();
    const deleted = await request(app).delete(`/api/incidents/${incident._id}`);
    expect(deleted.status).toBe(200);
    expect(deleted.body.data.deleted).toBe(true);

    const missing = await request(app).get(`/api/incidents/${incident._id}`);
    expect(missing.status).toBe(404);
  });
});

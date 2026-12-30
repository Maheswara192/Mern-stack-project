import mongoose from "mongoose";

import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { Incident } from "../models/Incident.js";

const now = Date.now();
const hoursAgo = (hours) => new Date(now - hours * 60 * 60 * 1000);

const seedIncidents = [
  {
    _id: new mongoose.Types.ObjectId("64b000000000000000000001"),
    title: "Checkout API elevated 5xx responses",
    description: "Customers experienced payment failures after a database connection pool saturation.",
    service: "checkout-api",
    severity: "SEV1",
    status: "resolved",
    rootCause: "Connection pool exhaustion caused by a missing timeout on a newly deployed query.",
    resolvedAt: hoursAgo(18),
    resolutionMinutes: 96,
    timeline: [
      { message: "Incident opened after payment error rate crossed 5%.", author: "Maya Chen", createdAt: hoursAgo(22) },
      { message: "Rolled back the checkout API deployment.", author: "Jordan Lee", createdAt: hoursAgo(20) },
      { message: "Payments recovered and the incident was closed.", author: "Maya Chen", createdAt: hoursAgo(18) }
    ]
  },
  {
    _id: new mongoose.Types.ObjectId("64b000000000000000000002"),
    title: "Search index refresh delayed",
    description: "New catalog entries were missing from search results for several regions.",
    service: "search",
    severity: "SEV2",
    status: "investigating",
    rootCause: "",
    resolvedAt: null,
    resolutionMinutes: null,
    timeline: [
      { message: "Regional search freshness alerts began firing.", author: "Priya Shah", createdAt: hoursAgo(9) },
      { message: "Investigating worker backlog in the EU cluster.", author: "Alex Kim", createdAt: hoursAgo(7) }
    ]
  },
  {
    _id: new mongoose.Types.ObjectId("64b000000000000000000003"),
    title: "Webhook delivery queue growing",
    description: "Customer webhook deliveries were delayed due to an undersized worker pool.",
    service: "webhooks",
    severity: "SEV2",
    status: "mitigated",
    rootCause: "",
    resolvedAt: null,
    resolutionMinutes: null,
    timeline: [
      { message: "Queue depth exceeded the warning threshold.", author: "Sam Rivera", createdAt: hoursAgo(14) },
      { message: "Scaled webhook workers from 4 to 12.", author: "Taylor Morgan", createdAt: hoursAgo(12) }
    ]
  },
  {
    _id: new mongoose.Types.ObjectId("64b000000000000000000004"),
    title: "Admin login intermittently failing",
    description: "A subset of administrators could not authenticate during a Redis failover.",
    service: "identity",
    severity: "SEV3",
    status: "resolved",
    rootCause: "The Redis session cache had a stale DNS entry after the failover.",
    resolvedAt: hoursAgo(48),
    resolutionMinutes: 42,
    timeline: [
      { message: "Intermittent admin login failures confirmed.", author: "Jordan Lee", createdAt: hoursAgo(50) },
      { message: "Flushed stale session cache entries.", author: "Priya Shah", createdAt: hoursAgo(48) }
    ]
  },
  {
    _id: new mongoose.Types.ObjectId("64b000000000000000000005"),
    title: "Mobile notification latency spike",
    description: "Push notifications showed abnormally high end-to-end delivery latency.",
    service: "notifications",
    severity: "SEV3",
    status: "open",
    rootCause: "",
    resolvedAt: null,
    resolutionMinutes: null,
    timeline: [
      { message: "Latency dashboard crossed the 10-minute warning threshold.", author: "Alex Kim", createdAt: hoursAgo(3) }
    ]
  },
  {
    _id: new mongoose.Types.ObjectId("64b000000000000000000006"),
    title: "Internal metrics dashboard blank",
    description: "Several internal dashboards returned empty result sets after a retention migration.",
    service: "observability",
    severity: "SEV4",
    status: "resolved",
    rootCause: "The migration temporarily changed the tenant field on recent metrics documents.",
    resolvedAt: hoursAgo(72),
    resolutionMinutes: 135,
    timeline: [
      { message: "Dashboards reported no data for two visualization panels.", author: "Sam Rivera", createdAt: hoursAgo(75) },
      { message: "Restored the expected tenant field in the metrics schema.", author: "Taylor Morgan", createdAt: hoursAgo(72) }
    ]
  }
];

async function seed() {
  await connectDatabase();

  const operations = seedIncidents.map((incident) => ({
    updateOne: {
      filter: { _id: incident._id },
      update: { $set: incident },
      upsert: true
    }
  }));

  const result = await Incident.bulkWrite(operations);
  console.log(`Seed complete: ${result.upsertedCount} inserted, ${result.modifiedCount} updated.`);
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });

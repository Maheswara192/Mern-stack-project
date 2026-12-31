# 90-Second IncidentPulse Demo Walkthrough

## Preparation

- MongoDB is running.
- Seed data is loaded.
- Use `npm run dev`.
- Open the app and prepare a passing test terminal.
- Create the recording; use a real unedited screen capture.

## Shot List

| Time | Shot |
|---|---|
| 0:00–0:10 | Dashboard with metrics and seeded incidents |
| 0:10–0:25 | Create a new incident |
| 0:25–0:40 | Open the incident and trigger an invalid status transition, showing `409` |
| 0:40–0:55 | Resolve without root cause to show `400`, then add a valid root cause |
| 0:55–1:10 | Return to the dashboard and show resolved status, open count, and live MTTR update |
| 1:10–1:20 | Quick timeline/test view |
| 1:20–1:30 | Show passing tests and close with the repository README |

## Script

> “This is IncidentPulse, a lightweight incident tracker for engineering teams.”

> “I’m starting on the dashboard, where the reliability metrics are calculated from MongoDB rather than hardcoded frontend values.”

> “I’ll create a new incident and open its detail view.”

> “The UI only exposes valid transitions, but the server remains authoritative. I’ll demonstrate an invalid transition and show the API’s `409 Conflict` response.”

> “Before resolution, the incident requires a concise root-cause summary. I’ll demonstrate the `400` response without one, add a valid summary, and resolve the incident.”

> “The dashboard updates the open count and MTTR metric immediately after the workflow completes.”

> “Finally, here are the passing Vitest and Supertest API tests.”

Local recording: [IncidentPulse 90-second walkthrough](incidentpulse-demo.webm) — 91.6 seconds at 1280×720, with on-screen captions and no voice track.

Upload it to Loom or YouTube as unlisted before external submission and paste the hosted URL here.

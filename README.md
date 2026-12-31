# IncidentPulse

IncidentPulse is a lightweight engineering incident and postmortem tracker for small teams. It replaces scattered outage chat context with a structured incident lifecycle, timeline updates, root-cause summaries, and real-time-at-refresh reliability metrics.

## Features & Functionality

- Full incident CRUD with search, status/severity/service filters, sorting, and pagination
- Timeline updates with timestamps and author names
- Server-enforced incident status transitions
- Required 10-character root-cause summary before resolution
- Server-generated `resolvedAt` and resolution duration/MTTR values
- MongoDB `$facet` metrics aggregation
- Responsive dashboard, metrics, create modal, detail drawer, edit/delete confirmation, loading, empty, retry, and toast states
- Environment validation and consistent API response envelopes
- Idempotent sample incident seeding

## Technologies Used

- **Frontend:** React 19, Vite, Axios
- **Backend:** Node.js, Express 5
- **Database:** MongoDB, Mongoose
- **Validation:** Zod
- **Testing:** Vitest, Supertest
- **Styling:** Responsive custom CSS

## Application Architecture

```text
incidentpulse/
├── client/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── hooks/
│       ├── utils/
│       ├── App.jsx
│       └── styles.css
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/
│   └── server.js
└── docs/
```

### Request Flow

```mermaid
flowchart LR
  A[React Page] -->|Axios| B["/api/incidents"]
  B --> C[Express Route]
  C --> D[Zod Validator]
  D --> E[Controller]
  E --> F[Incident Service]
  F --> G[MongoDB / Mongoose]
  G --> F
  F --> E
  E -->|Success/Error Envelope| A
```

### Incident State Machine

```mermaid
stateDiagram-v2
  [*] --> open
  open --> investigating
  open --> mitigated
  open --> resolved
  investigating --> mitigated
  investigating --> resolved
  mitigated --> resolved
  mitigated --> investigating
  resolved --> investigating: reopen
```

Resolution requires a `rootCause` summary of at least 10 characters. Resolution timestamps and duration are generated in the service layer.

## Setup & Installation Instructions

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- MongoDB running locally or a MongoDB connection URI

### Fresh Clone

```bash
npm install

cp server/.env.example server/.env
cp client/.env.example client/.env
```

Windows PowerShell can copy the environment files with:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Configure `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/incidentpulse
NODE_ENV=development
```

The default client API base URL is `/api`, and Vite proxies `/api` to `http://localhost:5000`.

Seed realistic demo data:

```bash
npm run seed
```

The seed uses fixed IDs and upserts, so it is safe to rerun.

## Instructions to Run the App & Tests

Start MongoDB, then run both applications:

```bash
npm run dev
```

- Frontend: `http://localhost:5173` (Vite may automatically use another port if 5173 is occupied)
- API: `http://localhost:5000`
- Health: `http://localhost:5000/api/health`

Run only one side:

```bash
npm run dev:server
npm run dev:client
```

Run tests:

```bash
npm test --workspace server
npm run build
```

Manual browser verification is documented in [docs/manual-e2e-checklist.md](docs/manual-e2e-checklist.md).

## Screenshots & 90-Second Demo Walkthrough

Add real screenshots here after recording them:

![IncidentPulse dashboard](docs/screenshots/dashboard.png)

![Create incident modal](docs/screenshots/create-modal.png)

![Incident detail and timeline](docs/screenshots/incident-detail.png)

![Passing backend test output](docs/screenshots/passing-tests.png)

Local demo recording: [IncidentPulse 90-second walkthrough](docs/incidentpulse-demo.webm) — 91.6 seconds, 1280×720, on-screen captions (no voice track).

For external submission, upload this WebM to Loom or YouTube as unlisted, then add the hosted URL here.

See [docs/demo-walkthrough.md](docs/demo-walkthrough.md) for the 90-second shot list and script.

## AI Development Experience (Code0)

Code0 was used as a development aid across architecture, backend implementation, frontend integration, testing, and documentation. The work was reviewed and verified locally rather than accepted without validation.

Exact activity records and remaining fillable verification placeholders are maintained in [docs/code0-log.md](docs/code0-log.md).

## 3–5 Specific Tasks Where Code0 Was Used

| Task | How Code0 Helped | What I Independently Verified | Final Outcome |
|---|---|---|---|
| Architecture and data model | Planned the monorepo, Mongoose schema, indexes, seed, and configuration structure | Ran seed twice, checked health endpoint and MongoDB connection | Idempotent foundation and working database setup |
| State machine and metrics | Implemented validators, transitions, resolution fields, and aggregation | Executed `400`, `409`, `404`, resolution, timeline, metrics, and delete cases | Server-authoritative workflow and metrics |
| React UI/API integration | Built components, hooks, API client, filtering, modals, drawer, and loading states | Ran the Vite build and browser/API smoke checks | Working responsive dashboard |
| Testing and edge cases | Added integration suite and manual browser checklist | Ran Vitest/Supertest and browser workflows | 9 automated tests passing plus completed manual checklist |
| Documentation and audit | Structured README, demo, and verification documentation | Reviewed commands, routes, scripts, and repository state | Submission-ready documentation pending final audit |

## Known Limitations & Future Improvements

- No authentication or role-based access control
- Single shared workspace with no organization/team separation
- No real-time WebSocket updates; metrics and incident lists refresh after mutations or manual reload
- No email/SMS/PagerDuty alerts
- No dedicated postmortem editor or postmortem approval workflow
- Seeded metrics are demonstration data, not live production telemetry
- Future improvements: auth/RBAC, pagination cursor, WebSocket subscriptions, alert integrations, audit history, incident ownership/assignees, and incident-retention policies

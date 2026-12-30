# IncidentPulse Manual E2E Checklist

Run with MongoDB available and both app servers started:

```bash
npm run dev
npm test --workspace server
npm run build
```

Open `http://localhost:5173` (or the alternate Vite port shown in the terminal).

- [x] Seeded incidents and reliability metrics load.
- [x] Search narrows the incident table.
- [x] Status, severity, and service filters narrow the list.
- [x] Pagination advances and returns correctly.
- [x] Create modal rejects title, description, or service that is too short.
- [x] Valid incident creation adds a row and refreshes metrics.
- [x] Opening incident detail shows status, timeline, and valid actions.
- [x] A timeline update appears after it is submitted.
- [x] Editing title, description, service, or severity persists.
- [x] Resolving without `rootCause` shows a clear frontend/API error.
- [x] Resolving with at least 10 characters updates status, resolved time, and MTTR.
- [x] Reopening a resolved incident clears resolved time fields.
- [x] An invalid transition is rejected and the UI remains consistent.
- [x] Delete confirmation removes the incident after approval.
- [x] Malformed ObjectId and unknown incident requests show clear feedback.
- [x] Disconnecting or stopping the API produces a retryable React error state.

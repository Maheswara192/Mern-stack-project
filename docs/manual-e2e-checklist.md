# IncidentPulse Manual E2E Checklist

Run with MongoDB available and both app servers started:

```bash
npm run dev
npm test --workspace server
npm run build
```

Open `http://localhost:5173` (or the alternate Vite port shown in the terminal).

- [ ] Seeded incidents and reliability metrics load.
- [ ] Search narrows the incident table.
- [ ] Status, severity, and service filters narrow the list.
- [ ] Pagination advances and returns correctly.
- [ ] Create modal rejects title, description, or service that is too short.
- [ ] Valid incident creation adds a row and refreshes metrics.
- [ ] Opening incident detail shows status, timeline, and valid actions.
- [ ] A timeline update appears after it is submitted.
- [ ] Editing title, description, service, or severity persists.
- [ ] Resolving without `rootCause` shows a clear frontend/API error.
- [ ] Resolving with at least 10 characters updates status, resolved time, and MTTR.
- [ ] Reopening a resolved incident clears resolved time fields.
- [ ] An invalid transition is rejected and the UI remains consistent.
- [ ] Delete confirmation removes the incident after approval.
- [ ] Malformed ObjectId and unknown incident requests show clear feedback.
- [ ] Disconnecting or stopping the API produces a retryable React error state.

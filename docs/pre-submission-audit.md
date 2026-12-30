# IncidentPulse Pre-Submission Audit

## Repository

- [ ] `git status --short` is clean
- [ ] Commit history contains incremental conventional commits
- [ ] No `.env` or MongoDB credentials are tracked
- [ ] `.gitignore` covers dependencies, build output, local environment files, logs, and coverage
- [ ] `README.md` contains setup, architecture, demo, known limitations, and Code0 sections

## Environment

- [ ] MongoDB is running
- [ ] `server/.env` exists locally and uses a valid URI
- [ ] `client/.env` exists locally if a custom API base URL is required
- [ ] No secrets are committed

## Verification

- [ ] `npm run seed`
- [ ] `npm run dev`
- [ ] `curl http://localhost:5000/api/health`
- [ ] `npm test --workspace server`
- [ ] `npm run build`
- [ ] Manual E2E checklist passes
- [ ] Invalid transition displays `409`
- [ ] Missing root cause displays `400`
- [ ] Resolution updates MTTR

## Submission Assets

- [ ] Real dashboard screenshot
- [ ] Real create modal screenshot
- [ ] Real incident detail/timeline screenshot
- [ ] Real passing test screenshot
- [ ] 90-second demo recording uploaded as unlisted
- [ ] Demo URL inserted in README
- [ ] Code0 log placeholders completed with real prompts and verification results

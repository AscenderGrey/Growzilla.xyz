# Growzilla growth

- Current funnel: anonymous recording/upload → first usable clip → account unlock for remaining clips → second upload → paid distribution.
- Events are captured through `POST /api/events` with a bounded public vocabulary. Upload completion, processing, first clip, unlock, signup, and upgrade transitions are server-only and require the trusted event secret.
- The report endpoint (`/api/growth/report`) returns null for metrics that have no observed events and lists those fields in `unavailable`. Dropoffs are calculated only when both adjacent steps have real counts; they are never filled with estimates.
- Current hypothesis: first usable clip creates enough confidence to motivate signup and a second upload.
- Current experiment: instrument first clip, unlock, second upload, and paid-interest separately.
- Result: pending until the production content service is available and PostHog credentials are configured.
- Verification on 2026-09-07: the deployed `contentbatcher.onrender.com` service returned Render `503 Service Suspended`, so no upload, preview, claim, or completion metric is presented as a live result.
- Core follow-up: resume the ContentBatcher deployment, emit trusted completion events from the backend, then configure the PostHog Personal API key and project id for the protected growth report.

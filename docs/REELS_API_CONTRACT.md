# Luna reels integration contract

The same-origin proxy forwards `/api/reels/*` to `${CONTENTBATCHER_API_URL}/public/v1/*` and never sends `CONTENTBATCHER_SERVICE_TOKEN` to the browser. The deployed ContentBatcher public contract is:

- `POST /sessions` → sets the signed `cb_public` HttpOnly cookie and returns `{ sessionId, expiresAt }`.
- `GET /sessions` → `{ authenticated, allowance, brief }` for the current public session.
- `POST /batches` → multipart `{ file, brief }`, returning `{ batchId, status }`. The proxy streams the request; it does not buffer video in Next/OpenNext.
- `GET /batches/:id` → batch status plus `variants`; the first completed variant includes a short-lived signed `preview_url`.
- `POST /batches/:id/start` → begins transcription and selection.
- `POST /claims` with `{ email, batchId }` → queues an email claim verifier.
- `GET /claims/verify?token=…` → consumes the verifier and binds the session email.
- `GET /library` → persisted batches for the current session.

The browser-facing client normalizes `batchId`/`variants` into `id`/`clips` and rewrites `/public/v1` clip links back through the same-origin proxy. Unsupported metrics in the protected growth report are listed in `unavailable`, never estimated.

The current service accepts a streamed multipart upload through `/batches`; the client uses XHR so the UI can report real byte progress. A direct scoped object upload still needs to be added before production use of files approaching 1 GiB, because Cloudflare/request limits can apply even when the proxy does not buffer the body.

The growth report is protected by the existing signed HttpOnly admin session at `/api/growth/report`. Mutating proxy requests enforce same-origin; service credentials are server-only. PostHog capture uses the server API when configured and does not include media, transcript, or other PII.

# Architecture Documentation — Leadgpt Mini Bulk Outreach Platform

## 1. Architectural Deviation: BullMQ + Redis vs. MongoDB Polling

The original take-home specification requests a background worker that polls due `SendJob` documents directly from MongoDB. **This implementation intentionally uses BullMQ + Redis (`outreach-send-queue` and `nylas-webhook-queue`) instead of a MongoDB polling loop**, while preserving every business guarantee:

- **Why BullMQ is used**:
  - Native delayed job scheduling (`delay = max(0, dueAt - now)`) without continuous database table scans.
  - Built-in worker concurrency, exponential backoff retries (`attempts: 5`, initial `2000ms`), and `UnrecoverableError` support for permanent failures.
  - Clean separation between the Express API process (`src/server.ts`) and the independent worker process (`src/worker.ts`).
- **MongoDB remains the business source of truth**:
  - BullMQ/Redis is treated strictly as execution infrastructure.
  - Every scheduled email is persisted in MongoDB `SendJob` first (`dispatchStatus: "pending"`).

---

## 2. Outbox Dispatch & Queue Reconciliation

Because MongoDB and Redis do not share a two-phase distributed transaction:

1. Campaign activation (or step advancement) inserts `SendJob` in MongoDB with `dispatchStatus: "pending"` and a deterministic `idempotencyKey` (`campaignId:campaignProspectId:step:stepIndex`).
2. `queue-dispatcher.ts` adds the delayed BullMQ job with a deterministic `jobId = send_<sendJobId>` (avoiding colons) and updates `dispatchStatus: "dispatched"`, `status: "queued"`.
3. `queue-reconciliation.ts` runs periodically in the worker process to:
   - Dispatch any `pending` `SendJob` records missed during a Redis outage or API crash.
   - Restore `queued` `SendJob` records missing from Redis.
   - Transition expired `processing` leases (`leaseUntil < now`) to `unknown`.

---

## 3. Worker Concurrency, Leases & Provider Outcome Uncertainty

- Workers atomically claim `SendJob` documents via `findOneAndUpdate` with `status: "processing"`, `lockedBy`, `processingStartedAt`, and `leaseUntil`.
- **No false exactly-once claim**: If Nylas accepts `POST /v3/grants/{grantId}/messages/send` and the worker crashes before persisting `SentEmail` / `SendJob.status = "sent"`, blindly retrying would send a duplicate email. Expired leases transition to `status: "unknown"` for manual/controlled investigation rather than automatic re-send.

---

## 4. Daily Mailbox Quota (UTC Day Boundaries)

- `MailboxDailyQuota` enforces a unique index on `{ mailboxId, dateKey }` (`YYYY-MM-DD` in UTC).
- Before a **real** outbound send (`DRY_RUN=false`), `reserveDailyQuotaSlot` atomically increments `reservedCount` only when `reservedCount + sentCount < dailyLimit`.
- On Nylas acceptance, `confirmQuotaSent` atomically converts `reservedCount` (`-1`) into `sentCount` (`+1`).
- On known pre-send or Nylas rejection errors, `releaseQuotaReservation` decrements `reservedCount` (`-1`).
- If quota is exhausted, the job is deferred to the next UTC midnight (`00:00:05 UTC`).
- `DRY_RUN=true` operations are marked `simulated` and never consume real quota.

---

## 5. Reply Matching, In-Flight Race & Classification

1. **Webhook Idempotency**: `POST /api/v1/webhooks/nylas` validates `x-nylas-signature` against the raw request `Buffer` (`express.raw`), persists `WebhookEvent` with a unique `{ provider, providerEventKey }` index, and enqueues to `nylas-webhook-queue`.
2. **Matching**: `handleInboundMessageCreated` matches by `Mailbox` (`grantId`) -> `providerThreadId` -> `SentEmail` recipient + `Prospect.emailNormalized`. Unmatched inbound emails are stored as `unmatched` and never alter campaign state.
3. **Sequence Stopping Before Classification**: Matched `CampaignProspect` records are atomically marked `replied` (`stopReason: "prospect_reply"`), and remaining `SendJob`s are cancelled in MongoDB and removed from BullMQ **before** running `classifyReply()`. A classification failure falls back to `OTHER` and never blocks sequence stopping.
4. **In-Flight Send Race**: Workers re-check `CampaignProspect.status === "active"` immediately before calling Nylas. If a Nylas request was already submitted in-flight, it cannot be recalled, but no subsequent step will be scheduled.

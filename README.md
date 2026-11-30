# Leadgpt — Mini Bulk Outreach Platform

A production-minded, single-operator **Bulk Email Outreach & Reply Automation Platform** built with **Next.js**, **Express + TypeScript**, **MongoDB (Mongoose)**, **Redis + BullMQ**, and **Nylas API v3**.

> **End-to-End Flow:**  
> Operator Login → Connect Gmail via Nylas OAuth → Create Multi-Step Campaign → Import CSV Prospects → Activate Campaign → Schedule Delayed Jobs in BullMQ → Send Emails via Nylas → Receive Webhook Replies (`ngrok`) → Match & Stop Sequence → Classify Replies → Update Dashboard

---

## Table of Contents
1. [Architecture Overview](#1-architecture-overview)
2. [How It Works (Learning Guide)](#2-how-it-works-learning-guide)
3. [Technology Stack](#3-technology-stack)
4. [Project Structure](#4-project-structure)
5. [MongoDB Data Models](#5-mongodb-data-models)
6. [Nylas v3 & ngrok Setup](#6-nylas-v3--ngrok-setup)
7. [Environment Variables](#7-environment-variables)
8. [Running Locally](#8-running-locally)
9. [Running with Docker Compose](#9-running-with-docker-compose)
10. [API Endpoints Reference](#10-api-endpoints-reference)
11. [Testing](#11-testing)
12. [Architectural Trade-Offs & Limitations](#12-architectural-trade-offs--limitations)

---

## 1. Architecture Overview

```mermaid
flowchart LR
    UI["Next.js Frontend (proxy.js + React Query)"] -->|HttpOnly JWT + Refresh Cookies| API["Express API (server.ts)"]
    API -->|Authoritative Business State| DB[("MongoDB")]
    API -->|Outbox Dispatch + OAuth State| REDIS[("Redis")]
    REDIS -->|outreach-send-queue & nylas-webhook-queue| WORKER["Independent BullMQ Worker (worker.ts)"]
    WORKER -->|Send & Fetch Messages| NYLAS["Nylas API v3"]
    NYLAS -->|POST /api/v1/webhooks/nylas via ngrok| API
    WORKER -->|Update SendJob, Quota, Replies| DB
```

### Key Design Principles
- **MongoDB is the business source of truth**: Every scheduled email is persisted as a `SendJob` document in MongoDB *before* being dispatched to Redis/BullMQ.
- **Separate API & Worker processes**: `server.ts` handles HTTP requests; `worker.ts` executes delayed email sends and webhook jobs independently.
- **Class-Based Layered Backend**: `Routes → Controllers → Services → Repositories → Mongoose Models`.

---

## 2. How It Works (Learning Guide)

### A. Authentication & Route Protection (`proxy.js` + `auth.middleware.ts`)
- **Auto-Seeded Single Operator**: On server boot, `ensureOperatorExists()` checks MongoDB for `OPERATOR_EMAIL` and creates the operator once using `bcrypt` (cost `12`) if missing.
- **Dual-Token `HttpOnly` Cookies**:
  - `chronotask_token`: Short-lived **Access Token** (`15m`).
  - `chronotask_refresh_token`: Long-lived **Refresh Token** (`30d`).
- **Silent Refresh**: If the access token expires while the refresh token is valid, both Next.js [proxy.js](file:///d:/project/task/frontend/src/proxy.js) and Express [auth.middleware.ts](file:///d:/project/task/backend/src/middleware/auth.middleware.ts) refresh cookies automatically. Unauthenticated users visiting `/dashboard` are redirected to `/login`; already-logged-in users visiting `/login` are redirected to `/dashboard`.

### B. Nylas Hosted OAuth (`nylasOAuth.service.ts` + `oauthState.service.ts`)
1. Clicking **Connect Gmail** calls `GET /api/v1/mailboxes/nylas/connect?provider=google`.
2. Backend generates 32 random bytes (`crypto.randomBytes(32)`) and stores `{ userId, provider, returnPath }` in Redis with a 10-minute TTL.
3. User approves Gmail permissions on Nylas → Nylas redirects to `GET /api/v1/mailboxes/nylas/callback`.
4. Backend atomically consumes the state using Redis `GETDEL` (with Lua fallback), exchanges `code` at `POST /v3/connect/token`, verifies the Grant at `GET /v3/grants/{grantId}`, and upserts the `Mailbox` in MongoDB.

### C. Campaign Activation, Outbox & Delayed BullMQ Jobs
1. Activating a campaign validates ≥ 2 ordered steps, a connected valid `Mailbox`, and enrolled `CampaignProspect`s.
2. For each prospect, Step 0 creates a `SendJob` with a deterministic `idempotencyKey` (`campaignId:cpId:step:0`) and `dispatchStatus: "pending"`.
3. `queue-dispatcher.ts` enqueues a BullMQ job (`jobId: send_<sendJobId>`, `delay: max(0, dueAt - now)`) and marks `dispatchStatus: "dispatched"`.
4. `queue-reconciliation.ts` runs periodically in the worker to dispatch any missed `pending` jobs, restore `queued` jobs missing from Redis, and mark expired `processing` leases (`leaseUntil < now`) as `unknown`.

### D. Atomic Daily Quota (`quota.service.ts`)
- `MailboxDailyQuota` enforces a unique index on `{ mailboxId, dateKey }` (`YYYY-MM-DD` UTC).
- Before calling Nylas, `reserveDailyQuotaSlot()` atomically increments `reservedCount` only when `reservedCount + sentCount < dailyLimit` (default `20`).
- On Nylas acceptance, `confirmQuotaSent()` moves `-1` from `reservedCount` to `+1` in `sentCount`. On failure, `releaseQuotaReservation()` frees the slot.
- If quota is exhausted, the job is deferred to `00:00:05 UTC` the next day. `DRY_RUN=true` sends never consume real quota.

### E. Nylas Webhooks, Reply Matching & Sequence Stopping
1. **Raw Body Signature Check**: `POST /api/v1/webhooks/nylas` mounts `express.raw({ type: "application/json" })` before `express.json()` and verifies `x-nylas-signature` using `HMAC-SHA256` + `crypto.timingSafeEqual`.
2. **Idempotent Ingestion**: `WebhookEvent` deduplicates on `{ provider, providerEventKey }` and enqueues processing to `nylas-webhook-queue`.
3. **Matching & Stopping First**: `webhook.service.ts` matches by `Mailbox` (`grantId`) → `providerThreadId` → `SentEmail.to`, atomically updates `CampaignProspect` to `replied` (`stopReason: "prospect_reply"`), and cancels all remaining scheduled `SendJob`s in MongoDB and BullMQ **before** running classification.
4. **Deterministic Classification**: `ReplyClassifierService` classifies replies into `INTERESTED`, `NOT_INTERESTED`, `OOO_AUTOMATED`, or `OTHER` (falling back safely to `OTHER` on error).

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router + `proxy.js`), React 19, Tailwind CSS v4, TanStack React Query, Axios, React Hook Form, Zod, Lucide React, Sonner |
| **Backend** | Node.js 22, Express.js, TypeScript, Mongoose 8, ioredis, BullMQ 5, Helmet, Multer, `csv-parse`, `@ngrok/ngrok`, Nylas API v3 |
| **Infrastructure** | Docker, Docker Compose, MongoDB 7, Redis 7 (AOF persistence), ngrok |

---

## 4. Project Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/          # env.ts, db.ts, redis.ts, nylas.ts, bullmq.ts, ngrok.ts
│   │   ├── constants/enums/ # Shared status & classification enums
│   │   ├── controllers/     # Class-based HTTP controllers
│   │   ├── middleware/      # auth, error, rateLimit, csv upload
│   │   ├── models/          # 10 Mongoose models + index.ts
│   │   ├── queues/          # outreach-send-queue & nylas-webhook-queue
│   │   ├── repositories/    # Class-based Mongoose data access layer
│   │   ├── routes/          # Class-based Express routers (/api/v1/*)
│   │   ├── schedulers/      # queue-dispatcher.ts & queue-reconciliation.ts
│   │   ├── services/        # Class-based business logic & Nylas v3 clients
│   │   ├── types/           # TypeScript interfaces
│   │   ├── utils/           # logger, errors, csv-parser, email-template, date
│   │   ├── workers/         # email.worker.ts & webhook.worker.ts
│   │   ├── app.ts           # Express app factory
│   │   ├── server.ts        # API process entry point
│   │   └── worker.ts        # Independent BullMQ worker entry point
│   └── tests/               # 13 automated unit tests
├── frontend/
│   └── src/
│       ├── app/             # /, /login, /dashboard, /campaigns, /campaigns/[id], /inbox, /calendar, /jobs, /settings/mailboxes
│       ├── components/      # DashboardShell, Navbar, FloatingCards, LandingSections
│       ├── hooks/           # TanStack Query hooks
│       ├── lib/             # Axios client with 401 refresh interceptor
│       ├── providers/       # QueryProvider + Toaster
│       ├── services/        # Frontend API services
│       └── proxy.js         # Next.js 16 route protection & cookie refresh
├── task_assets/             # demo_prospects.csv & demo_sequence_steps.json
├── ARCHITECTURE.md
└── docker-compose.yml
```

---

## 5. MongoDB Data Models

1. `User` — Single operator account (`email`, `passwordHash` excluded from JSON).
2. `Mailbox` — Nylas OAuth Grant (`grantId`, `provider`, `emailAddressNormalized`, `status`, `grantStatus`, daily limit).
3. `Campaign` — Campaign metadata + embedded ordered `steps` array (≥ 2 steps).
4. `Prospect` — Deduplicated contacts per operator (`{ userId, emailNormalized }` unique).
5. `CampaignProspect` — Per-campaign progress (`enrolled | active | replied | completed | failed | cancelled | unsubscribed`, `stopReason`).
6. `SendJob` — Authoritative job state (`idempotencyKey`, `dispatchStatus`, `bullmqJobId`, `leaseUntil`, `deliveryMode`).
7. `SentEmail` — Outbound record with `providerMessageId` and `providerThreadId`.
8. `InboundReply` — Matched/unmatched inbound messages with `classification`.
9. `WebhookEvent` — Deduplicated Nylas webhook events (`{ provider, providerEventKey }` unique).
10. `MailboxDailyQuota` — Atomic UTC daily quota counter (`{ mailboxId, dateKey }` unique).

---

## 6. Nylas v3 & ngrok Setup

1. **Nylas Application**:
   - Create an application in the Nylas Dashboard and copy `NYLAS_CLIENT_ID` and `NYLAS_API_KEY`.
   - Enable the **Google** connector with:
     - `https://www.googleapis.com/auth/gmail.send`
     - `https://www.googleapis.com/auth/gmail.readonly`
     - `https://www.googleapis.com/auth/calendar.events.readonly`
     - `https://www.googleapis.com/auth/calendar.events`
   - Register the Hosted Auth Callback URI:
     ```text
     http://localhost:4000/api/v1/mailboxes/nylas/callback
     ```
2. **Webhook Tunnel (`ngrok`)**:
   - Set `NGROK_AUTHTOKEN` (and optionally `NGROK_DOMAIN`) in `backend/.env` so `server.ts` starts the tunnel automatically on port `4000`, **or** run `ngrok http 4000` in a terminal.
   - In Nylas Dashboard → **Webhooks**, register `https://<your-ngrok-domain>/api/v1/webhooks/nylas` for `message.created` and `grant.expired`.
   - Copy the generated webhook secret into `NYLAS_WEBHOOK_SECRET` in `backend/.env`.

---

## 7. Environment Variables

Copy `backend/.env.example` → `backend/.env` and `frontend/.env.example` → `frontend/.env.local`.

| Variable | Description |
| :--- | :--- |
| `MONGODB_URI` | MongoDB connection URI (default `mongodb://localhost:27017/chronotask`) |
| `REDIS_URL` | Redis connection URI (default `redis://127.0.0.1:6379`) |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Secrets for 15m access and 30d refresh tokens |
| `ALLOWED_OPERATOR_EMAIL` | Restricts login to the single operator email |
| `OPERATOR_EMAIL` / `OPERATOR_PASSWORD` | Auto-seeded operator credentials on server start |
| `NYLAS_API_URI` / `NYLAS_CLIENT_ID` / `NYLAS_API_KEY` | Nylas v3 region URI & server credentials |
| `NYLAS_CALLBACK_URL` / `NYLAS_WEBHOOK_SECRET` | OAuth callback URL & HMAC webhook secret |
| `NGROK_AUTHTOKEN` / `NGROK_DOMAIN` | Optional embedded ngrok tunnel configuration |
| `DRY_RUN` | `true` simulates sends without calling Nylas Send API |
| `WORKER_CONCURRENCY` / `MAX_SEND_ATTEMPTS` | BullMQ worker concurrency & max retry attempts |

---

## 8. Running Locally

```bash
# 1. Start MongoDB & Redis
docker compose up -d mongodb redis

# 2. Start Express API (auto-creates operator if not in MongoDB)
npm run dev --prefix backend

# 3. Start Independent BullMQ Worker (separate terminal)
npm run dev:worker --prefix backend

# 4. Start Next.js Frontend (separate terminal)
npm run dev --prefix frontend
```

Open `http://localhost:3000/login` (default credentials are displayed on the login page).

---

## 9. Running with Docker Compose

```bash
docker compose up --build
```
Services started: `mongodb`, `redis` (with AOF persistence), `api` (`node dist/server.js`), `worker` (`node dist/worker.js`), and `frontend`.

---

## 10. API Endpoints Reference

- **Auth**: `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`
- **Mailboxes & OAuth**: `GET /api/v1/mailboxes/nylas/connect`, `GET /api/v1/mailboxes/nylas/callback`, `GET /api/v1/mailboxes`, `GET /api/v1/mailboxes/:mailboxId`, `GET /api/v1/mailboxes/:mailboxId/status`, `DELETE /api/v1/mailboxes/:mailboxId`
- **Calendar**: `GET /api/v1/mailboxes/:mailboxId/calendars`, `GET/POST /api/v1/mailboxes/:mailboxId/events`, `GET/PUT/DELETE /api/v1/mailboxes/:mailboxId/events/:eventId`
- **Campaigns & Prospects**: `POST/GET /api/v1/campaigns`, `GET/PATCH /api/v1/campaigns/:campaignId`, `POST /api/v1/campaigns/:campaignId/activate`, `POST /api/v1/campaigns/:campaignId/prospects/import`, `GET /api/v1/campaigns/:campaignId/prospects`
- **Inbox, Dashboard & Jobs**: `GET /api/v1/inbox`, `POST /api/v1/inbox/sync`, `GET /api/v1/inbox/:replyId`, `GET /api/v1/dashboard/stats`, `GET /api/v1/jobs`, `GET /api/v1/jobs/:id`, `POST /api/v1/jobs/:id/retry`
- **Webhooks**: `GET /api/v1/webhooks/nylas` (challenge), `POST /api/v1/webhooks/nylas` (signed events)

---

## 11. Testing

```bash
npm run typecheck --prefix backend
npm run build --prefix backend
npm test --prefix backend
npm run lint --prefix frontend
```

---

## 12. Architectural Trade-Offs & Limitations

- **BullMQ vs. MongoDB Polling**: See [ARCHITECTURE.md](file:///d:/project/task/ARCHITECTURE.md) for why BullMQ + Redis with a MongoDB outbox/reconciliation layer is used instead of a MongoDB polling loop.
- **Exactly-Once Delivery**: External email APIs do not support distributed two-phase commits; ambiguous post-send crashes mark `SendJob` as `unknown` rather than blindly resending.

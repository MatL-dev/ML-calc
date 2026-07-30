# 03 — Backend REST API

## Goal

Expose calculator operations over REST inside the Dockerized backend: validate JSON, call calc, return JSON errors/results, enable CORS for the Vite origin on the host browser.

## Prerequisites

- [x] Step [02-backend-core-ops.md](02-backend-core-ops.md) complete (`B02-*`).
- `docker compose up backend` still serves `/health`.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `backend/internal/httpapi/`, possibly `cmd/server/main.go` |
| Tools | Code on host; verify with host `curl` / browser against `localhost:8081`; Go only in container |
| Order of work | DTOs → handler → route → CORS → restart Compose → manual API checks |
| Out of scope | Frontend app, automated tests (step 04), production nginx (step 10) |

**Work order**

1. Implement calculate handler and CORS.
2. `docker compose up --build backend` (or restart).
3. From **host**, curl `http://localhost:8081/api/v1/calculate`.

## Design notes

**Endpoint**

```http
POST /api/v1/calculate
Content-Type: application/json
```

**Request / success / error** — see docs [README.md](README.md) contract.

**Validation**

- Invalid JSON → 400; missing `operation`/`a` → 400; missing `b` except for `sqrt` → 400.
- Wrong method → 405.
- Domain errors (div by zero, negative sqrt, unknown op) → 400 `{ "error": "..." }`.

**CORS (dev, browser on host)**

- Allow origin: `http://localhost:5173`
- Methods: `GET, POST, OPTIONS`; headers: `Content-Type`
- Preflight `OPTIONS` → 204/200 with CORS headers

**Status policy:** 200 / 400 / 405 / 500 as locked in step 00.

**Note:** Container-to-container calls use service DNS (`http://backend:8081`); the **browser** must use `http://localhost:8081` because it runs on the host.

## Checklist

- [x] `B03-01` Add request DTO with `operation`, `a`, optional `b`.
- [x] `B03-02` Add success and error response DTOs matching the contract.
- [x] `B03-03` Implement `POST /api/v1/calculate` handler.
- [x] `B03-04` Validate JSON decode failures → 400 `{ "error": ... }`.
- [x] `B03-05` Validate missing/invalid fields (including missing `b` when required) → 400.
- [x] `B03-06` Call calc dispatcher and return `{ "result": ... }` on success.
- [x] `B03-07` Map domain errors to 400 with stable messages.
- [x] `B03-08` Register route; keep `GET /health`.
- [x] `B03-09` Add CORS for `http://localhost:5173`.
- [x] `B03-10` Reject non-POST methods on calculate with 405.
- [x] `B03-11` Restart/rebuild backend via Compose and verify from **host**: add, divide-by-zero, negative sqrt, bad JSON, missing `b`.
- [x] `B03-12` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Calculate works through the published container port.
- [x] Edge cases return 400 JSON errors.
- [x] CORS headers present for the Vite origin (OPTIONS or actual POST).
- [x] `/health` still 200 via Docker.

## Next

→ [04-backend-unit-tests.md](04-backend-unit-tests.md)

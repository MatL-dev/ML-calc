# 00 — Project foundation

## Goal

Establish monorepo conventions, **Docker-first** tooling, ports, Compose file names, and the shared API contract so all later work runs inside containers without installing Go or Node on the host.

## Prerequisites

- None (first step).
- **Host only:** Docker Engine + Docker Compose plugin (`docker compose version`), Git, a text editor. No Go/Node on the host.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | Repo root conventions; confirm `backend/`, `frontend/`, `docs/` exist |
| Order of work | Layout → Docker-first policy → image/tag choices → ports/CORS → API contract → Compose file names |
| Owners | Full-stack / project lead |
| Out of scope | Application code; full Compose services (skeleton decisions here, files created in step 01+); root README body (step 09) |

**Work order**

1. Confirm directory layout.
2. Lock “Docker-only toolchain” rule and official base images.
3. Lock Compose filenames, ports, CORS, env vars.
4. Record Go module path and frontend package name for later containerized init.

## Design notes

- **Monorepo layout**

  ```text
  ML-calc/
    backend/           # Go REST API (edited on host, built/run in containers)
    frontend/          # React + TypeScript (edited on host, built/run in containers)
    docs/              # These plans
    compose.yaml       # Dev stack (from step 01 onward)
    compose.prod.yaml  # Prod stack (step 10)
    README.md          # Created in step 09
  ```

- **Host vs container:** source lives on the host (bind-mounted); `go`, `npm`, tests, and servers run in containers.
- **Base images (locked):** `golang:1.22` (or newer patch), `node:20-bookworm` (or `node:20-alpine` if preferred — default bookworm for fewer native-module surprises).
- **Go module path:** `github.com/ml-calc/ML-calc/backend` (recorded in [DECISIONS.md](DECISIONS.md)).
- **Frontend package name:** `ml-calc-frontend`.
- **Backend listen:** `:8081` inside container; publish `8081:8081`.
- **Frontend Vite:** `--host 0.0.0.0 --port 5173`; publish `5173:5173`.
- **CORS (dev):** allow `http://localhost:5173` (browser on host talking to published backend).
- **Dev API URL (browser):** `VITE_API_BASE_URL=http://localhost:8081` (host localhost, not the Docker DNS name `backend`, because the browser is not on the Compose network).
- **API prefix:** `/api/v1`; calculate `POST /api/v1/calculate`; health `GET /health`.
- **Operations:** `add`, `subtract`, `multiply`, `divide`, `pow`, `sqrt`, `percent`.
- **Errors:** JSON `{ "error": "<message>" }`; default **400** for client/domain errors, **405** wrong method, **500** unexpected only.
- **`percent`:** `a * b / 100` (both operands required). `sqrt` unary (`a` only).

## Checklist

- [x] `PF00-01` Confirm `backend/`, `frontend/`, and `docs/` directories exist at repo root.
- [x] `PF00-02` Confirm Docker Engine + Compose work (`docker compose version`).
- [x] `PF00-03` Lock Docker-first rule: no host Go/Node required for build, run, or test.
- [x] `PF00-04` Lock base images: Go `golang:1.22+`, Node `node:20+`.
- [x] `PF00-05` Lock Compose filenames: `compose.yaml` (dev), `compose.prod.yaml` (prod, step 10).
- [x] `PF00-06` Decide and record the Go module path for `backend/go.mod`.
- [x] `PF00-07` Lock published ports: backend `8081`, frontend dev `5173`.
- [x] `PF00-08` Lock env var `VITE_API_BASE_URL=http://localhost:8081` for browser→backend in dev.
- [x] `PF00-09` Agree CORS allowlist includes `http://localhost:5173`.
- [x] `PF00-10` Confirm operation names and request/response JSON shapes (see docs [README.md](README.md)).
- [x] `PF00-11` Confirm unary vs binary rules (`sqrt` / `percent` as above).
- [x] `PF00-12` Mark Done criteria and update the master checklist in [README.md](README.md).

## Done criteria

- [x] Directory layout matches the monorepo sketch above.
- [x] Docker-first policy, images, Compose names, ports, and API shapes are written down.
- [x] Host prerequisite is only Docker (plus Git/editor) — not Go/Node.
- [x] No application source was required for this step.

## Next

→ [01-backend-scaffold.md](01-backend-scaffold.md)

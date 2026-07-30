# 01 — Backend scaffold

## Goal

Create a runnable Go module under `backend/`, a backend Docker image/service, and a minimal `GET /health` endpoint — all built and verified **via Docker Compose**, with no host Go install.

## Prerequisites

- [x] Step [00-project-foundation.md](00-project-foundation.md) complete (`PF00-*`).
- Docker Engine + Compose available on the host.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `backend/`, repo root `compose.yaml`, `backend/Dockerfile`, `.dockerignore` |
| Tools | Docker Compose; Go **inside** the `backend` service container |
| Order of work | Dockerfile → compose service → init module in container → code → `compose up` → curl health from host |
| Out of scope | Calculator math, `/api/v1/calculate`, tests, production multi-stage (step 10), frontend service (step 05) |

**Suggested layout**

```text
backend/
  Dockerfile              # dev-friendly (golang image; later multi-stage in step 10)
  .dockerignore
  go.mod
  go.sum
  cmd/server/main.go
  internal/httpapi/health.go
  internal/httpapi/router.go
compose.yaml              # backend service at minimum
```

**Work order**

1. Add `backend/Dockerfile` based on `golang:1.22` (workdir `/app`, expose 8081).
2. Add `compose.yaml` with `backend` service: build context, bind-mount `./backend:/app`, publish `8081:8081`, command e.g. `go run ./cmd/server`.
3. Create source files on the host (or `docker compose run --rm backend` to run `go mod init`).
4. Bring service up; hit `http://localhost:8081/health` from the host.

**Reference commands (host)**

```bash
docker compose run --rm backend go mod init <module-path>
docker compose up --build backend
# other terminal / browser:
curl http://localhost:8081/health
```

## Design notes

- Prefer **stdlib** `net/http` + `http.NewServeMux`.
- Keep `main` thin; listen on `:8081` or `PORT` (default `8081`).
- Health: `200` + `{"status":"ok"}`, `Content-Type: application/json`.
- Bind-mount source so edits on the host appear in the container; restart or use a simple re-run for now (Air/live-reload optional, not required).
- Module cache: optional named volume for `/go/pkg/mod` to speed rebuilds.
- Do not install Go on the host to complete this step.

## Checklist

- [x] `B01-01` Add `backend/Dockerfile` using the locked Go image; set WORKDIR and expose `8081`.
- [x] `B01-02` Add `backend/.dockerignore` (exclude coverage artifacts, binaries if any).
- [x] `B01-03` Add root `compose.yaml` with a `backend` service (build, volumes, ports, command).
- [x] `B01-04` Initialize `go.mod` **inside** the container (`docker compose run --rm backend go mod init ...`).
- [x] `B01-05` Create `cmd/server/main.go` that starts an HTTP server.
- [x] `B01-06` Create `internal/httpapi` with router + `GET /health` JSON handler.
- [x] `B01-07` Bind listen address from env `PORT` with default `8081`.
- [x] `B01-08` `docker compose up --build backend` succeeds without errors.
- [x] `B01-09` From the **host**, `GET http://localhost:8081/health` returns `200` and `{"status":"ok"}`.
- [x] `B01-10` Confirm no host `go` binary was required (only Docker).
- [x] `B01-11` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Backend service runs via Compose.
- [x] Health check works from the host browser/curl against published port `8081`.
- [x] Layout matches `cmd/` + `internal/` separation.
- [x] Go toolchain used only inside the container.

## Next

→ [02-backend-core-ops.md](02-backend-core-ops.md)

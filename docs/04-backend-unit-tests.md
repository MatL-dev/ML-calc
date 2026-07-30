# 04 — Backend unit tests

## Goal

Add Go unit tests for calc + HTTP handlers and generate coverage **inside the backend container** (no host Go).

## Prerequisites

- [x] Step [03-backend-rest-api.md](03-backend-rest-api.md) complete (`B03-*`).

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `backend/internal/calc/*_test.go`, `backend/internal/httpapi/*_test.go` |
| Tools | `go test` via `docker compose run --rm backend ...` |
| Order of work | Write tests on host → run tests in container → write coverage to bind-mounted path |
| Out of scope | Frontend tests; live HTTP to the running server (use `httptest`) |

**Commands (host → container)**

```bash
docker compose run --rm backend go test ./...
docker compose run --rm backend sh -c "go test ./... -coverprofile=coverage.out && go tool cover -func=coverage.out"
```

Because `./backend` is bind-mounted, `coverage.out` / `coverage.html` appear under `backend/` on the host. Gitignore them.

**Coverage note (recorded):** total ~70.8% statements; `internal/calc` 100%; `internal/httpapi` ~86.4% (main untested by design).

## Design notes

**Calc — minimum**

- Happy path for all seven ops; div-by-zero; negative sqrt; unknown op.

**HTTP — minimum**

- 200 calculate; 400 bad JSON; 400 missing `b`; 400 domain error body; 405 wrong method; 200 health.

Use `httptest` — no need for `compose up` during unit tests.

## Checklist

- [x] `B04-01` Table-driven tests for all seven calc happy paths.
- [x] `B04-02` Tests for division by zero and negative sqrt.
- [x] `B04-03` Test for unknown operation error.
- [x] `B04-04` HTTP test for successful calculate.
- [x] `B04-05` HTTP test for invalid JSON → 400.
- [x] `B04-06` HTTP test for missing operand → 400.
- [x] `B04-07` HTTP test for domain error → 400 `{ "error": ... }`.
- [x] `B04-08` HTTP test for `GET /health` → 200.
- [x] `B04-09` Run `docker compose run --rm backend go test ./...` — all pass.
- [x] `B04-10` Generate `coverage.out` (and optional HTML) **via Compose**.
- [x] `B04-11` Gitignore `coverage.out` / `coverage.html`.
- [x] `B04-12` Record approximate coverage % for step 11 / README.
- [x] `B04-13` Confirm tests did not require host-installed Go.
- [x] `B04-14` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] All backend tests pass in Docker.
- [x] Coverage artifacts regenerable via documented Compose commands.
- [x] Failure modes covered, not only happy paths.

## Next

→ [05-frontend-scaffold.md](05-frontend-scaffold.md)

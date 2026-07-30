# 11 — Coverage & acceptance

## Goal

Close the project against the deliverables: functionality, tests, docs, coverage reports, and **required** Docker (dev + prod) — all verified without host Go/Node — then complete the master checklist.

## Prerequisites

- [x] Steps [00](00-project-foundation.md)–[10](10-docker-fullstack.md) complete.
- Docker Engine + Compose on the host.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | Coverage artifacts via bind mounts; README tweaks if commands drifted; `docs/README.md` master checklist |
| Order of work | Regen coverage in containers → smoke dev stack → smoke prod stack → deliverables gate |
| Out of scope | New features beyond requirements |

**Coverage note (acceptance):** backend total ~70.8% (calc 100%, httpapi ~86%); frontend ~84% statements.

**Coverage regeneration (Docker only)**

```bash
# Backend
docker compose run --rm backend go test ./... -coverprofile=coverage.out
docker compose -f compose.yaml run --rm --no-deps --entrypoint /bin/sh backend -c "go tool cover -func=coverage.out"

# Frontend
docker compose run --rm --no-deps frontend npm test
docker compose run --rm --no-deps frontend npm run test:coverage
```

## Design notes

**Acceptance maps to requirements**

| Requirement | Evidence |
|-------------|----------|
| Basic + advanced ops | Manual/UI or API via Compose |
| React UI validation & errors | Steps 06–07 |
| Responsive basic mobile | Step 06 |
| Go REST + JSON + edge cases | Steps 02–03 |
| Unit tests both layers | Steps 04, 08 **in Docker** |
| README setup, API, design | Step 09 (Docker-first) |
| Coverage report | This step via Compose |
| Docker full-stack | Dev from 00/01; prod from 10 — **required**, not optional |

## Checklist

### Functional smoke (dev Compose)

- [x] `A11-01` `docker compose up --build` — backend `/health` OK on host port.
- [x] `A11-02` Verify `add`, `subtract`, `multiply`, `divide` via API or UI.
- [x] `A11-03` Verify `pow`, `sqrt`, `percent` via API or UI.
- [x] `A11-04` Division by zero → clear error (API and UI).
- [x] `A11-05` Negative sqrt → clear error.
- [x] `A11-06` Invalid/missing input rejected (API and UI).

### Tests & coverage (in containers)

- [x] `A11-07` `docker compose run --rm backend go test ./...` — all pass.
- [x] `A11-08` Generate backend coverage in Docker; record summary %.
- [x] `A11-09` `docker compose run --rm frontend npm test` — all pass.
- [x] `A11-10` Generate frontend coverage in Docker; record summary %.
- [x] `A11-11` README documents Compose-based test/coverage commands.

### Documentation & packaging

- [x] `A11-12` Root README is Docker-first (no required host Go/Node).
- [x] `A11-13` Dev `compose.yaml` and prod `compose.prod.yaml` both work.
- [x] `A11-14` `docker compose -f compose.prod.yaml up --build` — UI calculation succeeds.
- [x] `A11-15` Repo contains `frontend/`, `backend/`, `docs/`, and Compose files.

### Plans hygiene

- [x] `A11-16` Mark completed items in each executed step file (`[x]`).
- [x] `A11-17` Mark all items on the master checklist in [README.md](README.md).
- [x] `A11-18` Final sign-off: deliverables gate below all checked.

## Done criteria — deliverables gate

- [x] Git repository with frontend and backend code.
- [x] README with Docker setup, API examples, and design decisions.
- [x] Unit tests for both layers with regenerable coverage **via Docker**.
- [x] Dev and production Compose packaging present and verified.
- [x] No host Go/Node install required to develop, test, or run.
- [x] This acceptance checklist completed.

## Next

None — project plans complete. For future work, add new numbered docs plans rather than overloading this file.

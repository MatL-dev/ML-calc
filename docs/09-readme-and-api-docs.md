# 09 — README & API documentation

## Goal

Write the root `README.md` so a new contributor can run, test, and understand the app using **Docker only** — plus API examples and design rationale.

## Prerequisites

- [x] Steps 01–08 substantially complete so Compose commands and examples match reality.
- Dev `compose.yaml` already runs the stack; production Compose may still be step 10.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | Root `README.md` (prefer single README) |
| Order of work | Overview → Docker prerequisites → compose up → API → design → test-via-Docker → link docs |
| Out of scope | New features; rewriting plans |

**Recommended README sections**

1. Title & description  
2. Features / operations  
3. Repo layout  
4. Prerequisites (**Docker only** — explicitly “no local Go/Node required”)  
5. Quick start: `docker compose up --build`  
6. Service ports & env (`VITE_API_BASE_URL`)  
7. API reference + curl examples against `localhost:8081`  
8. Design decisions (Docker-first, pure calc package, REST/errors, browser vs Compose DNS)  
9. Tests & coverage **via Compose**  
10. Production packaging pointer (step 10 / `compose.prod.yaml`)  
11. Link to `docs/` plans  

## Design notes

- Primary path is Docker; do not document host `go run` / host `npm` as required.
- Optional “advanced: tools on host” note is allowed but must stay secondary.
- Include curl examples: `add` success, divide-by-zero, `sqrt`.
- Explain why dev uses `http://localhost:8081` from the browser.

## Checklist

- [x] `D09-01` Create root `README.md` with project overview.
- [x] `D09-02` Document supported operations (basic + pow/sqrt/percent).
- [x] `D09-03` Document repo layout (`backend/`, `frontend/`, `docs/`, Compose files).
- [x] `D09-04` Document prerequisites: Docker Engine + Compose only (no host Go/Node).
- [x] `D09-05` Document `docker compose up --build` for the full **dev** stack.
- [x] `D09-06` Document ports, CORS origin, and `VITE_API_BASE_URL` for browser→backend.
- [x] `D09-07` Document API: endpoint, JSON shapes, status codes.
- [x] `D09-08` Provide curl examples for success and error cases against published backend port.
- [x] `D09-09` Design-rationale section (Docker-first, architecture, errors, localhost vs service DNS).
- [x] `D09-10` Document backend/frontend tests and coverage **via** `docker compose run ...`.
- [x] `D09-11` Link to `docs/README.md` and mention production Compose in step 10.
- [x] `D09-12` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] A contributor with only Docker can run the stack from the README.
- [x] API examples match the implemented contract.
- [x] Design decisions include the Docker-first choice.

## Next

→ [10-docker-fullstack.md](10-docker-fullstack.md)

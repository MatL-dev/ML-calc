# 05 — Frontend scaffold

## Goal

Scaffold a React + TypeScript (Vite) app under `frontend/` and run the Vite dev server as a **Compose service**, with no host Node/npm install.

## Prerequisites

- [x] Step [04-backend-unit-tests.md](04-backend-unit-tests.md) complete preferred; **minimum:** steps 00–03.
- Docker Compose available; backend service already defined in `compose.yaml`.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `frontend/`, `frontend/Dockerfile`, `compose.yaml` (add `frontend` service), `.dockerignore` |
| Tools | Node/npm **inside** `frontend` container; Vite with `--host 0.0.0.0` |
| Order of work | Dockerfile → compose service → scaffold via `compose run` → env → `compose up` → open host `:5173` |
| Out of scope | Full calculator UI (06), API client (07), unit tests (08), production nginx (10) |

**Work order**

1. Add `frontend/Dockerfile` (`node:20`, WORKDIR `/app`).
2. Extend `compose.yaml` with `frontend`: build, bind-mount `./frontend:/app`, publish `5173:5173`, command `npm run dev -- --host 0.0.0.0 --port 5173`.
3. Scaffold with containerized tooling, e.g.:

   ```bash
   docker compose run --rm frontend npm create vite@latest . -- --template react-ts
   docker compose run --rm frontend npm install
   ```

4. Add env example; set `VITE_API_BASE_URL=http://localhost:8081`.
5. `docker compose up --build` and open `http://localhost:5173`.

**Volume tip:** use a named volume for `node_modules` if bind-mount overwrites container modules on Windows/macOS.

## Design notes

- Package name: `ml-calc-frontend`.
- Browser uses host localhost for API (`VITE_API_BASE_URL=http://localhost:8081`), not Docker DNS `backend`.
- Vite must listen on `0.0.0.0` or the published port will not accept host connections.
- No React Router required.
- Do not require host Node to complete this step.

## Checklist

- [x] `F05-01` Add `frontend/Dockerfile` from locked Node image.
- [x] `F05-02` Add `frontend/.dockerignore` (`node_modules`, `dist`, coverage, `.env` if desired).
- [x] `F05-03` Add `frontend` service to `compose.yaml` (ports, volumes, dev command with `--host`).
- [x] `F05-04` Scaffold Vite + React + TS **via** `docker compose run --rm frontend ...`.
- [x] `F05-05` Install dependencies **via** Compose (`npm install` in container).
- [x] `F05-06` Set package name to `ml-calc-frontend` (or document chosen name).
- [x] `F05-07` Remove default Vite demo cruft down to a clean shell.
- [x] `F05-08` Add `.env.example` with `VITE_API_BASE_URL=http://localhost:8081`.
- [x] `F05-09` Ensure `.gitignore` covers `node_modules/`, `dist/`, `.env`, coverage.
- [x] `F05-10` Render a minimal App placeholder (e.g. “ML-calc”).
- [x] `F05-11` `docker compose up --build` serves UI at `http://localhost:5173` from the host browser.
- [x] `F05-12` Confirm no host Node/npm was required.
- [x] `F05-13` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Frontend dev server runs as a Compose service.
- [x] App loads in the host browser on port `5173`.
- [x] API base URL env pattern is in place for step 07.
- [x] Toolchain is container-only.

## Next

→ [06-frontend-ui-validation.md](06-frontend-ui-validation.md)

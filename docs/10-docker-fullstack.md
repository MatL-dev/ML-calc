# 10 — Production Docker packaging

## Goal

Harden containerization for **production-like** deployment: multi-stage images, small runtimes, nginx serving the SPA and proxying API — while keeping the existing **dev** `compose.yaml` as the day-to-day workflow. This step is required packaging, not “introduce Docker” (Docker was required from step 00).

## Prerequisites

- [x] Steps 01–08 complete (dev Compose stack works).
- [x] Step [09-readme-and-api-docs.md](09-readme-and-api-docs.md) ideally done so README can document prod commands.
- Docker Engine + Compose on the host.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `backend/Dockerfile` (multi-stage), `frontend/Dockerfile` (multi-stage), `frontend/nginx.conf`, `compose.prod.yaml`, `.dockerignore` tweaks, root README |
| Order of work | Backend prod stage → frontend build+nginx → prod compose → verify → README |
| Out of scope | Kubernetes, cloud TLS, replacing the dev Compose workflow |

**Locked production approach**

1. **Backend:** multi-stage build → static binary in `gcr.io/distroless/static` or `alpine`; expose `8081`.
2. **Frontend:** `npm run build` in Node stage → nginx stage serves `dist/`.
3. **nginx** proxies `/api/` and `/health` to `backend:8081` (same-origin in the browser).
4. **`compose.prod.yaml`** defines `backend` + `frontend` without bind mounts for source.
5. Production UI uses relative API paths (empty or `/` base) — **not** `localhost:8081`.

**Commands (host)**

```bash
docker compose -f compose.prod.yaml up --build
```

**Work order**

1. Extend Dockerfiles with `target` stages (`dev` vs `prod`) or separate prod stages clearly.
2. Add nginx config with reverse proxy.
3. Add `compose.prod.yaml`.
4. Smoke-test UI calculation through published frontend port.
5. Update root README with prod vs dev Compose.

## Design notes

- Dev stack (`compose.yaml`) stays bind-mounted + Vite + CORS + `VITE_API_BASE_URL=http://localhost:8081`.
- Prod stack prefers same-origin proxy so the browser never needs the backend host port exposed (optional to still publish `8081` for debugging).
- Healthcheck on backend container recommended.
- No secrets expected.

## Checklist

- [x] `DK10-01` Multi-stage **production** backend image (compiled binary, minimal runtime).
- [x] `DK10-02` Ensure prod backend serves `/health` and `/api/v1/calculate` in the container.
- [x] `DK10-03` Multi-stage **production** frontend image: build Vite app, serve with nginx.
- [x] `DK10-04` nginx proxies `/api/` and `/health` to the backend service name.
- [x] `DK10-05` Add `compose.prod.yaml` wiring frontend + backend without dev bind mounts.
- [x] `DK10-06` Configure production frontend to call API via relative/same-origin paths.
- [x] `DK10-07` `docker compose -f compose.prod.yaml up --build` — verify health + one UI calculation.
- [x] `DK10-08` Document **dev vs prod** Compose commands in root `README.md`.
- [x] `DK10-09` Ensure `.dockerignore` files keep prod builds lean.
- [x] `DK10-10` Keep `compose.yaml` dev workflow intact (do not break steps 01–08 flow).
- [x] `DK10-11` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Production Compose brings up both services without host Go/Node.
- [x] User can calculate through the production frontend URL.
- [x] README documents both `compose.yaml` (dev) and `compose.prod.yaml` (prod).
- [x] Dev Docker workflow from earlier steps still works.

## Next

→ [11-coverage-and-acceptance.md](11-coverage-and-acceptance.md)

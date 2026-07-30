# ML-calc — Step-by-Step Plans

Use this folder to build the full-stack calculator in order. Each numbered plan is a self-contained work package with logistics and a checklist. **Do not skip prerequisites** unless a plan explicitly allows it.

## What you are building

- **Frontend:** React + TypeScript (`frontend/`), developed and run in Docker
- **Backend:** Go REST API (`backend/`), developed and run in Docker
- **Ops:** add, subtract, multiply, divide, exponentiation (`pow`), square root (`sqrt`), percentage (`percent`)
- **Containerization:** Docker Compose from step 00 onward — no local Go or Node install required
- **Docs:** root README (step 09), production Compose hardening (step 10), acceptance gate (step 11)
- **Phase 5 (complete):** classic calculator UI + general arithmetic expressions (`docs/12`–`16`)
- **Phase 6 (complete):** input state rules — op sequencing, paren gating for `=` (`docs/17`–`18`)

This folder contains **plans only**. Implementation happens when you execute each plan’s checklist.

## Docker-first rule (locked)

| On the host | Inside containers |
|-------------|-------------------|
| Docker Engine + Compose plugin | Go toolchain, Node/npm, Vitest, builds, tests |
| Git + editor | App runtime (dev and prod) |
| Browser hitting published ports | All language SDKs and package managers |

**Do not** require installing Go or Node on the host. Prefer:

```bash
docker compose up --build
docker compose run --rm backend <go command>
docker compose run --rm frontend <npm command>
```

## How to use these plans

1. Start at [00-project-foundation.md](00-project-foundation.md) and proceed in numeric order.
2. For each plan, read **Goal → Prerequisites → Logistics → Design notes**, then work the **Checklist**.
3. Mark items done by changing `- [ ]` to `- [x]` (keep the unique ID, e.g. `PF00-01`).
4. Confirm **Done criteria** before moving to **Next**.
5. Track overall progress on the master checklist below.

## Progress legend

| Mark | Meaning |
|------|---------|
| `- [ ]` | Not started |
| `- [x]` | Done |
| Unique ID (e.g. `B03-02`) | Stable handle for discussion, reviews, and partial progress |

Checklist ID prefixes by step:

| Prefix | Step |
|--------|------|
| `PF00` | 00 Project foundation |
| `B01` | 01 Backend scaffold |
| `B02` | 02 Backend core ops |
| `B03` | 03 Backend REST API |
| `B04` | 04 Backend unit tests |
| `F05` | 05 Frontend scaffold |
| `F06` | 06 Frontend UI & validation |
| `F07` | 07 Frontend API integration |
| `F08` | 08 Frontend unit tests |
| `D09` | 09 README & API docs |
| `DK10` | 10 Production Docker packaging |
| `A11` | 11 Coverage & acceptance |
| `E12` | 12 Expression engine |
| `E13` | 13 Expression REST API |
| `U14` | 14 Classic calculator UI |
| `W15` | 15 Wire UI to expression API |
| `T16` | 16 Expression tests & docs |
| `R17` | 17 Input rules engine |
| `R18` | 18 Wire input rules into UI |

## Master checklist

- [x] [00 — Project foundation](00-project-foundation.md)
- [x] [01 — Backend scaffold](01-backend-scaffold.md)
- [x] [02 — Backend core operations](02-backend-core-ops.md)
- [x] [03 — Backend REST API](03-backend-rest-api.md)
- [x] [04 — Backend unit tests](04-backend-unit-tests.md)
- [x] [05 — Frontend scaffold](05-frontend-scaffold.md)
- [x] [06 — Frontend UI & validation](06-frontend-ui-validation.md)
- [x] [07 — Frontend API integration](07-frontend-api-integration.md)
- [x] [08 — Frontend unit tests](08-frontend-unit-tests.md)
- [x] [09 — README & API documentation](09-readme-and-api-docs.md)
- [x] [10 — Production Docker packaging](10-docker-fullstack.md)
- [x] [11 — Coverage & acceptance](11-coverage-and-acceptance.md)
- [x] [12 — Expression engine](12-expression-engine.md)
- [x] [13 — Expression REST API](13-expression-api.md)
- [x] [14 — Classic calculator UI](14-calculator-ui.md)
- [x] [15 — Wire UI to expression API](15-expression-ui-wiring.md)
- [x] [16 — Expression tests & docs](16-expression-tests-docs.md)
- [x] [17 — Input rules engine](17-input-rules-engine.md)
- [x] [18 — Wire input rules into UI](18-input-rules-ui.md)

## Recommended order

```text
00 → … → 16 → 17 → 18
```

Steps **00–16** are complete. Steps **17–18** add keypad/input state rules (no op-after-op; `=` blocked on mismatched parentheses).

## Shared API contract (reference)

Locked for later implementation (details refined in steps 00 and 03):

```http
POST /api/v1/calculate
Content-Type: application/json

{ "operation": "add" | "subtract" | "multiply" | "divide" | "pow" | "sqrt" | "percent", "a": number, "b": number? }
```

Success:

```json
{ "result": 42 }
```

Error:

```json
{ "error": "division by zero" }
```

- Unary ops (`sqrt`): require `a`; `b` omitted or ignored.
- Binary ops: require both `a` and `b`.
- Health: `GET /health` → `{ "status": "ok" }`.

### Expression API (steps 12–16)

```http
POST /api/v1/evaluate
Content-Type: application/json

{ "expression": "(2+3)*4^2" }
```

Success: `{ "result": 80, "expression": "(2+3)*4^2" }` (echo optional).  
Errors: `400` `{ "error": "..." }` for syntax/domain issues.  
Grammar: arithmetic `+ - * / ^`, unary minus, `()`, `sqrt(...)`, trailing `%` (see [12-expression-engine.md](12-expression-engine.md)).

## Ports & Compose defaults

| Service | Container / publish | Browser URL |
|---------|---------------------|-------------|
| Backend (dev) | container `:8081` → host `8081` | `http://localhost:8081` |
| Frontend Vite (dev) | container `:5173` → host `5173` | `http://localhost:5173` |
| Frontend (prod, step 10) | nginx `:80` → host `8088` (or `80`) | via Compose publish |
| API base URL (dev, browser) | — | `VITE_API_BASE_URL=http://localhost:8081` |
| API base URL (prod via nginx proxy) | — | relative `/api` (same origin) |

Compose project files (locked names):

| File | Role |
|------|------|
| `compose.yaml` | Dev stack (bind mounts, hot reload / `go run`, Vite) |
| `compose.prod.yaml` | Production stack (built images, nginx) — step 10 |
| `backend/Dockerfile` | Backend image (dev target early; multi-stage prod in step 10) |
| `frontend/Dockerfile` | Frontend image (dev target early; multi-stage prod in step 10) |

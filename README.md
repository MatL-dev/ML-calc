# ML-calc

Full-stack **Calculator**: React + TypeScript UI and a Go REST API service. **Docker-first** — no local Go or Node install required.

Repo: [github.com/MatL-dev/ML-calc](https://github.com/MatL-dev/ML-calc)

Architecture: one Go API process (the assignment’s “backend microservice”) plus one React SPA — not a multi-service mesh. That keeps the domain small, deployable, and easy to test.

AI tooling prompts used during development: [PROMPTS.md](PROMPTS.md).

## Quick start (recommended)

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose).

```bash
git clone https://github.com/MatL-dev/ML-calc.git
cd ML-calc
docker compose -f compose.prod.yaml up --build
```

Open **http://localhost:8088**

Stop:

```bash
docker compose -f compose.prod.yaml down
```

You do **not** need to download Docker image files — Compose builds them from the Dockerfiles in this repo.

## What you get

Classic keypad calculator with an expression line:

- Keypad and **keyboard** input (`0–9`, `+ - * / ^ ( ) % .`, Enter `=`, Escape clear, Backspace)
- Operators shown as × ÷ − √ in the display
- After `=`, the formula clears and the result stays on the output line
  - Next digit / `(` / `√` / `.` starts a **new** expression
  - Next operator continues from the result (e.g. `1+2=` then `+5` → `3+5`)
- Input rules block illegal sequences (op-after-op, unbalanced `=`, etc.)

### Supported formulas

| Feature | Examples |
|---------|----------|
| `+` `-` `*` `/` | `2+3*4` → `14` |
| Power `^` (right-associative) | `2^3^2` → `512` |
| Parentheses, unary minus | `(2+3)*4`, `2*-3` |
| Square root | `sqrt(16)` |
| Percent | `200*50%` → `100` |

Primary API: `POST /api/v1/evaluate` with `{ "expression": "..." }`.

## Development stack

Hot-reload Vite UI + Go API:

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend (Vite) | http://localhost:5173 |
| Backend API | http://localhost:8081 |
| Health | http://localhost:8081/health |

- Dev browser calls `VITE_API_BASE_URL=http://localhost:8081` (host port, not Compose DNS `backend`).
- CORS allows `http://localhost:5173`.
- Prod (`compose.prod.yaml`) serves the SPA on **8088** and nginx proxies `/api` and `/health` (same-origin; no `localhost:8081` in the browser).

```bash
docker compose down
```

## Repository layout

```text
ML-calc/
  backend/           # Go REST API + expression engine
  frontend/          # React + TypeScript calculator UI
  test/              # API edge-case scripts + manual checklist
  docs/              # Step-by-step build plans
  compose.yaml       # Development stack
  compose.prod.yaml  # Production-like stack (nginx + compiled backend)
```

## API

### Evaluate expression (primary)

`POST /api/v1/evaluate`  
`Content-Type: application/json`

```json
{ "expression": "(2+3)*4" }
```

Success (`200`):

```json
{ "result": 20, "expression": "(2+3)*4" }
```

Error (`400`):

```json
{ "error": "division by zero" }
```

```bash
curl -s -X POST http://localhost:8081/api/v1/evaluate \
  -H "Content-Type: application/json" \
  -d "{\"expression\":\"(2+3)*4^2\"}"

curl -s -X POST http://localhost:8081/api/v1/evaluate \
  -H "Content-Type: application/json" \
  -d "{\"expression\":\"1/0\"}"
```

Against the prod stack, use port **8088** (nginx proxy) instead of `8081`.

### Legacy calculate

`POST /api/v1/calculate`

```json
{ "operation": "add", "a": 2, "b": 3 }
```

| Operation | API name | Notes |
|-----------|----------|--------|
| Addition | `add` | `a + b` |
| Subtraction | `subtract` | `a - b` |
| Multiplication | `multiply` | `a * b` |
| Division | `divide` | error if `b == 0` |
| Exponentiation | `pow` | `a ** b` |
| Square root | `sqrt` | unary (`a` only); error if `a < 0` |
| Percentage | `percent` | `a * b / 100` |

| Status | When |
|--------|------|
| 200 | Success |
| 400 | Invalid JSON, missing fields, unknown op, domain/syntax errors |
| 405 | Wrong HTTP method |
| 500 | Unexpected server failure |

### Health

`GET /health` → `{ "status": "ok" }`

## Tests

```bash
# Backend
docker compose run --rm backend go test ./...
docker compose run --rm --no-deps --entrypoint /bin/sh backend -c "go test ./... -coverprofile=coverage.out && go tool cover -func=coverage.out"

# Frontend
docker compose run --rm --no-deps frontend npm test
docker compose run --rm --no-deps frontend npm run test:coverage

# API edge cases (stack must be running)
# PowerShell:
.\test\api-edge-cases.ps1
# Bash:
./test/api-edge-cases.sh
```

### Coverage summary (latest local run)

| Layer | Approx. statement coverage | Notes |
|-------|----------------------------|--------|
| Backend (`go test ./... -cover`) | **~79%** overall | `internal/calc` 100%; `expr` ~82%; `httpapi` ~87%; `cmd/server` untested bootstrap |
| Frontend (`npm run test:coverage`) | **~81%** statements | Core libs and Calculator/Keypad/Display covered; `App.tsx` / `main.tsx` are thin entrypoints |

Regenerate the numbers with the commands above. Browser manual checklist: [`test/MANUAL-CHECKLIST.md`](test/MANUAL-CHECKLIST.md).

## Design notes

- **Single API service:** Separate backend container/process from the UI (microservice-style boundary), intentionally one service for this domain.
- **Docker-first:** Go and Node toolchains run only in containers.
- **Expression engine:** `backend/internal/expr` (pure package, no HTTP).
- **UI rules:** `frontend/src/lib/expressionRules.ts` gates keypad/keyboard input.
- **Errors:** Client and domain/syntax failures return HTTP 400 with a stable message string.

Step-by-step build history: [docs/README.md](docs/README.md).

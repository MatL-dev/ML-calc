# ML-calc

Full-stack calculator: React + TypeScript frontend and Go REST API. **Docker-first** — develop, test, and run without installing Go or Node on the host.

The UI is a classic keypad calculator. Enter any supported arithmetic **formula** (or build it with keys); the backend evaluates the expression.

## Features

### Expression formulas (`POST /api/v1/evaluate`)

Supports:

- Operators: `+` `-` `*` `/` `^` (power, right-associative)
- Unary minus, parentheses, decimals
- `sqrt(...)`, trailing `%` (divide by 100)
- Precedence: `sqrt` / unary → `^` → `*` `/` → `+` `-`

Examples: `(2+3)*4`, `2^3^2`, `sqrt(81)`, `200*50%`

### Legacy operations (`POST /api/v1/calculate`)

| Operation | API name | Notes |
|-----------|----------|--------|
| Addition | `add` | `a + b` |
| Subtraction | `subtract` | `a - b` |
| Multiplication | `multiply` | `a * b` |
| Division | `divide` | error if `b == 0` |
| Exponentiation | `pow` | `a ** b` |
| Square root | `sqrt` | unary (`a` only); error if `a < 0` |
| Percentage | `percent` | `a * b / 100` |

## Repository layout

```text
ML-calc/
  backend/           # Go REST API (+ expression engine)
  frontend/          # React + TypeScript calculator UI
  docs/              # Step-by-step build plans
  compose.yaml       # Development stack
  compose.prod.yaml  # Production-like stack (nginx + compiled backend)
```

## Prerequisites

- Docker Engine
- Docker Compose plugin (`docker compose version`)

No local Go or Node install is required.

## Quick start (development)

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend (Vite) | http://localhost:5173 |
| Backend API | http://localhost:8081 |
| Health | http://localhost:8081/health |

Environment (dev):

- `VITE_API_BASE_URL=http://localhost:8081` — browser calls the **host**-published backend port (not the Compose DNS name `backend`).
- CORS allows `http://localhost:5173`.

Stop:

```bash
docker compose down
```

## Production-like stack

Builds a static SPA behind nginx (proxies `/api` and `/health` to the backend) and a compiled Go binary:

```bash
docker compose -f compose.prod.yaml up --build
```

Open http://localhost:8088 — the UI uses same-origin relative API paths (no `localhost:8081` in the browser).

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

curl -s -X POST http://localhost:8081/api/v1/evaluate \
  -H "Content-Type: application/json" \
  -d "{\"expression\":\"sqrt(16)\"}"
```

### Legacy calculate

`POST /api/v1/calculate`

```json
{ "operation": "add", "a": 2, "b": 3 }
```

| Status | When |
|--------|------|
| 200 | Success |
| 400 | Invalid JSON, missing fields, unknown op, domain/syntax errors |
| 405 | Wrong HTTP method |
| 500 | Unexpected server failure |

## Design decisions

- **Docker-first:** Go and Node toolchains run only in containers; the host needs Docker.
- **Expression engine:** Formulas are parsed/evaluated in `backend/internal/expr` (pure package, no HTTP).
- **Classic UI:** Keypad + editable expression line; `=` calls `/api/v1/evaluate`.
- **Browser vs Compose DNS:** In development the browser must call `http://localhost:8081`. Production nginx proxies relative `/api/...`.
- **Errors:** Client and domain/syntax failures return HTTP 400 with a stable message string.

## Tests and coverage

```bash
# Backend
docker compose run --rm backend go test ./...
docker compose run --rm --no-deps --entrypoint /bin/sh backend -c "go test ./... -coverprofile=coverage.out && go tool cover -func=coverage.out"

# Frontend
docker compose run --rm --no-deps frontend npm test
docker compose run --rm --no-deps frontend npm run test:coverage
```

API edge-case scripts and a browser manual checklist live in [`test/`](test/README.md).

## Build plans

Step-by-step checklists live in [docs/README.md](docs/README.md).

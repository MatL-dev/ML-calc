# ML-calc — locked decisions (step 00)

Recorded so later steps use consistent names without re-deciding.

| Decision | Value |
|----------|-------|
| Go module path | `github.com/ml-calc/ML-calc/backend` |
| Frontend package | `ml-calc-frontend` |
| Base images | `golang:1.22`, `node:20-bookworm` |
| Dev Compose | `compose.yaml` |
| Prod Compose | `compose.prod.yaml` (step 10) |
| Backend port | `8081` |
| Frontend Vite port | `5173` |
| `VITE_API_BASE_URL` (dev) | `http://localhost:8081` |
| CORS origin (dev) | `http://localhost:5173` |

Host tooling: Docker Engine + Compose only (no local Go/Node required).

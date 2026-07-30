# 02 — Backend core operations

## Goal

Implement a pure, testable calculator service in Go (no HTTP) that performs all required operations and returns clear domain errors — developed on the host, compiled/checked **inside the backend container**.

## Prerequisites

- [x] Step [01-backend-scaffold.md](01-backend-scaffold.md) complete (`B01-*`).
- Backend Compose service exists and `/health` works via Docker.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `backend/internal/calc/` (or `calculator`) |
| Tools | Editor on host; `docker compose run/exec` for any `go` commands |
| Order of work | Types/errors → binary ops → unary ops → edge cases → exported dispatcher |
| Out of scope | REST handlers, JSON binding, CORS, unit test files (step 04), Compose file changes (unless restart needed) |

**Suggested layout**

```text
backend/internal/calc/
  calc.go
  errors.go
  ops.go           # optional
```

**Work order**

1. Add calc package files on the host (bind-mounted into the container).
2. Restart or rely on next `go run` to pick up changes.
3. Optionally smoke-check compile: `docker compose run --rm backend go build ./...`.

## Design notes

| Operation | Formula / rule | Arity |
|-----------|----------------|-------|
| `add` | `a + b` | binary |
| `subtract` | `a - b` | binary |
| `multiply` | `a * b` | binary |
| `divide` | `a / b`; error if `b == 0` | binary |
| `pow` | `math.Pow(a, b)` | binary |
| `sqrt` | `math.Sqrt(a)`; error if `a < 0` | unary (`b` ignored) |
| `percent` | `a * b / 100` | binary |

- Use sentinel/typed errors (`ErrDivisionByZero`, `ErrNegativeSqrt`, `ErrUnknownOperation`, …).
- Pure functions only: no `net/http`, no globals.
- Non-finite `pow` results: return the float64; document later. Unknown ops always error.

## Checklist

- [x] `B02-01` Create `internal/calc` (or `internal/calculator`) package under `backend/`.
- [x] `B02-02` Define operation name constants matching step 00 enum.
- [x] `B02-03` Implement `add`, `subtract`, `multiply`, `divide`.
- [x] `B02-04` Reject division by zero with a stable error value/message.
- [x] `B02-05` Implement `pow` via `math.Pow`.
- [x] `B02-06` Implement `sqrt`; reject negative inputs.
- [x] `B02-07` Implement `percent` as `a * b / 100`.
- [x] `B02-08` Implement a single `Calculate` (or equivalent) dispatcher.
- [x] `B02-09` Return a clear error for unknown operation names.
- [x] `B02-10` Keep package free of `net/http` imports.
- [x] `B02-11` Verify package builds in Docker: `docker compose run --rm backend go build ./...`.
- [x] `B02-12` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] All seven operations are callable from the calc package.
- [x] Division by zero and negative sqrt return errors (not panics).
- [x] Package builds inside the Compose backend container.
- [x] No host Go install used.

## Next

→ [03-backend-rest-api.md](03-backend-rest-api.md)

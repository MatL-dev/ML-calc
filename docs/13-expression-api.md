# 13 — Expression REST API

## Goal

Expose expression evaluation over REST so the calculator UI can submit any supported formula as a single string and receive JSON results/errors.

## Prerequisites

- [x] Step [12-expression-engine.md](12-expression-engine.md) complete (`E12-*`).

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `backend/internal/httpapi/` |
| Tools | Go + Docker; verify with host curl against published port |
| Order of work | DTO → handler → route + CORS → manual checks |
| Out of scope | UI redesign; removing legacy `/api/v1/calculate` (**keep it** for compatibility) |

**Work order**

1. Add request/response types.
2. Implement `POST /api/v1/evaluate`.
3. Restart Compose backend; curl success and error cases.

## Design notes

**Endpoint**

```http
POST /api/v1/evaluate
Content-Type: application/json

{ "expression": "(2+3)*4" }
```

**Success (200)**

```json
{ "result": 20, "expression": "(2+3)*4" }
```

(`expression` echo optional but recommended for debugging.)

**Error (400)**

```json
{ "error": "division by zero" }
```

or syntax messages like `"unexpected token"` / `"mismatched parentheses"`.

**Validation**

- Body must be JSON; `expression` required non-empty (after trim).
- Map `expr` package errors → 400.
- Wrong method → 405.
- Reuse existing CORS middleware.

**Legacy**

- Keep `POST /api/v1/calculate` unchanged.

## Checklist

- [x] `E13-01` Add evaluate request/response DTOs.
- [x] `E13-02` Implement `POST /api/v1/evaluate` handler calling `expr.Evaluate`.
- [x] `E13-03` Validate missing/empty expression → 400.
- [x] `E13-04` Map syntax/domain errors → 400 `{ "error": "..." }`.
- [x] `E13-05` Register route; keep `/health` and `/calculate`.
- [x] `E13-06` Confirm CORS still applies (OPTIONS + POST from Vite origin).
- [x] `E13-07` Manually verify: `(1+2)*3`, `2^8`, `sqrt(16)`, `1/0`, `sqrt(-1)`, `(((`, empty body.
- [x] `E13-08` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Evaluate works on published backend port.
- [x] Edge cases return 400 JSON errors.
- [x] Legacy calculate endpoint still works.

## Next

→ [14-calculator-ui.md](14-calculator-ui.md)

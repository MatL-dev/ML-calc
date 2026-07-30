# 15 — Wire UI to expression API

## Goal

Connect the classic calculator UI to `POST /api/v1/evaluate`: `=` sends the expression string, shows loading, result, and errors (including syntax errors from the backend).

## Prerequisites

- [x] Steps [13](13-expression-api.md) and [14](14-calculator-ui.md) complete.
- Dev stack: `docker compose up` (backend `:8081`, frontend `:5173`).

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `frontend/src/lib/api.ts` (or new `evaluate.ts`), Calculator components |
| Tools | `fetch` + existing `VITE_API_BASE_URL` / prod relative base |
| Order of work | Client method → wire `=` → loading/error/result → manual E2E |
| Out of scope | Production Dockerfile changes unless env already correct |

## Design notes

**Client**

```ts
POST ${base}/api/v1/evaluate
{ "expression": string }
→ { "result": number } | { "error": string }
```

- Reuse `ApiError` / network message patterns from existing client.
- On success: show result; keep expression visible.
- On error: show error; clear or keep prior result (**default: clear result on error**).
- Disable `=` while loading.
- Optional: Enter key triggers evaluate when focus is in expression field.

**Prod:** relative base URL still works (nginx proxies `/api/`).

## Checklist

- [x] `W15-01` Add typed `evaluate(expression)` API helper.
- [x] `W15-02` Wire `=` (and Enter) to call evaluate with current expression.
- [x] `W15-03` Loading state disables double-submit.
- [x] `W15-04` Map success `result` into display.
- [x] `W15-05` Map API/network errors into display.
- [x] `W15-06` E2E in browser: `(2+3)*4`, `2^10`, `sqrt(81)`, `1/0`, bad syntax.
- [x] `W15-07` Confirm prod same-origin path still works if you smoke `compose.prod.yaml`.
- [x] `W15-08` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Any supported formulation entered on the keypad/input evaluates via the backend.
- [x] Syntax and domain errors appear in the calculator display.
- [x] Dev (and ideally prod) stack works without host Node/Go.

## Next

→ [16-expression-tests-docs.md](16-expression-tests-docs.md)

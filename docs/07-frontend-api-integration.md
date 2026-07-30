# 07 — Frontend API integration

## Goal

Connect the React UI to the Go backend **both running under Docker Compose**: typed client, loading/error states, and browser E2E calculate via published ports.

## Prerequisites

- [x] Step [06-frontend-ui-validation.md](06-frontend-ui-validation.md) complete (`F06-*`).
- [x] Backend calculate API available (`docker compose up` includes `backend`).

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `frontend/src/lib/` (or `api/`), form/container components |
| Tools | Host browser; Compose stack (`backend` + `frontend`); `fetch` in the browser |
| Order of work | Types → client → wire submit → loading/error/result → full `compose up` E2E |
| Out of scope | Unit tests (08); production nginx proxy (10) |

**Work order**

1. Implement client using `VITE_API_BASE_URL` (`http://localhost:8081` for browser).
2. `docker compose up --build` both services.
3. Exercise calculate from `http://localhost:5173`.

## Design notes

**Why `localhost` not `backend`**

The browser runs on the host. `http://backend:8081` resolves only on the Compose network. Dev env must stay `VITE_API_BASE_URL=http://localhost:8081`.

**Client**

- `POST ${baseUrl}/api/v1/calculate`; surface `{ error }` on non-OK; friendly message on network failure.

**UX states:** idle / loading (disable submit) / success (show result) / error (clear result preferred).

**Types**

```ts
type Operation = "add" | "subtract" | "multiply" | "divide" | "pow" | "sqrt" | "percent";
type CalculateRequest = { operation: Operation; a: number; b?: number };
type CalculateSuccess = { result: number };
type CalculateError = { error: string };
```

## Checklist

- [x] `F07-01` Add TypeScript types matching the API contract.
- [x] `F07-02` Implement API client using `VITE_API_BASE_URL` (browser localhost in dev).
- [x] `F07-03` Wire form submit: validate → call client → update UI.
- [x] `F07-04` Implement loading state (disable double-submit).
- [x] `F07-05` Map API `{ error }` and HTTP failures into the error display.
- [x] `F07-06` Map success `{ result }` into the result display.
- [x] `F07-07` Handle network/CORS failures with a clear message.
- [x] `F07-08` With **both** Compose services up, verify: add, divide-by-zero, sqrt negative, sqrt success.
- [x] `F07-09` Confirm unary requests omit `b` (or match backend acceptance).
- [x] `F07-10` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Happy-path calculation works browser → published backend container.
- [x] API/network errors show in UI without crash.
- [x] Full stack runnable via `docker compose up` only.

## Next

→ [08-frontend-unit-tests.md](08-frontend-unit-tests.md)

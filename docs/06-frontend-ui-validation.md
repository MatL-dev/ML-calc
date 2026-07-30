# 06 — Frontend UI & validation

## Goal

Build an intuitive, responsive calculator UI with client-side validation and clear error display. Edit on the host; preview via the **Dockerized Vite** service.

## Prerequisites

- [x] Step [05-frontend-scaffold.md](05-frontend-scaffold.md) complete (`F05-*`).
- `docker compose up frontend` (or full stack) serves `http://localhost:5173`.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `frontend/src/` (components, styles, validation) |
| Tools | Host editor; Vite HMR through Compose bind mount |
| Order of work | Layout → inputs/ops → validation → error/result regions → responsive check in browser |
| Out of scope | Real HTTP calls (07), unit tests (08), prod image (10) |

**Suggested structure**

```text
frontend/src/
  App.tsx
  components/CalculatorForm.tsx
  components/ResultDisplay.tsx
  lib/validation.ts
  styles/...
```

**Work order**

1. Keep `docker compose up` running so HMR picks up host edits.
2. Implement UI + validation.
3. Verify on host browser (desktop + narrow DevTools width).

## Design notes

**UI**

- Operation picker (all seven ops); `a` always; `b` hidden/disabled for `sqrt`; Calculate; result + error regions.

**Validation**

- Finite `a`; `b` required except `sqrt`; optional client-side div-by-zero warning.

**Responsive**

- Single column; usable at ~360px; no horizontal scroll on main form.

**State**

- Controlled inputs; stub/no-op submit after validation until step 07.

## Checklist

- [x] `F06-01` Calculator form with all seven operations.
- [x] `F06-02` Numeric inputs for `a` and `b`.
- [x] `F06-03` Hide or disable `b` when operation is `sqrt`.
- [x] `F06-04` Calculate submit control.
- [x] `F06-05` Implement `lib/validation.ts` (or equivalent).
- [x] `F06-06` Show validation errors without crashing.
- [x] `F06-07` Optionally warn on client-side division by zero.
- [x] `F06-08` Result display region (ready for API success).
- [x] `F06-09` Dedicated error display region.
- [x] `F06-10` Basic responsive styles; verify in host browser against Compose Vite.
- [x] `F06-11` Keep TypeScript typed; no hardcoded API hosts in components.
- [x] `F06-12` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Validation feedback visible in the containerized UI.
- [x] Narrow viewport usable.
- [x] Ready to plug API client in step 07.

## Next

→ [07-frontend-api-integration.md](07-frontend-api-integration.md)

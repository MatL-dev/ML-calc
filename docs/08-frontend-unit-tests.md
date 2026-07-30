# 08 — Frontend unit tests

## Goal

Add Vitest (+ Testing Library) coverage for validation and API/UI paths, running tests **inside the frontend container** with no host Node.

## Prerequisites

- [x] Step [07-frontend-api-integration.md](07-frontend-api-integration.md) complete (`F07-*`).

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `frontend/src/**/*.test.ts(x)`, Vitest config, `package.json` scripts |
| Tools | Vitest/jsdom via `docker compose run --rm frontend npm test` (etc.) |
| Order of work | Add deps in container → write tests → run + coverage via Compose |
| Out of scope | Playwright E2E; requiring a live backend for unit tests |

**Commands (host → container)**

```bash
docker compose run --rm frontend npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @vitest/coverage-v8
docker compose run --rm frontend npm test
docker compose run --rm frontend npm run test:coverage
```

**Suggested scripts**

```json
"test": "vitest run",
"test:coverage": "vitest run --coverage"
```

## Design notes

**Must cover**

- Validation happy/fail; API client with mocked `fetch`; light form tests for error + mocked success.

**Deterministic:** mock `fetch`; do not depend on `compose up backend` for unit tests.

Coverage output lands in bind-mounted `frontend/` — gitignore it.

**Coverage note (recorded):** ~85% statements overall; validation 100%; API client ~90%; form ~96%.

## Checklist

- [x] `F08-01` Add Vitest (+ RTL as needed) **via** `docker compose run --rm frontend npm install ...`.
- [x] `F08-02` Configure Vitest for TypeScript + React (jsdom).
- [x] `F08-03` Unit tests for validation helpers.
- [x] `F08-04` Unit tests for API client with mocked `fetch`.
- [x] `F08-05` At least one form test for validation error display.
- [x] `F08-06` At least one component test for successful result (mocked client).
- [x] `F08-07` `docker compose run --rm frontend npm test` passes.
- [x] `F08-08` Generate coverage **via** Compose (`npm run test:coverage`).
- [x] `F08-09` Gitignore coverage output folders.
- [x] `F08-10` Note coverage summary for step 11 / README.
- [x] `F08-11` Confirm no host Node was required.
- [x] `F08-12` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Frontend unit tests pass in Docker without a live backend.
- [x] Coverage regenerable via documented Compose commands.
- [x] Validation and API error paths tested.

## Next

→ [09-readme-and-api-docs.md](09-readme-and-api-docs.md)

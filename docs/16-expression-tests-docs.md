# 16 — Expression tests, coverage, and docs

## Goal

Add unit tests for the expression engine, evaluate API, and calculator UI helpers; refresh root README for the new UX and `/evaluate` contract; run acceptance smoke.

## Prerequisites

- [x] Steps [12](12-expression-engine.md)–[15](15-expression-ui-wiring.md) complete.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `backend/internal/expr/*_test.go`, `httpapi` tests, frontend tests, root `README.md` |
| Tools | Tests only via Docker Compose |
| Order of work | Backend tests → frontend tests → README → smoke → mark checklists |
| Out of scope | New language features beyond step 12 grammar |

**Coverage note (recorded):** backend expr + httpapi tests passing; frontend 18 tests passing after calculator UI.

## Design notes

**Backend tests (minimum)**

- Precedence: `2+3*4` → `14`
- Parentheses: `(2+3)*4` → `20`
- Power: `2^3^2` right-assoc → `512` (or document if you chose left-assoc — **locked right-assoc**)
- Unary minus, `sqrt`, `%`, whitespace
- Errors: empty, `1/0`, `sqrt(-1)`, mismatched `(`

**HTTP tests**

- 200 evaluate success; 400 empty; 400 domain; 405 wrong method

**Frontend tests**

- Keypad/expression helper append/backspace/clear
- Evaluate client mock success/error
- Calculator `=` shows result or error with mocked client

**README updates**

- Describe calculator UI + expression examples
- Document `POST /api/v1/evaluate`
- Note legacy `/calculate` still exists
- Keep Docker-first instructions

## Checklist

- [x] `T16-01` Table-driven `expr.Evaluate` tests for happy paths above.
- [x] `T16-02` Domain/syntax error tests for evaluate package.
- [x] `T16-03` HTTP tests for `/api/v1/evaluate`.
- [x] `T16-04` Frontend tests for expression input helpers and evaluate client.
- [x] `T16-05` At least one Calculator UI test (result + error via mock).
- [x] `T16-06` `docker compose run --rm backend go test ./...` passes.
- [x] `T16-07` `docker compose run --rm --no-deps frontend npm test` passes.
- [x] `T16-08` Regenerate coverage summaries; note % in this file.
- [x] `T16-09` Update root `README.md` (UI + evaluate API + examples).
- [x] `T16-10` Smoke: complex expression in UI against running stack.
- [x] `T16-11` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Expression path is tested on backend and frontend.
- [x] Docs match the calculator + formulation behavior.
- [x] Deliverable feels like a real calculator that accepts general arithmetic formulas.

## Next

None for this feature track. Optional later plan: scientific functions (`sin`/`cos`/`log`, constants).

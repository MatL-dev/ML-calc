# 12 — Expression engine (backend)

## Goal

Add a pure Go expression evaluator that accepts arithmetic **formulas** (not just a fixed operation + operands), with correct precedence, parentheses, and domain errors — ready for a REST endpoint in step 13.

## Prerequisites

- [x] Steps 00–11 complete (existing `calc` + `/api/v1/calculate` remain available).
- Docker Compose backend toolchain available.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `backend/internal/expr/` (new); do **not** break `internal/calc` |
| Tools | Go in Docker only |
| Order of work | Tokenize → parse (AST or shunting-yard) → evaluate → errors |
| Out of scope | HTTP handlers (13), UI (14–15), scientific functions (sin/cos/log) |

**Suggested layout**

```text
backend/internal/expr/
  tokenize.go
  parse.go
  eval.go
  errors.go
  expr.go          # Evaluate(expression string) (float64, error)
```

**Work order**

1. Define grammar and error sentinels.
2. Implement tokenizer.
3. Implement parser + evaluator.
4. `docker compose run --rm backend go build ./...`.

## Design notes (locked for this phase)

**Supported formulation (v1)**

| Feature | Examples |
|---------|----------|
| Numbers | `3`, `3.14`, `.5` |
| Binary ops | `+` `-` `*` `/` `^` (power) |
| Unary minus | `-5`, `2*-3`, `-(1+2)` |
| Parentheses | `(1+2)*3` |
| Percent | `50%` as `/100` on the preceding value (e.g. `200*50%` → `100`) |
| Square root | `sqrt(9)` function form |
| Whitespace | ignored |

**Precedence (high → low):** `sqrt` / unary `-` → `^` (right-assoc) → `*` `/` → `+` `-`  
**Percent** binds tightly to the number/primary it follows.

**Out of scope for v1 (document as future):** `sin`/`cos`/`tan`/`log`/`ln`, `π`/`e`, variables, assignment.

**Errors (sentinels):** empty input, invalid token, unexpected end, mismatched `()`, division by zero, domain (e.g. `sqrt(-1)`), overflow/non-finite if you choose to reject Inf/NaN (**default: reject non-finite results**).

**API surface for other packages:**

```go
func Evaluate(expression string) (float64, error)
```

Keep package free of `net/http`.

## Checklist

- [x] `E12-01` Create `internal/expr` package.
- [x] `E12-02` Define sentinel/typed errors for syntax and domain failures.
- [x] `E12-03` Implement tokenizer for numbers, operators, parentheses, `sqrt`, `%`, whitespace skip.
- [x] `E12-04` Implement parser with precedence and right-associative `^`.
- [x] `E12-05` Support unary minus and nested parentheses.
- [x] `E12-06` Support `sqrt(...)` and trailing `%`.
- [x] `E12-07` Export `Evaluate(string) (float64, error)`.
- [x] `E12-08` Reject division by zero and negative sqrt with stable errors.
- [x] `E12-09` Reject non-finite results (NaN/Inf) with a clear error.
- [x] `E12-10` Keep package free of `net/http`.
- [x] `E12-11` Verify `docker compose run --rm backend go build ./...`.
- [x] `E12-12` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Arbitrary arithmetic formulas in the locked grammar evaluate correctly via `Evaluate`.
- [x] Syntax and domain errors return errors (no panics).
- [x] Builds in Docker.

## Next

→ [13-expression-api.md](13-expression-api.md)

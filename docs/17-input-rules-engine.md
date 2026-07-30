# 17 — Expression input rules engine

## Goal

Add a pure frontend **input state / rules** layer that decides what the user may type or press next — e.g. no operator after an operator, and `=` disabled when parentheses are unbalanced — without relying on the backend for keystroke gating.

## Prerequisites

- [x] Steps 12–16 complete (calculator UI + `/evaluate` already work).
- Dev frontend via Docker Compose.

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `frontend/src/lib/` (new rules module); leave backend unchanged |
| Tools | TypeScript; unit tests in Vitest via Docker |
| Order of work | Tokenize last-char context → rule predicates → `canAppend` / `canEvaluate` → unit tests |
| Out of scope | Wiring disabled keys into Keypad UI (step 18); changing Go grammar |

**Suggested layout**

```text
frontend/src/lib/
  expressionRules.ts       # canAppendChunk, canEvaluate, getKeypadAvailability
  expressionRules.test.ts
```

Optional: evolve [`expressionInput.ts`](../frontend/src/lib/expressionInput.ts) to call rules (reject illegal appends) instead of blindly concatenating.

**Work order**

1. Define token/context helpers from the raw expression string.
2. Implement rule predicates.
3. Export availability map for keypad actions.
4. Unit-test edge cases in Docker.

## Design notes (locked rules)

Keep the **raw** expression alphabet (`* / + - ^ ( ) %` and `sqrt(`). Display pretty glyphs stay in the display layer.

### Context from current expression

Derive at least:

| Context field | Meaning |
|---------------|---------|
| `isEmpty` | expression length 0 |
| `lastKind` | `number` \| `op` \| `lparen` \| `rparen` \| `percent` \| `dot` \| `fn` (after `sqrt`) \| `none` |
| `parenDepth` | count `(` minus `)`; never treat negative as valid for evaluate |
| `hasOpenSqrt` | unclosed `sqrt(` count / depth if useful |
| `inNumber` | currently writing a number (digits/dot) |

### Hard rules (v1)

1. **Binary operators** (`+ * / ^` and binary `-`):  
   - **Not allowed** immediately after another binary operator.  
   - **Not allowed** after `(` (except unary minus — see below).  
   - **Not allowed** when expression is empty (except unary minus).  
   - **Allowed** after number, `)`, `%`.

2. **Unary minus**:  
   - **Allowed** at start, after `(`, after a binary operator (e.g. `2*-3`).  
   - Represented as appending `-` in those contexts; do not treat as “operator after operator” block.

3. **Parentheses**:  
   - `(` allowed after empty, op, `(`, or start of primary (same places a number can start); also after `sqrt` insert which already includes `(`.  
   - `)` only if `parenDepth > 0`, and not after an operator or `(` (must close a value).  
   - **`=` / evaluate allowed only if** `parenDepth === 0` and expression is non-empty and does not end with an operator / `(` / incomplete `sqrt(`.

4. **Equals / evaluate**:  
   - Disabled when parentheses mismatched (`parenDepth !== 0`).  
   - Disabled when trailing token is binary op, `(`, or bare `sqrt` without closed args.  
   - Disabled when empty.  
   - Still call backend when enabled; backend remains authority for domain errors (`1/0`, `sqrt(-1)`).

5. **Decimal `.`**: at most one `.` in the current number segment; not after op/`(`/empty without a leading `0` (**default: allow `.` to append as `0.` when starting a number** — pick one and lock: **allow `.` → insert `0.` if no current number**).

6. **`%`**: only after a number or `)`.

7. **`sqrt(` key**: allowed wherever a primary can start (same as digit / `(`).

8. **Digits**: allowed after empty, op (including unary context), `(`, number, `.`; not after `%` or `)` without an operator (**default: after `)` require an operator before a digit**).

9. **Illegal appends**: either no-op (ignore key) or no state change — **default: ignore** (do not show error spam on illegal keys). Clear error banner only when a legal edit happens.

10. **Keyboard / paste**: same rules as keypad; paste may insert a whole string — **default: accept paste only if every incremental character would be allowed, otherwise reject entire paste** (strict). Alternative soft mode out of scope unless chosen later.

### API surface (locked)

```ts
type KeyAction =
  | { type: "digit"; value: string }
  | { type: "dot" }
  | { type: "op"; value: "+" | "-" | "*" | "/" | "^" }
  | { type: "lparen" }
  | { type: "rparen" }
  | { type: "percent" }
  | { type: "sqrt" }      // inserts "sqrt("
  | { type: "equals" }
  | { type: "backspace" }
  | { type: "clear" };

function canApply(expression: string, action: KeyAction): boolean;
function applyAction(expression: string, action: KeyAction): string; // no-op if !canApply (except clear/backspace always allowed as today)
function canEvaluate(expression: string): boolean;
function getKeypadAvailability(expression: string): Record<string, boolean>;
```

`backspace` and `clear` always allowed.

## Checklist

- [x] `R17-01` Add `expressionRules.ts` with context helpers (`lastKind`, `parenDepth`, etc.).
- [x] `R17-02` Implement `canEvaluate` (paren balance + no trailing op/`(`).
- [x] `R17-03` Implement binary-op sequencing rules (block op-after-op; allow unary `-`).
- [x] `R17-04` Implement `(` / `)` availability from paren depth and last kind.
- [x] `R17-05` Implement digit / `.` / `%` / `sqrt` availability rules.
- [x] `R17-06` Implement `canApply` + `applyAction` (ignore illegal appends).
- [x] `R17-07` Implement `getKeypadAvailability` for UI consumption.
- [x] `R17-08` Unit tests: op-after-op blocked; `2*-3` allowed; `=` blocked when `(` open; `=` allowed for `(1+2)`.
- [x] `R17-09` Unit tests: `)` blocked at depth 0; `%` after op blocked; decimal double-dot blocked.
- [x] `R17-10` Run tests via `docker compose run --rm --no-deps frontend npm test`.
- [x] `R17-11` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] Rules are pure functions with table-driven unit tests.
- [x] Illegal operator sequences and mismatched parens are detectable before any API call.
- [x] No backend changes required for this step.

## Next

→ [18-input-rules-ui.md](18-input-rules-ui.md)

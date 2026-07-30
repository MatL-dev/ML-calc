# 18 — Wire input rules into calculator UI

## Goal

Connect the rules engine to the calculator so illegal keys are disabled (or ignored), and **`=` cannot be pressed** when parentheses are mismatched or the expression is otherwise incomplete.

## Prerequisites

- [x] Step [17-input-rules-engine.md](17-input-rules-engine.md) complete (`R17-*`).

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `Calculator.tsx`, `Keypad.tsx`, `Display.tsx`, related tests |
| Tools | React + existing Docker Vite workflow |
| Order of work | Route appends through `applyAction` → disable keys via availability → disable `=` → keyboard path → tests |
| Out of scope | Backend changes; redesign of visual theme |

**Work order**

1. Change `onAppend` / equals to use `canApply` / `canEvaluate` / `applyAction`.
2. Pass availability flags into `Keypad` (disabled per key).
3. Mirror rules on Display keyboard handler.
4. Visual cue for disabled `=` (and optionally other keys).
5. Update component tests.

## Design notes

### UX

| Situation | Behavior |
|-----------|----------|
| Illegal operator | Key disabled (preferred) and/or ignore press |
| Unbalanced `(` | `=` disabled; optional subtle hint in display (“close parentheses”) — **default: disable `=` only, no extra banner unless evaluate attempted via leftover path** |
| Loading | All keys except none; keep current loading disable |
| Backspace / AC | Always enabled |

### Keypad

- Extend `Keypad` props: `availability: Record<string, boolean>` or explicit booleans per action.
- Map each button to a `KeyAction` and set `disabled={!available \|\| loading}`.
- Ensure top row stays `( ) AC ⌫`.

### Display keyboard

- Before `onAppend` from keydown/paste, check `canApply`.
- Enter triggers equals only if `canEvaluate`.

### Calculator state

- Keep `expression` / `result` / `error` / `loading`.
- Do not add a heavyweight global store; **local React state + pure rules module** is enough (**locked: no Redux/Zustand required**).

### Tests

- Pressing `+` then `+` does not change expression (or second `+` disabled).
- After `(1+2`, equals control is disabled / evaluate not called.
- After `(1+2)`, equals works and calls evaluate.

## Checklist

- [x] `R18-01` Route Calculator append/clear/backspace/equals through rules helpers.
- [x] `R18-02` Disable `=` in Keypad when `!canEvaluate(expression)`.
- [x] `R18-03` Disable illegal operator / paren / digit keys per `getKeypadAvailability`.
- [x] `R18-04` Apply same gating to Display keyboard + paste.
- [x] `R18-05` Style disabled keys clearly (opacity already partly exists).
- [x] `R18-06` Component tests for op-after-op ignore/disable and equals gating.
- [x] `R18-07` Manual smoke in browser: `(1+*`) blocked; `(1+2` cannot `=`; `(1+2)` can `=`.
- [x] `R18-08` `docker compose run --rm --no-deps frontend npm test` passes.
- [x] `R18-09` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] User cannot complete an operator-operator sequence via keypad.
- [x] User cannot press `=` with mismatched parentheses.
- [x] Legal expressions like `2*-3` and `(1+2)*3` still work end-to-end.

## Next

None for this track. Optional later: richer inline hints, or sharing a subset of rules with backend lint endpoint (not required).

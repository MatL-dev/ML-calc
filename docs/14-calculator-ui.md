# 14 — Classic calculator UI

## Goal

Replace the form-style operation picker with a **real calculator-looking interface**: display, keypad, and an expression line that can represent any formulation the user builds (or types).

## Prerequisites

- [x] Step [13-expression-api.md](13-expression-api.md) complete preferred for later wiring; UI can be built with a stub evaluate callback first.
- Dev frontend Compose service available (`http://localhost:5173`).

## Logistics

| Item | Detail |
|------|--------|
| Folders touched | `frontend/src/components/`, `frontend/src/styles/` |
| Tools | React + CSS in Docker Vite |
| Order of work | Layout/visual design → display + expression state → keypad actions → keyboard input → responsive pass |
| Out of scope | Calling the API (step 15); backend changes |

**Suggested structure**

```text
frontend/src/
  components/Calculator.tsx       # shell
  components/Display.tsx          # expression + result
  components/Keypad.tsx           # buttons
  lib/expressionInput.ts          # append/backspace/clear helpers
  styles/calculator.css           # calculator look
```

**Work order**

1. Build visual shell (bezel, display, grid keypad).
2. Wire local expression string state from keys.
3. Support typing/pasting into the expression field.
4. Style for desktop + narrow mobile (still one-column calculator).

## Design notes (locked look & behavior)

**Look**

- Classic handheld calculator: dark/light bezel optional; **default: light body, dark display, grid of keys**.
- Large display area: **expression** (top, muted) + **result/current** (bottom, prominent).
- Keypad rows: digits `0–9`, `.`, ops `+ − × ÷`, `^`, `( )`, `√` / `sqrt`, `%`, `C`/`AC`, `⌫` backspace, `=` evaluate.
- Avoid marketing-page clutter; this is a utility calculator, not a landing page.
- Avoid purple-glow / generic AI aesthetic; pick a clear utilitarian palette (e.g. charcoal display, warm gray keys, one accent for `=`).

**Behavior (local, before API)**

| Key | Action |
|-----|--------|
| Digit / `.` / op / `(` / `)` | Append to expression |
| `√` | Insert `sqrt(` |
| `%` | Append `%` |
| `⌫` | Delete last character |
| `C` / `AC` | Clear expression + result/error |
| `=` | Trigger evaluate callback (stub OK in this step) |

- Allow editing the expression via a text input (or contenteditable) so users can paste arbitrary formulas.
- Client-side: only light checks (non-empty before `=`); full validation is backend.

**Do not** keep the old operation dropdown + a/b fields as the primary UI (remove or hide).

## Checklist

- [x] `U14-01` Create calculator shell component with display + keypad layout.
- [x] `U14-02` Style a recognizable calculator face (display + key grid).
- [x] `U14-03` Maintain an `expression` string from keypad presses.
- [x] `U14-04` Support backspace and clear.
- [x] `U14-05` Insert `sqrt(` and `%` and parentheses from keys.
- [x] `U14-06` Allow direct text entry/paste of expressions.
- [x] `U14-07` Show result and error regions in the display area.
- [x] `U14-08` Responsive: usable at ~360px width without horizontal scroll.
- [x] `U14-09` Remove/retire primary op-dropdown + a/b form UX.
- [x] `U14-10` Keep evaluate as injectable callback/stub for step 15.
- [x] `U14-11` Mark Done criteria and update master checklist in [README.md](README.md).

## Done criteria

- [x] UI reads as a calculator, not a settings form.
- [x] User can build or type a multi-operator expression.
- [x] Ready to plug `/api/v1/evaluate` in step 15.

## Next

→ [15-expression-ui-wiring.md](15-expression-ui-wiring.md)

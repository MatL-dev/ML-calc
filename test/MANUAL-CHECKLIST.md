# Manual test checklist — ML-calc

Use this after starting the app. Check each box when verified.

**Environment**

- [x] Dev UI http://localhost:5173 **or** prod UI http://localhost:8088
- [x] Backend reachable (`/health` → `{"status":"ok"}`)

---

## Display & keypad layout

- [x] Equation strip is **not** a plain `*` textbox (styled tokens)
- [x] Multiply shows **×**, divide **÷**, minus **−**, sqrt **√**
- [x] Top row left→right: `( ) AC ⌫`
- [x] `=` key is visually distinct
- [x] Narrow viewport (~360px) usable, no horizontal page scroll

---

## Input rules (state management)

### Operators

- [x] After `+`, the `+ × ÷ ^` keys are disabled (or presses ignored)
- [x] After `+`, unary `−` is still allowed (e.g. build `2×−3`)
- [x] Cannot start with `+`, `×`, `÷`, or `^`
- [x] Can start with `−` (unary)

### Parentheses & equals

- [x] With `(1+2` open, `=` is **disabled**
- [x] Closing `)` then `=` becomes **enabled**
- [x] `)` disabled when there is no open `(`
- [x] `=` disabled on empty expression
- [x] `=` disabled when expression ends with an operator (e.g. `1+`)

### Numbers & symbols

- [x] Second `.` in the same number is blocked (e.g. `1.2.` not allowed)
- [x] Starting with `.` inserts `0.`
- [x] `%` only after a number or `)`
- [x] Digit after `)` without an operator is blocked
- [x] `√` inserts `sqrt(` and is only available where a value can start

### Edit / keyboard

- [x] AC clears expression, result, and error
- [x] ⌫ removes one character (`sqrt(` removed as a unit if at end)
- [x] Enter evaluates only when `=` would be enabled
- [x] Keyboard works **without** focusing the expression box (type `2+3` then Enter)
- [ ] After `=`, the formula line clears immediately (result stays on the output line)
- [ ] After `=`, next digit/`(` / `√` / `.` starts a new expression
- [ ] After `=`, pressing an operator continues from the result (e.g. `1+2=` then `+5` → `3+5`)
- [ ] Caret (cursor) is **invisible** when the expression box is not focused
- [ ] After `=`, ⌫ dismisses the result and leaves the formula empty
- [ ] Illegal paste (e.g. `1++2`) is rejected; legal paste (e.g. `(1+2)*3`) works

---

## Evaluation (happy paths)

- [x] `2+3×4` → `14` (precedence)
- [x] `(2+3)×4` → `20`
- [x] `2^3^2` → `512` (right-associative power)
- [x] `2×−3` → `−6`
- [x] `sqrt(16)` / keypad √ → `4`
- [x] `200×50%` → `100`
- [x] `(2+3)×4^2` → `80`

---

## Evaluation (errors)

- [x] `1÷0` → error about division by zero
- [x] `sqrt(−1)` → error about negative square root
- [x] Invalid characters via paste rejected by UI rules (or API 400 if forced)

---

## Legacy API (optional smoke)

- [ ] `POST /api/v1/calculate` `{"operation":"add","a":2,"b":3}` → `5`
- [ ] Divide by zero via calculate → `400` + error JSON

---

## Docker / packaging smoke

- [ ] `docker compose up` — UI on `:5173`, API on `:8081`
- [ ] `docker compose -f compose.prod.yaml up --build` — UI on `:8088`, calculate via same origin `/api/...`

---

## Sign-off

| Field | Value |
|-------|--------|
| Tester | |
| Date | |
| Build / branch | |
| Result (pass / fail) | |
| Notes | |

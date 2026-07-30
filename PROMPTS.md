# Prompts used (AI tooling)

This project was built with [Cursor](https://cursor.com) (AI-assisted coding). Representative prompts / goals used along the way:

1. Plan and implement a Docker-first full-stack calculator (React + TypeScript, Go REST API) in phased docs, then implement each phase.
2. Add expression evaluation (`POST /api/v1/evaluate`) with `+ - * / ^`, unary minus, parentheses, `sqrt`, and `%`.
3. Build a classic keypad UI with input validation, error handling, and responsive layout.
4. Add expression input rules (no illegal op sequences, paren/`=` gating) and wire them into the UI.
5. After `=`, clear the formula and start a new calculation (or continue from the result with an operator); enable global keyboard input.
6. Add API edge-case scripts and a manual browser checklist under `test/`.
7. Update the README for GitHub clone/run instructions, coverage summary, and architecture notes; clean unused UI and coverage artifacts.

Evaluators can reproduce the app without AI by following the root [README.md](README.md).

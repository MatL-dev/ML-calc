export type BinaryOp = "+" | "-" | "*" | "/" | "^";

export type KeyAction =
  | { type: "digit"; value: string }
  | { type: "dot" }
  | { type: "op"; value: BinaryOp }
  | { type: "lparen" }
  | { type: "rparen" }
  | { type: "percent" }
  | { type: "sqrt" }
  | { type: "equals" }
  | { type: "backspace" }
  | { type: "clear" };

export type LastKind =
  | "none"
  | "number"
  | "op"
  | "lparen"
  | "rparen"
  | "percent"
  | "dot";

export type ExpressionContext = {
  isEmpty: boolean;
  lastKind: LastKind;
  parenDepth: number;
  currentNumberHasDot: boolean;
};

const BINARY_OPS = new Set(["+", "-", "*", "/", "^"]);

export function getExpressionContext(expression: string): ExpressionContext {
  if (expression.length === 0) {
    return {
      isEmpty: true,
      lastKind: "none",
      parenDepth: 0,
      currentNumberHasDot: false,
    };
  }

  let parenDepth = 0;
  let i = 0;
  while (i < expression.length) {
    const ch = expression[i];
    if (ch === "(") {
      parenDepth += 1;
      i += 1;
      continue;
    }
    if (ch === ")") {
      parenDepth -= 1;
      i += 1;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      while (i < expression.length && /[a-zA-Z]/.test(expression[i])) {
        i += 1;
      }
      continue;
    }
    i += 1;
  }

  // Current number segment (from end)
  let j = expression.length - 1;
  let currentNumberHasDot = false;
  let sawDigitOrDot = false;
  while (j >= 0 && /[0-9.]/.test(expression[j])) {
    sawDigitOrDot = true;
    if (expression[j] === ".") {
      currentNumberHasDot = true;
    }
    j -= 1;
  }

  const lastKind = classifyLastKind(expression);

  return {
    isEmpty: false,
    lastKind,
    parenDepth,
    currentNumberHasDot: sawDigitOrDot ? currentNumberHasDot : false,
  };
}

function classifyLastKind(expression: string): LastKind {
  if (expression.length === 0) {
    return "none";
  }

  if (expression.endsWith("%")) {
    return "percent";
  }
  if (expression.endsWith("(")) {
    return "lparen";
  }
  if (expression.endsWith(")")) {
    return "rparen";
  }

  const last = expression[expression.length - 1];
  if (BINARY_OPS.has(last)) {
    return "op";
  }
  if (last === ".") {
    return "dot";
  }
  if (/[0-9]/.test(last)) {
    return "number";
  }

  // Fallback: letter (incomplete function name) — treat like incomplete
  if (/[a-zA-Z]/.test(last)) {
    return "op";
  }
  return "none";
}

function canStartPrimary(ctx: ExpressionContext): boolean {
  return (
    ctx.isEmpty ||
    ctx.lastKind === "op" ||
    ctx.lastKind === "lparen"
  );
}

function canContinueValue(ctx: ExpressionContext): boolean {
  return ctx.lastKind === "number" || ctx.lastKind === "dot";
}

export function canEvaluate(expression: string): boolean {
  const trimmed = expression.trim();
  if (!trimmed) {
    return false;
  }
  const ctx = getExpressionContext(trimmed);
  if (ctx.parenDepth !== 0) {
    return false;
  }
  if (ctx.lastKind === "op" || ctx.lastKind === "lparen" || ctx.lastKind === "none") {
    return false;
  }
  return true;
}

export function canApply(expression: string, action: KeyAction): boolean {
  switch (action.type) {
    case "clear":
    case "backspace":
      return true;
    case "equals":
      return canEvaluate(expression);
    case "digit":
      return canApplyDigit(expression, action.value);
    case "dot":
      return canApplyDot(expression);
    case "op":
      return canApplyOp(expression, action.value);
    case "lparen":
      return canApplyLParen(expression);
    case "rparen":
      return canApplyRParen(expression);
    case "percent":
      return canApplyPercent(expression);
    case "sqrt":
      return canApplySqrt(expression);
    default:
      return false;
  }
}

function canApplyDigit(expression: string, _digit: string): boolean {
  const ctx = getExpressionContext(expression);
  if (ctx.lastKind === "percent" || ctx.lastKind === "rparen") {
    return false;
  }
  return canStartPrimary(ctx) || canContinueValue(ctx);
}

function canApplyDot(expression: string): boolean {
  const ctx = getExpressionContext(expression);
  if (ctx.lastKind === "percent" || ctx.lastKind === "rparen") {
    return false;
  }
  if (canContinueValue(ctx)) {
    return !ctx.currentNumberHasDot;
  }
  // Starting a number as 0.
  return canStartPrimary(ctx);
}

function canApplyOp(expression: string, op: BinaryOp): boolean {
  const ctx = getExpressionContext(expression);

  if (op === "-") {
    // Unary minus
    if (canStartPrimary(ctx)) {
      return true;
    }
  }

  // Binary operator
  return ctx.lastKind === "number" || ctx.lastKind === "dot" || ctx.lastKind === "rparen" || ctx.lastKind === "percent";
}

function canApplyLParen(expression: string): boolean {
  return canStartPrimary(getExpressionContext(expression));
}

function canApplyRParen(expression: string): boolean {
  const ctx = getExpressionContext(expression);
  if (ctx.parenDepth <= 0) {
    return false;
  }
  return (
    ctx.lastKind === "number" ||
    ctx.lastKind === "dot" ||
    ctx.lastKind === "rparen" ||
    ctx.lastKind === "percent"
  );
}

function canApplyPercent(expression: string): boolean {
  const ctx = getExpressionContext(expression);
  return ctx.lastKind === "number" || ctx.lastKind === "dot" || ctx.lastKind === "rparen";
}

function canApplySqrt(expression: string): boolean {
  return canStartPrimary(getExpressionContext(expression));
}

export function applyAction(expression: string, action: KeyAction): string {
  if (action.type === "clear") {
    return "";
  }
  if (action.type === "backspace") {
    if (expression.endsWith("sqrt(")) {
      return expression.slice(0, -5);
    }
    return expression.slice(0, -1);
  }
  if (action.type === "equals") {
    return expression;
  }
  if (!canApply(expression, action)) {
    return expression;
  }

  switch (action.type) {
    case "digit":
      return expression + action.value;
    case "dot": {
      const ctx = getExpressionContext(expression);
      if (canContinueValue(ctx)) {
        return expression + ".";
      }
      return expression + "0.";
    }
    case "op":
      return expression + action.value;
    case "lparen":
      return expression + "(";
    case "rparen":
      return expression + ")";
    case "percent":
      return expression + "%";
    case "sqrt":
      return expression + "sqrt(";
    default:
      return expression;
  }
}

/** Map a raw append chunk from keypad/keyboard into a KeyAction. */
export function chunkToAction(chunk: string): KeyAction | null {
  if (chunk === "sqrt(") {
    return { type: "sqrt" };
  }
  if (chunk.length === 1 && /[0-9]/.test(chunk)) {
    return { type: "digit", value: chunk };
  }
  if (chunk === ".") {
    return { type: "dot" };
  }
  if (chunk === "(") {
    return { type: "lparen" };
  }
  if (chunk === ")") {
    return { type: "rparen" };
  }
  if (chunk === "%") {
    return { type: "percent" };
  }
  if (chunk === "+" || chunk === "-" || chunk === "*" || chunk === "/" || chunk === "^") {
    return { type: "op", value: chunk };
  }
  return null;
}

/**
 * Strict paste: apply characters one-by-one (with sqrt( as a unit when matched).
 * Returns null if any step is illegal.
 */
export function tryPaste(expression: string, pasted: string): string | null {
  const cleaned = pasted.replace(/\s+/g, "");
  let current = expression;
  let i = 0;
  while (i < cleaned.length) {
    if (cleaned.slice(i, i + 5).toLowerCase() === "sqrt(") {
      if (!canApply(current, { type: "sqrt" })) {
        return null;
      }
      current = applyAction(current, { type: "sqrt" });
      i += 5;
      continue;
    }
    const ch = cleaned[i];
    const action = chunkToAction(ch);
    if (!action || !canApply(current, action)) {
      return null;
    }
    current = applyAction(current, action);
    i += 1;
  }
  return current;
}

export type KeypadAvailability = Record<string, boolean>;

/** Keys match keypad value ids: digits, ops, "(", ")", "%", ".", "sqrt", "=", "back", "AC". */
export function getKeypadAvailability(expression: string): KeypadAvailability {
  const avail: KeypadAvailability = {
    AC: true,
    back: true,
    "=": canEvaluate(expression),
    sqrt: canApply(expression, { type: "sqrt" }),
    "%": canApply(expression, { type: "percent" }),
    "(": canApply(expression, { type: "lparen" }),
    ")": canApply(expression, { type: "rparen" }),
    ".": canApply(expression, { type: "dot" }),
  };

  for (const d of ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]) {
    avail[d] = canApply(expression, { type: "digit", value: d });
  }
  for (const op of ["+", "-", "*", "/", "^"] as BinaryOp[]) {
    avail[op] = canApply(expression, { type: "op", value: op });
  }

  return avail;
}

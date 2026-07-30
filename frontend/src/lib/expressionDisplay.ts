export type DisplayToken = {
  kind: "number" | "op" | "paren" | "fn" | "percent" | "unknown";
  text: string;
};

const MUL = "\u00D7"; // ×
const DIV = "\u00F7"; // ÷
const MINUS = "\u2212"; // −
const RADICAL = "\u221A"; // √

/** Render tokens for the equation strip (pretty operators, raw API string unchanged). */
export function formatExpressionTokens(expression: string): DisplayToken[] {
  const tokens: DisplayToken[] = [];
  let i = 0;

  while (i < expression.length) {
    const ch = expression[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let j = i + 1;
      while (j < expression.length && /[0-9.]/.test(expression[j])) {
        j += 1;
      }
      tokens.push({ kind: "number", text: expression.slice(i, j) });
      i = j;
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let j = i + 1;
      while (j < expression.length && /[a-zA-Z]/.test(expression[j])) {
        j += 1;
      }
      const word = expression.slice(i, j);
      if (word.toLowerCase() === "sqrt") {
        tokens.push({ kind: "fn", text: RADICAL });
      } else {
        tokens.push({ kind: "unknown", text: word });
      }
      i = j;
      continue;
    }

    switch (ch) {
      case "*":
        tokens.push({ kind: "op", text: MUL });
        break;
      case "/":
        tokens.push({ kind: "op", text: DIV });
        break;
      case "+":
        tokens.push({ kind: "op", text: "+" });
        break;
      case "-":
        tokens.push({ kind: "op", text: MINUS });
        break;
      case "^":
        tokens.push({ kind: "op", text: "^" });
        break;
      case "(":
      case ")":
        tokens.push({ kind: "paren", text: ch });
        break;
      case "%":
        tokens.push({ kind: "percent", text: "%" });
        break;
      default:
        tokens.push({ kind: "unknown", text: ch });
    }
    i += 1;
  }

  return tokens;
}

/** Map a keyboard character into the raw API expression alphabet. */
export function mapKeyboardToRaw(key: string): string | null {
  if (key.length === 1 && /[0-9.+\-^()%]/.test(key)) {
    return key;
  }
  if (key === "*" || key === "x" || key === "X") {
    return "*";
  }
  if (key === "/") {
    return "/";
  }
  return null;
}

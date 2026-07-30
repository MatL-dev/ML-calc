import type { Operation } from "./types";
import { isUnaryOperation } from "./types";

export type ValidationInput = {
  operation: Operation;
  a: string;
  b: string;
};

export type ValidationResult =
  | { ok: true; a: number; b?: number }
  | { ok: false; error: string };

function parseNumber(value: string, field: string): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = value.trim();
  if (trimmed === "") {
    return { ok: false, error: `${field} is required` };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { ok: false, error: `${field} must be a finite number` };
  }
  return { ok: true, value: num };
}

export function validateCalculateInput(input: ValidationInput): ValidationResult {
  const aParsed = parseNumber(input.a, "a");
  if (!aParsed.ok) {
    return aParsed;
  }

  if (isUnaryOperation(input.operation)) {
    return { ok: true, a: aParsed.value };
  }

  const bParsed = parseNumber(input.b, "b");
  if (!bParsed.ok) {
    return bParsed;
  }

  if (input.operation === "divide" && bParsed.value === 0) {
    return { ok: false, error: "division by zero" };
  }

  return { ok: true, a: aParsed.value, b: bParsed.value };
}

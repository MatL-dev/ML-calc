import { describe, expect, it } from "vitest";
import {
  applyAction,
  canApply,
  canEvaluate,
  getKeypadAvailability,
  tryPaste,
} from "./expressionRules";

describe("canEvaluate", () => {
  it("blocks empty and open parens", () => {
    expect(canEvaluate("")).toBe(false);
    expect(canEvaluate("(1+2")).toBe(false);
    expect(canEvaluate("1+")).toBe(false);
  });

  it("allows balanced expressions", () => {
    expect(canEvaluate("(1+2)")).toBe(true);
    expect(canEvaluate("2*3")).toBe(true);
  });
});

describe("operator sequencing", () => {
  it("blocks op after op for +", () => {
    expect(canApply("1+", { type: "op", value: "+" })).toBe(false);
    expect(applyAction("1+", { type: "op", value: "+" })).toBe("1+");
  });

  it("allows unary minus after op", () => {
    expect(canApply("2*", { type: "op", value: "-" })).toBe(true);
    expect(applyAction("2*", { type: "op", value: "-" })).toBe("2*-");
  });

  it("allows unary minus at start", () => {
    expect(canApply("", { type: "op", value: "-" })).toBe(true);
  });
});

describe("parentheses", () => {
  it("blocks closing paren at depth 0", () => {
    expect(canApply("1+2", { type: "rparen" })).toBe(false);
  });

  it("allows closing after value", () => {
    expect(canApply("(1+2", { type: "rparen" })).toBe(true);
  });
});

describe("percent and decimal", () => {
  it("blocks percent after op", () => {
    expect(canApply("1+", { type: "percent" })).toBe(false);
  });

  it("blocks double dot in a number", () => {
    expect(canApply("1.2", { type: "dot" })).toBe(false);
  });

  it("inserts 0. when starting with dot", () => {
    expect(applyAction("", { type: "dot" })).toBe("0.");
  });
});

describe("getKeypadAvailability", () => {
  it("disables equals when parens open", () => {
    expect(getKeypadAvailability("(1+2")["="]).toBe(false);
  });

  it("enables equals when balanced", () => {
    expect(getKeypadAvailability("(1+2)")["="]).toBe(true);
  });
});

describe("tryPaste", () => {
  it("accepts legal paste", () => {
    expect(tryPaste("", "1+2")).toBe("1+2");
  });

  it("rejects illegal paste", () => {
    expect(tryPaste("", "1++2")).toBeNull();
  });
});

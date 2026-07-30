import { describe, expect, it } from "vitest";
import { formatExpressionTokens, mapKeyboardToRaw } from "./expressionDisplay";

describe("formatExpressionTokens", () => {
  it("pretty-prints multiply and divide", () => {
    expect(formatExpressionTokens("2*3/4")).toEqual([
      { kind: "number", text: "2" },
      { kind: "op", text: "\u00D7" },
      { kind: "number", text: "3" },
      { kind: "op", text: "\u00F7" },
      { kind: "number", text: "4" },
    ]);
  });

  it("renders sqrt as radical", () => {
    expect(formatExpressionTokens("sqrt(9)")).toEqual([
      { kind: "fn", text: "\u221A" },
      { kind: "paren", text: "(" },
      { kind: "number", text: "9" },
      { kind: "paren", text: ")" },
    ]);
  });
});

describe("mapKeyboardToRaw", () => {
  it("maps x to multiply", () => {
    expect(mapKeyboardToRaw("x")).toBe("*");
    expect(mapKeyboardToRaw("/")).toBe("/");
  });
});

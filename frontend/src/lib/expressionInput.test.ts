import { describe, expect, it } from "vitest";
import {
  appendExpression,
  backspaceExpression,
  clearExpression,
} from "./expressionInput";

describe("expressionInput", () => {
  it("appends chunks", () => {
    expect(appendExpression("1+", "2")).toBe("1+2");
  });

  it("backspaces", () => {
    expect(backspaceExpression("12")).toBe("1");
    expect(backspaceExpression("")).toBe("");
  });

  it("clears", () => {
    expect(clearExpression()).toBe("");
  });
});

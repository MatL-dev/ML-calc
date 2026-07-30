import { describe, expect, it } from "vitest";
import { validateCalculateInput } from "./validation";

describe("validateCalculateInput", () => {
  it("accepts a binary operation", () => {
    expect(validateCalculateInput({ operation: "add", a: "2", b: "3" })).toEqual({
      ok: true,
      a: 2,
      b: 3,
    });
  });

  it("accepts sqrt without b", () => {
    expect(validateCalculateInput({ operation: "sqrt", a: "9", b: "" })).toEqual({
      ok: true,
      a: 9,
    });
  });

  it("rejects missing a", () => {
    expect(validateCalculateInput({ operation: "add", a: "", b: "1" })).toEqual({
      ok: false,
      error: "a is required",
    });
  });

  it("rejects missing b for binary ops", () => {
    expect(validateCalculateInput({ operation: "add", a: "1", b: "" })).toEqual({
      ok: false,
      error: "b is required",
    });
  });

  it("rejects non-numeric input", () => {
    expect(validateCalculateInput({ operation: "add", a: "x", b: "1" })).toEqual({
      ok: false,
      error: "a must be a finite number",
    });
  });

  it("rejects division by zero", () => {
    expect(validateCalculateInput({ operation: "divide", a: "1", b: "0" })).toEqual({
      ok: false,
      error: "division by zero",
    });
  });
});

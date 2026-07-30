import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "./api";
import { evaluate } from "./evaluate";

describe("evaluate", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns result on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ result: 20, expression: "(2+3)*4" }),
      }),
    );

    await expect(evaluate("(2+3)*4")).resolves.toEqual({
      result: 20,
      expression: "(2+3)*4",
    });
  });

  it("maps API errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ error: "division by zero" }),
      }),
    );

    await expect(evaluate("1/0")).rejects.toEqual(new ApiError("division by zero"));
  });

  it("maps network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(evaluate("1+1")).rejects.toEqual(
      new ApiError("Cannot reach calculator service"),
    );
  });
});

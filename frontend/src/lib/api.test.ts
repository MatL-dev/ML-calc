import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, calculate } from "./api";

describe("calculate", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns result on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ result: 5 }),
      }),
    );

    await expect(calculate({ operation: "add", a: 2, b: 3 })).resolves.toEqual({ result: 5 });
  });

  it("maps API error bodies", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ error: "division by zero" }),
      }),
    );

    await expect(calculate({ operation: "divide", a: 1, b: 0 })).rejects.toEqual(
      new ApiError("division by zero"),
    );
  });

  it("maps network failures", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    await expect(calculate({ operation: "add", a: 1, b: 2 })).rejects.toEqual(
      new ApiError("Cannot reach calculator service"),
    );
  });
});

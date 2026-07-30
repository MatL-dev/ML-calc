import type { CalculateRequest, CalculateSuccess } from "./types";

const DEFAULT_BASE_URL = "http://localhost:8081";

export function getApiBaseUrl(): string {
  // Explicit empty string means same-origin relative URLs (production nginx).
  if (import.meta.env.VITE_API_BASE_URL !== undefined) {
    return String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, "");
  }
  return DEFAULT_BASE_URL;
}

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

export async function calculate(request: CalculateRequest): Promise<CalculateSuccess> {
  const url = `${getApiBaseUrl()}/api/v1/calculate`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch {
    throw new ApiError("Cannot reach calculator service");
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof (payload as { error: unknown }).error === "string"
        ? (payload as { error: string }).error
        : `Request failed (${response.status})`;
    throw new ApiError(message);
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    !("result" in payload) ||
    typeof (payload as { result: unknown }).result !== "number"
  ) {
    throw new ApiError("Unexpected response from calculator service");
  }

  return { result: (payload as CalculateSuccess).result };
}

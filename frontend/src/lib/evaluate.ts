import { ApiError, getApiBaseUrl } from "./api";

export type EvaluateSuccess = {
  result: number;
  expression?: string;
};

export async function evaluate(expression: string): Promise<EvaluateSuccess> {
  const url = `${getApiBaseUrl()}/api/v1/evaluate`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expression }),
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

  const result = (payload as EvaluateSuccess).result;
  const echoed =
    "expression" in payload && typeof (payload as { expression: unknown }).expression === "string"
      ? (payload as { expression: string }).expression
      : undefined;

  return { result, expression: echoed };
}

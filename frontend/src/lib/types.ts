export type Operation =
  | "add"
  | "subtract"
  | "multiply"
  | "divide"
  | "pow"
  | "sqrt"
  | "percent";

export type CalculateRequest = {
  operation: Operation;
  a: number;
  b?: number;
};

export type CalculateSuccess = {
  result: number;
};

export type CalculateError = {
  error: string;
};

export const OPERATIONS: { value: Operation; label: string }[] = [
  { value: "add", label: "Add" },
  { value: "subtract", label: "Subtract" },
  { value: "multiply", label: "Multiply" },
  { value: "divide", label: "Divide" },
  { value: "pow", label: "Power" },
  { value: "sqrt", label: "Square root" },
  { value: "percent", label: "Percent" },
];

export function isUnaryOperation(operation: Operation): boolean {
  return operation === "sqrt";
}

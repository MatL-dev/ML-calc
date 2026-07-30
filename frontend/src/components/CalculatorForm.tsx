import { useState } from "react";
import type { FormEvent } from "react";
import { calculate, ApiError } from "../lib/api";
import type { Operation } from "../lib/types";
import { OPERATIONS, isUnaryOperation } from "../lib/types";
import { validateCalculateInput } from "../lib/validation";
import { ResultDisplay } from "./ResultDisplay";

type CalculatorFormProps = {
  calculateFn?: typeof calculate;
};

export function CalculatorForm({ calculateFn = calculate }: CalculatorFormProps) {
  const [operation, setOperation] = useState<Operation>("add");
  const [a, setA] = useState("2");
  const [b, setB] = useState("3");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const unary = isUnaryOperation(operation);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);

    const validated = validateCalculateInput({ operation, a, b });
    if (!validated.ok) {
      setError(validated.error);
      return;
    }

    setLoading(true);
    try {
      const payload =
        unary || validated.b === undefined
          ? { operation, a: validated.a }
          : { operation, a: validated.a, b: validated.b };
      const response = await calculateFn(payload);
      setResult(response.result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="calculator-form" onSubmit={onSubmit} noValidate>
      <label className="field">
        <span>Operation</span>
        <select
          value={operation}
          onChange={(e) => setOperation(e.target.value as Operation)}
          disabled={loading}
        >
          {OPERATIONS.map((op) => (
            <option key={op.value} value={op.value}>
              {op.label}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Operand a</span>
        <input
          type="text"
          inputMode="decimal"
          value={a}
          onChange={(e) => setA(e.target.value)}
          disabled={loading}
          autoComplete="off"
        />
      </label>

      {!unary ? (
        <label className="field">
          <span>Operand b</span>
          <input
            type="text"
            inputMode="decimal"
            value={b}
            onChange={(e) => setB(e.target.value)}
            disabled={loading}
            autoComplete="off"
          />
        </label>
      ) : null}

      <button type="submit" className="submit" disabled={loading}>
        Calculate
      </button>

      <ResultDisplay result={result} error={error} loading={loading} />
    </form>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { ApiError } from "../lib/api";
import { mapKeyboardToRaw } from "../lib/expressionDisplay";
import { evaluate as evaluateApi } from "../lib/evaluate";
import {
  applyAction,
  canEvaluate,
  chunkToAction,
  getKeypadAvailability,
  tryPaste,
  type KeyAction,
} from "../lib/expressionRules";
import { Display } from "./Display";
import { Keypad } from "./Keypad";

type CalculatorProps = {
  evaluateFn?: typeof evaluateApi;
};

function formatSeed(value: number): string {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return String(Number(value.toPrecision(12)));
}

function baseForNextInput(
  justEvaluated: boolean,
  prev: string,
  result: number | null,
  action: KeyAction,
): string {
  if (!justEvaluated) {
    return prev;
  }
  if (
    action.type === "digit" ||
    action.type === "dot" ||
    action.type === "lparen" ||
    action.type === "sqrt"
  ) {
    return "";
  }
  if (action.type === "op" || action.type === "percent") {
    return result === null ? "" : formatSeed(result);
  }
  return prev;
}

export function Calculator({ evaluateFn = evaluateApi }: CalculatorProps) {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [exprFocused, setExprFocused] = useState(false);

  const justEvaluatedRef = useRef(false);
  const resultRef = useRef<number | null>(null);
  const expressionRef = useRef("");
  const loadingRef = useRef(false);

  expressionRef.current = expression;
  loadingRef.current = loading;

  function markEvaluated(value: number) {
    justEvaluatedRef.current = true;
    resultRef.current = value;
    setJustEvaluated(true);
    setResult(value);
  }

  function clearEvaluatedFlag() {
    justEvaluatedRef.current = false;
    setJustEvaluated(false);
  }

  const ruleExpression = justEvaluated ? "" : expression;
  const availability = useMemo(() => {
    const avail = getKeypadAvailability(ruleExpression);
    if (justEvaluated && result !== null) {
      for (const op of ["+", "-", "*", "/", "^"]) {
        avail[op] = true;
      }
      avail["%"] = true;
    }
    return avail;
  }, [ruleExpression, justEvaluated, result]);

  const availabilityRef = useRef(availability);
  availabilityRef.current = availability;

  function onAppend(chunk: string) {
    const action = chunkToAction(chunk);
    if (!action) {
      return;
    }
    const wasJustEvaluated = justEvaluatedRef.current;
    const currentResult = resultRef.current;

    setExpression((prev) => {
      const base = baseForNextInput(wasJustEvaluated, prev, currentResult, action);
      const next = applyAction(base, action);
      expressionRef.current = next;
      return next;
    });

    if (wasJustEvaluated) {
      clearEvaluatedFlag();
      resultRef.current = null;
      setResult(null);
    }
    setError(null);
  }

  function onPasteText(text: string) {
    const wasJustEvaluated = justEvaluatedRef.current;
    setExpression((prev) => {
      const base = wasJustEvaluated ? "" : prev;
      const next = tryPaste(base, text);
      if (next === null) {
        return prev;
      }
      expressionRef.current = next;
      return next;
    });
    if (wasJustEvaluated) {
      clearEvaluatedFlag();
      resultRef.current = null;
      setResult(null);
    }
    setError(null);
  }

  function onClear() {
    expressionRef.current = "";
    setExpression("");
    resultRef.current = null;
    setResult(null);
    setError(null);
    clearEvaluatedFlag();
  }

  function onBackspace() {
    if (justEvaluatedRef.current) {
      clearEvaluatedFlag();
      resultRef.current = null;
      setResult(null);
      setError(null);
      return;
    }
    setExpression((prev) => {
      const next = applyAction(prev, { type: "backspace" });
      expressionRef.current = next;
      return next;
    });
    setError(null);
  }

  async function onEquals() {
    if (loadingRef.current || justEvaluatedRef.current) {
      return;
    }
    const current = expressionRef.current;
    if (!canEvaluate(current)) {
      return;
    }

    const trimmed = current.trim();
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const response = await evaluateFn(trimmed);
      expressionRef.current = "";
      setExpression("");
      markEvaluated(response.result);
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Something went wrong";
      setError(message);
      clearEvaluatedFlag();
      resultRef.current = null;
      setResult(null);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }

  const onAppendRef = useRef(onAppend);
  const onBackspaceRef = useRef(onBackspace);
  const onClearRef = useRef(onClear);
  const onEqualsRef = useRef(onEquals);
  onAppendRef.current = onAppend;
  onBackspaceRef.current = onBackspace;
  onClearRef.current = onClear;
  onEqualsRef.current = onEquals;

  // Single global keyboard path — never depends on expression focus.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (loadingRef.current || event.defaultPrevented) {
        return;
      }
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") {
          return;
        }
        if (target.isContentEditable && !target.classList.contains("calc-equation")) {
          return;
        }
      }

      if (event.key === "Enter") {
        event.preventDefault();
        if (availabilityRef.current["="]) {
          void onEqualsRef.current();
        }
        return;
      }
      if (event.key === "Backspace") {
        event.preventDefault();
        onBackspaceRef.current();
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        onClearRef.current();
        return;
      }
      if (event.key === "Delete" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        onClearRef.current();
        return;
      }

      const mapped = mapKeyboardToRaw(event.key);
      if (mapped) {
        event.preventDefault();
        onAppendRef.current(mapped);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="calculator">
      <Display
        expression={expression}
        result={result}
        error={error}
        loading={loading}
        focused={exprFocused}
        onFocusChange={setExprFocused}
        onPasteText={onPasteText}
      />
      <Keypad
        loading={loading}
        availability={availability}
        onAppend={onAppend}
        onClear={onClear}
        onBackspace={onBackspace}
        onEquals={() => {
          void onEquals();
        }}
      />
    </div>
  );
}

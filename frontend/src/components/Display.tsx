import { useEffect, useRef } from "react";
import type { ClipboardEvent } from "react";
import { formatExpressionTokens } from "../lib/expressionDisplay";

type DisplayProps = {
  expression: string;
  result: number | null;
  error: string | null;
  loading: boolean;
  focused: boolean;
  onFocusChange: (focused: boolean) => void;
  onPasteText: (text: string) => void;
};

export function Display({
  expression,
  result,
  error,
  loading,
  focused,
  onFocusChange,
  onPasteText,
}: DisplayProps) {
  const tokens = formatExpressionTokens(expression);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [expression]);

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    if (loading) {
      return;
    }
    event.preventDefault();
    const text = event.clipboardData.getData("text");
    if (text) {
      onPasteText(text);
    }
  }

  return (
    <div className="calc-display">
      <div
        className={`calc-equation${focused ? " is-focused" : ""}`}
        role="textbox"
        aria-label="Expression"
        aria-multiline="false"
        tabIndex={loading ? -1 : 0}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        onPaste={handlePaste}
      >
        <div ref={scrollerRef} className="calc-equation-scroll">
          {tokens.length === 0 ? (
            <span className="calc-equation-placeholder">0</span>
          ) : (
            tokens.map((token, index) => (
              <span
                key={`${token.kind}-${index}-${token.text}`}
                className={`eq-token eq-${token.kind}`}
              >
                {token.text}
              </span>
            ))
          )}
          <span className={`eq-caret${focused ? " is-visible" : ""}`} aria-hidden="true" />
        </div>
      </div>

      <div className="calc-output" aria-live="polite">
        {loading ? <span className="calc-muted">…</span> : null}
        {!loading && error ? (
          <span className="calc-error" role="alert">
            {error}
          </span>
        ) : null}
        {!loading && !error && result !== null ? (
          <span className="calc-result">{formatResult(result)}</span>
        ) : null}
        {!loading && !error && result === null ? <span className="calc-muted">=</span> : null}
      </div>
    </div>
  );
}

function formatResult(value: number): string {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return String(Number(value.toPrecision(12)));
}

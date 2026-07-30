type ResultDisplayProps = {
  result: number | null;
  error: string | null;
  loading: boolean;
};

export function ResultDisplay({ result, error, loading }: ResultDisplayProps) {
  return (
    <div className="status-panel" aria-live="polite">
      {loading ? <p className="status status-loading">Calculating…</p> : null}
      {!loading && error ? (
        <p className="status status-error" role="alert">
          {error}
        </p>
      ) : null}
      {!loading && !error && result !== null ? (
        <p className="status status-result">
          Result: <strong>{result}</strong>
        </p>
      ) : null}
    </div>
  );
}

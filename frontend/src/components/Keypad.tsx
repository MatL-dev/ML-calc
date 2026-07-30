type KeyDef = {
  label: string;
  value: string;
  className?: string;
  action?: "append" | "clear" | "backspace" | "equals" | "sqrt";
};

const KEYS: KeyDef[][] = [
  [
    { label: "(", value: "(", action: "append" },
    { label: ")", value: ")", action: "append" },
    { label: "AC", value: "AC", action: "clear" },
    { label: "\u232B", value: "back", className: "key-util", action: "backspace" },
  ],
  [
    { label: "\u221A", value: "sqrt", className: "key-op", action: "sqrt" },
    { label: "%", value: "%", className: "key-op", action: "append" },
    { label: "^", value: "^", className: "key-op", action: "append" },
    { label: "\u00F7", value: "/", className: "key-op", action: "append" },
  ],
  [
    { label: "7", value: "7", action: "append" },
    { label: "8", value: "8", action: "append" },
    { label: "9", value: "9", action: "append" },
    { label: "\u00D7", value: "*", className: "key-op", action: "append" },
  ],
  [
    { label: "4", value: "4", action: "append" },
    { label: "5", value: "5", action: "append" },
    { label: "6", value: "6", action: "append" },
    { label: "\u2212", value: "-", className: "key-op", action: "append" },
  ],
  [
    { label: "1", value: "1", action: "append" },
    { label: "2", value: "2", action: "append" },
    { label: "3", value: "3", action: "append" },
    { label: "+", value: "+", className: "key-op", action: "append" },
  ],
  [
    { label: "0", value: "0", className: "key-zero", action: "append" },
    { label: ".", value: ".", action: "append" },
    { label: "=", value: "=", className: "key-eq", action: "equals" },
  ],
];

type KeypadProps = {
  loading?: boolean;
  availability: Record<string, boolean>;
  onAppend: (chunk: string) => void;
  onClear: () => void;
  onBackspace: () => void;
  onEquals: () => void;
};

function isKeyEnabled(
  key: KeyDef,
  availability: Record<string, boolean>,
  loading: boolean,
): boolean {
  if (loading) {
    return false;
  }
  if (key.action === "clear") {
    return availability.AC !== false;
  }
  if (key.action === "backspace") {
    return availability.back !== false;
  }
  if (key.action === "equals") {
    return availability["="] === true;
  }
  if (key.action === "sqrt") {
    return availability.sqrt === true;
  }
  return availability[key.value] === true;
}

export function Keypad({
  loading = false,
  availability,
  onAppend,
  onClear,
  onBackspace,
  onEquals,
}: KeypadProps) {
  return (
    <div className="calc-keypad" role="group" aria-label="Calculator keypad">
      {KEYS.map((row, rowIndex) => (
        <div className="calc-row" key={rowIndex}>
          {row.map((key) => {
            const enabled = isKeyEnabled(key, availability, loading);
            return (
              <button
                key={key.label}
                type="button"
                className={`calc-key ${key.className ?? ""} ${key.action === "clear" ? "key-util" : ""}`}
                disabled={!enabled}
                aria-label={key.action === "backspace" ? "Backspace" : undefined}
                onClick={() => {
                  if (!enabled) {
                    return;
                  }
                  switch (key.action) {
                    case "clear":
                      onClear();
                      break;
                    case "backspace":
                      onBackspace();
                      break;
                    case "equals":
                      onEquals();
                      break;
                    case "sqrt":
                      onAppend("sqrt(");
                      break;
                    default:
                      onAppend(key.value);
                  }
                }}
              >
                {key.label}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

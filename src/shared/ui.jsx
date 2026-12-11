// Small building blocks reused by every checkpoint.

// Soft colours used to tell neighbouring tokens apart.
export const tokenColors = [
  "var(--tok-1)",
  "var(--tok-2)",
  "var(--tok-3)",
  "var(--tok-4)",
  "var(--tok-5)",
  "var(--tok-6)",
];

// A short "what just happened" note under an interactive stage.
export function Takeaway({ children }) {
  return (
    <div className="takeaway">
      <span className="takeaway-icon" aria-hidden="true">💡</span>
      <div>{children}</div>
    </div>
  );
}

// A row of quick-pick buttons.
export function Pills({ items, active, onPick, label }) {
  return (
    <div className="pills" role="group" aria-label={label}>
      {items.map((it) => (
        <button
          key={it.value}
          className={`pill ${active === it.value ? "on" : ""}`}
          onClick={() => onPick(it.value)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

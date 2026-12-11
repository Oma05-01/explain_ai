// The "bus route" across the top: one stop per AI function.
export default function RouteBar({ checkpoints, currentId, onSelect }) {
  const currentIndex = checkpoints.findIndex((c) => c.id === currentId);
  return (
    <ol className="route" aria-label="Journey">
      {checkpoints.map((c, i) => {
        const state = !c.ready ? "soon" : i < currentIndex ? "done" : i === currentIndex ? "here" : "ahead";
        return (
          <li key={c.id} className={`stop ${state}`}>
            <button
              onClick={() => c.ready && onSelect(c.id)}
              disabled={!c.ready}
              aria-current={state === "here" ? "step" : undefined}
              title={c.ready ? c.title : `${c.title} (coming soon)`}
            >
              <span className="stop-dot" aria-hidden="true">{state === "done" ? "✓" : i + 1}</span>
              <span className="stop-label">{c.short}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

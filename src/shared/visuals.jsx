// A small library of picture-building blocks for answers.
// Every FAQ answer is built from these, so answers look consistent, and a future
// "ask a question" assistant could pick one of these and fill in its data instead of drawing freely.

import { tokenColors } from "./ui.jsx";
import { divergingColor } from "./colors.js";

// A row of token-like chips. items: [{ t, sub?, tone?: "bad" | "good" | "muted" | "dashed" }]
export function Chips({ items, caption, label }) {
  return (
    <figure className="v-fig">
      {label && <div className="v-label">{label}</div>}
      <div className="v-chips">
        {items.map((it, i) => (
          <span
            key={i}
            className={`v-chip ${it.tone ?? ""}`}
            style={it.tone ? undefined : { background: tokenColors[i % tokenColors.length] }}
          >
            {it.t}
            {it.sub !== undefined && <small>{it.sub}</small>}
          </span>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

// Horizontal bars. rows: [{ label, value (0–1), display?, color?, strong? }]
export function Bars({ rows, caption }) {
  return (
    <figure className="v-fig">
      <div className="v-bars">
        {rows.map((r, i) => (
          <div key={i} className={`v-bar ${r.strong ? "strong" : ""}`}>
            <span className="v-bar-label">{r.label}</span>
            <span className="v-bar-track">
              <span style={{ width: `${Math.max(2, r.value * 100)}%`, background: r.color ?? "var(--accent)" }} />
            </span>
            <span className="v-bar-val">{r.display ?? `${Math.round(r.value * 100)}%`}</span>
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

// Vertical columns, e.g. building heights. cols: [{ label, value (0–1), display, color? }]
export function Columns({ cols, caption }) {
  return (
    <figure className="v-fig">
      <div className="v-cols">
        {cols.map((c, i) => (
          <div key={i} className="v-col">
            <span className="v-col-val">{c.display}</span>
            <span className="v-col-bar" style={{ height: `${Math.max(4, c.value * 120)}px`, background: c.color ?? "var(--accent)" }} />
            <span className="v-col-label">{c.label}</span>
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

// Boxes joined by arrows. steps: [{ title, sub?, tone? }]
export function Flow({ steps, caption, loop }) {
  return (
    <figure className="v-fig">
      <div className="v-flow">
        {steps.map((s, i) => (
          <div key={i} className="v-flow-item">
            <div className={`v-box ${s.tone ?? ""}`}>
              <strong>{s.title}</strong>
              {s.sub && <span>{s.sub}</span>}
            </div>
            {i < steps.length - 1 && <span className="v-arrow" aria-hidden="true">→</span>}
          </div>
        ))}
        {loop && <span className="v-loop">↺ {loop}</span>}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

// Two cards side by side for "this vs that". left/right: { title, tone?, children }
export function Pair({ left, right, caption }) {
  return (
    <figure className="v-fig">
      <div className="v-pair">
        {[left, right].map((side, i) => (
          <div key={i} className={`v-card ${side.tone ?? ""}`}>
            <div className="v-card-title">{side.title}</div>
            {side.children}
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

// A colour barcode of numbers between -1 and 1.
export function Barcode({ values, height = 18 }) {
  return (
    <div className="v-barcode" style={{ gridTemplateColumns: `repeat(${values.length}, 1fr)`, height }}>
      {values.map((v, i) => <span key={i} style={{ background: divergingColor(v) }} />)}
    </div>
  );
}

// Dots on a small map. points: [{ t, x, y (0–100), color?, strong? }], lines: [[i, j, label?]]
export function MiniMap({ points, lines = [], caption, height = 180 }) {
  const W = 320, H = height;
  const px = (x) => 20 + (x / 100) * (W - 100);
  const py = (y) => 16 + (y / 100) * (H - 32);
  return (
    <figure className="v-fig">
      <svg viewBox={`0 0 ${W} ${H}`} className="v-map" role="img" aria-label={caption ?? "Small map"}>
        {lines.map(([a, b, label], i) => {
          const A = points[a], B = points[b];
          return (
            <g key={i}>
              <line x1={px(A.x)} y1={py(A.y)} x2={px(B.x)} y2={py(B.y)} className="v-map-line" markerEnd="url(#v-arrowhead)" />
              {label && <text x={(px(A.x) + px(B.x)) / 2 + 8} y={(py(A.y) + py(B.y)) / 2 + 4} className="v-map-linelabel">{label}</text>}
            </g>
          );
        })}
        <defs>
          <marker id="v-arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M1 1L9 5L1 9" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </marker>
        </defs>
        {points.map((p, i) => (
          <g key={i} transform={`translate(${px(p.x)} ${py(p.y)})`}>
            <circle r={p.strong ? 7 : 5} fill={p.color ?? "var(--accent)"} />
            <text x="10" y="4" className={`v-map-label ${p.strong ? "strong" : ""}`}>{p.t}</text>
          </g>
        ))}
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

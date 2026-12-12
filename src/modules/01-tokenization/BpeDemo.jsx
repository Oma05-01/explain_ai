import { useMemo, useState } from "react";

// A step-through of how a tokenizer's dictionary is built (byte-pair encoding).
// Start with single letters, repeatedly glue together the most common neighbouring pair,
// and give each new piece the next free number. Rare words never earn a piece of their own.

const trainingText = [
  ["jollof", 6],
  ["jolly", 2],
  ["lagos", 5],
  ["lag", 3],
  ["log", 2],
];
const MIN_COUNT = 3; // a pair must be seen at least this often to become a piece

function build() {
  let seqs = trainingText.map(([w, c]) => ({ w, c, t: [...w] }));
  const letters = [...new Set(trainingText.flatMap(([w]) => [...w]))].sort();
  const dict = letters.map((l, i) => ({ id: i + 1, piece: l }));
  const steps = [];
  for (;;) {
    const counts = new Map();
    for (const s of seqs)
      for (let i = 0; i < s.t.length - 1; i++) {
        const key = s.t[i] + "|" + s.t[i + 1];
        counts.set(key, (counts.get(key) || 0) + s.c);
      }
    let best = null, n = 0;
    for (const [k, c] of counts) if (c > n) { n = c; best = k; }
    steps.push({ seqs, dict: [...dict], next: best && n >= MIN_COUNT ? { pair: best.split("|"), n } : null });
    if (!best || n < MIN_COUNT) break;
    const [a, b] = best.split("|");
    seqs = seqs.map((s) => {
      const out = [];
      for (let i = 0; i < s.t.length; i++) {
        if (i < s.t.length - 1 && s.t[i] === a && s.t[i + 1] === b) { out.push(a + b); i++; }
        else out.push(s.t[i]);
      }
      return { ...s, t: out };
    });
    dict.push({ id: dict.length + 1, piece: a + b, from: [a, b], n });
  }
  return { steps, letterCount: letters.length };
}

export default function BpeDemo() {
  const { steps, letterCount } = useMemo(build, []);
  const [k, setK] = useState(0);
  const step = steps[k];
  const done = !step.next;
  const newest = k > 0 ? step.dict[step.dict.length - 1] : null;

  // Which chips are the pair about to be merged.
  const marks = (t) => {
    const m = t.map(() => false);
    if (!step.next) return m;
    const [a, b] = step.next.pair;
    for (let i = 0; i < t.length - 1; i++) if (t[i] === a && t[i + 1] === b) { m[i] = m[i + 1] = true; i++; }
    return m;
  };

  return (
    <div className="bpe">
      <div className="bpe-grid">
        <div className="bpe-left">
          <div className="bpe-title">Practice text (how often each word appears)</div>
          {step.seqs.map((s) => {
            const m = marks(s.t);
            return (
              <div key={s.w} className="bpe-word">
                <span className="bpe-count">×{s.c}</span>
                <span className="bpe-chips">
                  {s.t.map((p, i) => (
                    <span key={i} className={`bpe-chip ${m[i] ? "hot" : ""} ${p.length > 1 ? "merged" : ""}`}>{p}</span>
                  ))}
                </span>
                {done && s.t.length > 1 && <span className="bpe-rare">too rare to glue</span>}
              </div>
            );
          })}
          <div className={`bpe-next ${done ? "done" : ""}`} aria-live="polite">
            {done ? (
              <>No pair is common enough any more. The dictionary is finished.</>
            ) : (
              <>
                Most common neighbours: <b>{step.next.pair[0]}</b> + <b>{step.next.pair[1]}</b>, seen{" "}
                <b>{step.next.n} times</b>
              </>
            )}
          </div>
          <div className="bpe-controls">
            <button className="btn primary small" onClick={() => setK(k + 1)} disabled={done}>Glue them together</button>
            <button className="btn ghost small" onClick={() => setK(steps.length - 1)} disabled={done}>Do them all</button>
            <button className="btn ghost small" onClick={() => setK(0)} disabled={k === 0}>Start again</button>
          </div>
        </div>

        <div className="bpe-dict">
          <div className="bpe-title">The dictionary</div>
          <div className="bpe-letters">
            {step.dict.slice(0, letterCount).map((d) => (
              <span key={d.id}><i>{d.id}</i>{d.piece}</span>
            ))}
          </div>
          {step.dict.slice(letterCount).map((d) => (
            <div key={d.id} className={`bpe-row ${newest && d.id === newest.id ? "new" : ""}`}>
              <span className="bpe-id">{d.id}</span>
              <span className="bpe-piece">{d.piece}</span>
              <span className="bpe-from">{d.from[0]} + {d.from[1]}</span>
            </div>
          ))}
          {k === 0 && <p className="bpe-empty">Starts with single letters only.</p>}
        </div>
      </div>
      <p>
        <strong>That's where the numbers come from.</strong> Each new piece gets the next free line number, so pieces
        that were common enough to be made early get small numbers. The real dictionary was built the same way, about
        100,000 times over a huge amount of text, starting from the 256 basic bytes instead of 8 letters. That's why
        “␣is” is line 374 but “agos” is line 81,707.
      </p>
    </div>
  );
}

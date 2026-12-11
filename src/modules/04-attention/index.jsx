import { useEffect, useState } from "react";
import { Takeaway, Pills } from "../../shared/ui.jsx";
import "./attention.css";

// Hand-made attention weights (each row: how much that word looks at itself and every earlier word).
// Real models learn these, and run dozens of these "looks" in parallel in every layer.
const sentences = {
  traffic: {
    label: "Lagos traffic…",
    tokens: ["Lagos", "traffic", "is", "bad", "today", "?"],
    weights: [
      [1],
      [0.3, 0.7],
      [0.1, 0.5, 0.4],
      [0.05, 0.6, 0.15, 0.2],
      [0.1, 0.25, 0.1, 0.3, 0.25],
      [0.15, 0.25, 0.15, 0.25, 0.1, 0.1],
    ],
    notes: [
      "“Lagos” is first, so there's nothing earlier to look at.",
      "“traffic” looks at “Lagos”: this is traffic in one particular city.",
      "“is” mostly checks what it's linking: the traffic.",
      "“bad” looks hardest at “traffic”, so it takes on the meaning jammed, slow.",
      "“today” looks back at the whole complaint to work out what it's timing.",
      "“?” gathers everything: this is a question about Lagos traffic.",
    ],
    badAt: 3,
    badMeaning: 0.12,
  },
  movie: {
    label: "That movie…",
    tokens: ["That", "movie", "was", "so", "bad", "!"],
    weights: [
      [1],
      [0.35, 0.65],
      [0.1, 0.55, 0.35],
      [0.05, 0.2, 0.25, 0.5],
      [0.05, 0.6, 0.1, 0.15, 0.1],
      [0.1, 0.3, 0.1, 0.15, 0.25, 0.1],
    ],
    notes: [
      "“That” is first, so there's nothing earlier to look at.",
      "“movie” looks at “That”: one specific movie.",
      "“was” checks what it's describing: the movie.",
      "“so” is waiting for something to boost, so it mostly looks at itself.",
      "“bad” looks hardest at “movie”, so it takes on the meaning boring, poorly made.",
      "“!” gathers everything: a strong opinion about a movie.",
    ],
    badAt: 4,
    badMeaning: 0.88,
  },
};

const pills = Object.entries(sentences).map(([value, s]) => ({ value, label: s.label }));

export default function Attention() {
  const [key, setKey] = useState("traffic");
  const s = sentences[key];
  const [q, setQ] = useState(s.badAt);
  const narrow = useNarrow();

  const pickSentence = (k) => {
    setKey(k);
    setQ(sentences[k].badAt);
  };

  const n = s.tokens.length;
  const W = narrow ? 420 : 640, gap = W / n;
  const cx = (i) => gap * i + gap / 2;
  const Y = 190;


  return (
    <div className="att">
      <Pills items={pills} active={key} onPick={pickSentence} label="Pick a sentence" />

      <div className="att-stage">
        <svg viewBox={`0 0 ${W} 250`} className="att-svg" role="img" aria-label={`What “${s.tokens[q]}” pays attention to`}>
          {s.weights[q].map((w, j) => {
            if (j === q) return null;
            const x1 = cx(q), x2 = cx(j);
            const h = 30 + Math.abs(x1 - x2) * 0.33;
            return (
              <path
                key={`${key}-${q}-${j}`}
                d={`M${x1} ${Y} Q${(x1 + x2) / 2} ${Y - 2 * h} ${x2} ${Y}`}
                className="att-arc"
                strokeWidth={1.5 + w * 14}
                style={{ opacity: 0.25 + w * 0.75 }}
              />
            );
          })}
          {s.tokens.map((t, i) => {
            const future = i > q;
            const self = i === q;
            const w = s.weights[q][i];
            return (
              <g
                key={`${key}-${i}`}
                className={`att-tok ${self ? "self" : ""} ${future ? "future" : ""}`}
                onClick={() => setQ(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setQ(i)}
                aria-label={`Make “${t}” the word that looks around`}
              >
                <rect x={cx(i) - gap / 2 + 6} y={Y} width={gap - 12} height="40" rx="10" />
                <text x={cx(i)} y={Y + 21} textAnchor="middle" dominantBaseline="central">{t}</text>
                <text x={cx(i)} y={Y + 58} textAnchor="middle" className="att-pct">
                  {future ? "can't see" : self ? "itself" : `${Math.round(w * 100)}%`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="att-note" aria-live="polite">{s.notes[q]}</p>
      <p className="att-hint">Tap any word to make it the one looking around.</p>

      <div className="att-meaning">
        <div className="att-meaning-title">What “bad” means in this sentence</div>
        <div className="att-scale">
          <span className="att-end">jammed, slow</span>
          <div className="att-track">
            <span className="att-dot" style={{ left: `${s.badMeaning * 100}%` }}>bad</span>
          </div>
          <span className="att-end">boring, poorly made</span>
        </div>
      </div>

      <Takeaway>
        Words borrow meaning from their neighbours. Switch sentences and watch “bad” slide across: same word, different
        meaning, all because of what it paid attention to. Notice too that a word can only look <em>back</em>. The AI
        writes left to right, so the future isn't there yet.
      </Takeaway>
      <p className="fine">
        Simplified: the percentages are illustrative. Real models run dozens of these “looks” side by side, in every
        layer.
      </p>
    </div>
  );
}

// True on phone-sized screens, so the diagram can use a narrower drawing with bigger text.
function useNarrow() {
  const query = "(max-width: 600px)";
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow;
}

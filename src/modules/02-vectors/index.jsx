import { useMemo, useState } from "react";
import { words, groups, fingerprint, cosine } from "../../shared/wordSpace.js";
import { divergingColor } from "../../shared/colors.js";
import { Takeaway, Pills } from "../../shared/ui.jsx";
import "./vectors.css";

const presets = [
  { value: "Lagos|Abuja", label: "Lagos vs Abuja" },
  { value: "Lagos|jollof", label: "Lagos vs jollof" },
  { value: "danfo|okada", label: "danfo vs okada" },
  { value: "happy|sad", label: "happy vs sad" },
  { value: "rain|laptop", label: "rain vs laptop" },
];

const byWord = Object.fromEntries(words.map((w) => [w.w, w]));
const printOf = (w) => fingerprint(byWord[w].x, byWord[w].y, w);

export default function Vectors() {
  const [a, setA] = useState("Lagos");
  const [b, setB] = useState("Abuja");
  const [showNums, setShowNums] = useState(false);

  const fa = useMemo(() => printOf(a), [a]);
  const fb = useMemo(() => printOf(b), [b]);
  const sim = Math.max(0, cosine(fa, fb));
  const pct = Math.round(sim * 100);
  const sameGroup = byWord[a].g === byWord[b].g;

  const pickPreset = (v) => {
    const [x, y] = v.split("|");
    setA(x);
    setB(y);
  };

  return (
    <div className="vec">
      <Pills items={presets} active={`${a}|${b}`} onPick={pickPreset} label="Compare two words" />

      <div className="vec-pair">
        <Print word={a} values={fa} onChange={setA} showNums={showNums} side="A" />
        <Gauge pct={pct} />
        <Print word={b} values={fb} onChange={setB} showNums={showNums} side="B" />
      </div>

      <label className="switch">
        <input type="checkbox" checked={showNums} onChange={(e) => setShowNums(e.target.checked)} />
        <span className="switch-track" aria-hidden="true"><span /></span>
        Show the actual numbers
      </label>

      <Takeaway>
        {a === b ? (
          <>Same word, same fingerprint: a perfect match.</>
        ) : a === "happy" && b === "sad" ? (
          <>
            <strong>Surprise: opposites look alike!</strong> “Happy” and “sad” turn up in the same kinds of sentences
            (“I feel ___ today”), so the AI gives them similar fingerprints. It learns from how words are used, not
            from what they mean to us.
          </>
        ) : sameGroup ? (
          <>
            Both are <strong>{groups[byWord[a].g].label.toLowerCase()}</strong>, so their bars rise and fall
            together. Nobody told the AI that. It noticed these words appear in similar sentences.
          </>
        ) : (
          <>
            Different kinds of words, so their bars disagree. Each bar is a quality the AI invented while learning,
            and nobody knows exactly what most of them mean.
          </>
        )}
      </Takeaway>

      <p className="fine">
        Simplified: real fingerprints have thousands of numbers. These 32 are generated to behave the same way.
      </p>
    </div>
  );
}

function Print({ word, values, onChange, showNums, side }) {
  const g = groups[byWord[word].g];
  return (
    <div className="print">
      <select
        className="print-select"
        value={word}
        onChange={(e) => onChange(e.target.value)}
        aria-label={`Word ${side}`}
        style={{ borderColor: g.color }}
      >
        {Object.entries(groups).map(([key, grp]) => (
          <optgroup key={key} label={grp.label}>
            {words.filter((w) => w.g === key).map((w) => (
              <option key={w.w} value={w.w}>{w.w}</option>
            ))}
          </optgroup>
        ))}
      </select>
      <span className="print-group" style={{ color: g.color }}>{g.label}</span>

      <svg className="bars" viewBox="0 0 320 120" role="img" aria-label={`Fingerprint of ${word}`}>
        <line x1="0" y1="60" x2="320" y2="60" className="bars-axis" />
        {values.map((v, i) => {
          const h = Math.abs(v) * 54;
          return (
            <rect
              key={i}
              x={i * 10 + 1.5}
              y={v >= 0 ? 60 - h : 60}
              width="7"
              height={Math.max(h, 1)}
              rx="2"
              fill={divergingColor(v)}
              className="bar"
            />
          );
        })}
      </svg>
      <div className="barcode" aria-hidden="true">
        {values.map((v, i) => (
          <span key={i} style={{ background: divergingColor(v) }} />
        ))}
      </div>
      {showNums && (
        <div className="nums">
          {values.map((v, i) => (
            <span key={i}>{v.toFixed(2)}</span>
          ))}
        </div>
      )}
    </div>
  );
}

// Half-circle dial showing how alike the two fingerprints are.
function Gauge({ pct }) {
  const angle = -90 + (pct / 100) * 180;
  const verdict = pct >= 75 ? "Very alike" : pct >= 40 ? "Somewhat alike" : "Not alike";
  const tone = pct >= 75 ? "good" : pct >= 40 ? "warn" : "bad";
  return (
    <div className="gauge">
      <svg viewBox="0 0 120 70" role="img" aria-label={`${pct}% alike`}>
        <path d="M10 62 A50 50 0 0 1 110 62" className="gauge-track" />
        <path
          d="M10 62 A50 50 0 0 1 110 62"
          className={`gauge-fill ${tone}`}
          pathLength="100"
          strokeDasharray={`${pct} 100`}
        />
        <line
          x1="60" y1="62" x2="60" y2="22"
          className="gauge-needle"
          style={{ transform: `rotate(${angle}deg)`, transformOrigin: "60px 62px" }}
        />
        <circle cx="60" cy="62" r="4" className="gauge-hub" />
      </svg>
      <span className="gauge-pct">{pct}%</span>
      <span className={`gauge-verdict ${tone}`}>{verdict}</span>
    </div>
  );
}

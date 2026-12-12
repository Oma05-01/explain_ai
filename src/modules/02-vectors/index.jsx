import { useMemo, useState } from "react";
import { words, groups, fingerprint, cosine } from "../../shared/wordSpace.js";
import { divergingColor } from "../../shared/colors.js";
import { Takeaway, Pills, ModalButton } from "../../shared/ui.jsx";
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

      <Agreement a={fa} b={fb} />

      <label className="switch">
        <input type="checkbox" checked={showNums} onChange={(e) => setShowNums(e.target.checked)} />
        <span className="switch-track" aria-hidden="true"><span /></span>
        Show the actual numbers
      </label>

      <div className="modal-row">
        <ModalButton label="What do the bars mean?" title="How to read a fingerprint">
          <ReadingGuide />
        </ModalButton>
        <ModalButton label="See a simple example" title="A simple example: fingerprints with labels">
          <LabelledExample />
        </ModalButton>
        <ModalButton label="Where do the numbers come from?" title="Where fingerprint numbers come from">
          <WhereFrom />
        </ModalButton>
      </div>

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
            <span key={i} style={{ background: divergingColor(v * 0.6) }} title={`Bar ${i + 1}`}>
              {v > 0 ? "+" : ""}{v.toFixed(2)}
            </span>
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

// Bar-by-bar comparison: where both fingerprints point the same way, they agree.
function Agreement({ a, b }) {
  const agree = a.map((v, i) => Math.sign(v) === Math.sign(b[i]));
  const n = agree.filter(Boolean).length;
  return (
    <div className="agree">
      <div className="agree-title">
        Why that score? Compare the bars one by one: <strong>{n} of {a.length}</strong> point the same way.
      </div>
      <div className="agree-strip" aria-hidden="true">
        {agree.map((ok, i) => (
          <span key={i} className={ok ? "ok" : "no"}>{ok ? "✓" : "✕"}</span>
        ))}
      </div>
      <p className="ex-caption">✓ both up or both down &nbsp;·&nbsp; ✕ one up, one down. Big bars that agree count the most.</p>
    </div>
  );
}

function ReadingGuide() {
  return (
    <>
      <div className="guide">
        <svg viewBox="0 0 220 120" className="guide-svg" aria-hidden="true">
          <line x1="10" y1="60" x2="210" y2="60" className="bars-axis" />
          <rect x="40" y="14" width="22" height="46" rx="3" fill={divergingColor(0.9)} />
          <rect x="100" y="44" width="22" height="16" rx="3" fill={divergingColor(0.3)} />
          <rect x="160" y="60" width="22" height="40" rx="3" fill={divergingColor(-0.8)} />
        </svg>
        <div className="guide-keys">
          <div><b style={{ color: divergingColor(0.9) }}>Tall, up (+0.9)</b> a lot of this quality</div>
          <div><b style={{ color: divergingColor(0.45) }}>Short (+0.3)</b> a little of it</div>
          <div><b style={{ color: divergingColor(-0.8) }}>Down (−0.8)</b> the opposite of it</div>
        </div>
      </div>
      <p>
        Each bar is one quality, and each number is a score from −1 to +1. The colour bar underneath shows the same
        scores as colours, like a barcode. Two words are alike when their bars go up and down in the same places.
      </p>
    </>
  );
}

const qualities = ["A place?", "Food?", "Carries people?", "A feeling?"];
const toy = [
  { w: "Lagos", v: [0.9, -0.6, -0.2, -0.5] },
  { w: "Abuja", v: [0.85, -0.6, -0.25, -0.5] },
  { w: "jollof", v: [-0.7, 0.95, -0.5, -0.2] },
  { w: "danfo", v: [-0.2, -0.6, 0.9, -0.4] },
  { w: "happy", v: [-0.6, -0.4, -0.3, 0.95] },
];

function LabelledExample() {
  return (
    <>
      <p>Imagine fingerprints with only 4 numbers, each answering a question we can read:</p>
      <div className="toy" role="table" aria-label="Example fingerprints with named qualities">
        <div className="toy-row head" role="row">
          <span role="columnheader" />
          {qualities.map((q) => <span key={q} role="columnheader">{q}</span>)}
        </div>
        {toy.map((t) => (
          <div key={t.w} className={`toy-row ${t.w === "Lagos" || t.w === "Abuja" ? "pair" : ""}`} role="row">
            <span className="toy-word" role="rowheader">{t.w}</span>
            {t.v.map((v, i) => (
              <span key={i} role="cell" className="toy-cell">
                <span className="toy-bar" style={{ width: `${Math.abs(v) * 100}%`, background: divergingColor(v), marginLeft: v < 0 ? "auto" : 0 }} />
                <span className="toy-num">{v > 0 ? "+" : ""}{v.toFixed(2)}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <p>
        <strong>Lagos and Abuja</strong> score almost the same on every question, so their fingerprints are nearly
        identical. Jollof only scores high on “food?”. Real AIs work the same way, but with thousands of
        qualities, and <strong>nobody names them</strong>: they appear by themselves during training. That's why the big
        fingerprints above have no labels.
      </p>
    </>
  );
}

function WhereFrom() {
  return (
    <>
      <div className="ex-row">
        <div className="wf-card"><div className="barcode small">{Array.from({ length: 12 }, (_, i) => <span key={i} style={{ background: divergingColor(Math.sin(i * 2.3) * 0.9) }} />)}</div>Starts as random numbers</div>
        <span className="ex-arrow">→</span>
        <div className="wf-card"><div className="wf-loop">guess · check · nudge</div>repeated millions of times</div>
        <span className="ex-arrow">→</span>
        <div className="wf-card"><div className="barcode small">{Array.from({ length: 12 }, (_, i) => <span key={i} style={{ background: divergingColor(i < 4 ? 0.85 : i < 8 ? -0.6 : 0.2) }} />)}</div>A useful fingerprint</div>
      </div>
      <p>
        Every word's numbers begin as random noise. During training the AI guesses the next word, over and over, and after each
        guess the numbers get nudged. Words that finish the same sentences (“I flew to ___”: Lagos, Abuja…) get nudged the same way,
        so they end up with similar fingerprints. <a href="#training">See it happen at stop 7 →</a>
      </p>
    </>
  );
}

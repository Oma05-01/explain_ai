import { useEffect, useMemo, useState } from "react";
import { loadTokenizer, tokenize, countWords } from "./tokenize.js";
import { Takeaway, Pills, tokenColors } from "../../shared/ui.jsx";
import "./tokenization.css";

const examples = [
  { value: "Lagos traffic is bad today", label: "Lagos traffic" },
  { value: "I love jollof rice", label: "Jollof" },
  { value: "unbelievable", label: "unbelievable" },
  { value: "strawberry", label: "strawberry" },
  { value: "Good morning, how are you?", label: "English greeting" },
  { value: "Ẹ kú àárọ̀, ṣé dáadáa ni?", label: "Yoruba greeting" },
];

export default function Tokenization() {
  const [enc, setEnc] = useState(null);
  const [text, setText] = useState(examples[0].value);
  const [showIds, setShowIds] = useState(false);

  useEffect(() => {
    loadTokenizer().then(setEnc);
  }, []);

  const tokens = useMemo(() => (enc && text ? tokenize(enc, text) : []), [enc, text]);
  const words = countWords(text);
  const ratio = words ? tokens.length / words : 0;
  const hasFragments = tokens.some((t) => t.fragment);

  return (
    <div className="tok">
      <label className="tok-input-label" htmlFor="tok-input">Type anything</label>
      <input
        id="tok-input"
        className="tok-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type a sentence in any language…"
        autoComplete="off"
        spellCheck="false"
      />
      <Pills items={examples} active={text} onPick={setText} label="Try an example" />

      <div className="tok-arrow" aria-hidden="true">
        <span>✂</span> the AI cuts it up
      </div>

      <div className="tok-out" aria-live="polite">
        {!enc && <p className="muted">Loading the scissors…</p>}
        {enc && tokens.length === 0 && <p className="muted">Type something above.</p>}
        {tokens.map((t, i) => (
          <span
            key={`${text}-${i}`}
            className={`chip ${t.fragment ? "fragment" : ""}`}
            style={{ background: tokenColors[i % tokenColors.length], animationDelay: `${Math.min(i, 30) * 45}ms` }}
            title={t.fragment ? "Only part of a letter" : `Piece #${i + 1}`}
          >
            <span className="chip-text">{t.label}</span>
            {showIds && <span className="chip-id">{t.id}</span>}
          </span>
        ))}
      </div>

      {enc && tokens.length > 0 && (
        <div className="tok-stats">
          <Stat value={words} label={words === 1 ? "word" : "words"} />
          <span className="tok-stats-arrow" aria-hidden="true">→</span>
          <Stat value={tokens.length} label={tokens.length === 1 ? "piece" : "pieces"} highlight />
          <PieceMeter ratio={ratio} />
        </div>
      )}

      <label className="switch">
        <input type="checkbox" checked={showIds} onChange={(e) => setShowIds(e.target.checked)} />
        <span className="switch-track" aria-hidden="true"><span /></span>
        Show the numbers the AI actually sees
      </label>

      {ratio >= 2 && (
        <Takeaway>
          <strong>Some languages get cut into many more pieces.</strong> The AI learned its pieces mostly from
          English text, so this language is split more finely. More pieces means more cost, less fits in the AI's
          memory, and answers can be weaker.
          {hasFragments && " Dashed pieces are only part of a letter, because accented letters got split too."}
        </Takeaway>
      )}
      {ratio < 2 && (
        <Takeaway>
          Common words stay whole. Rare words get split into reusable parts, like <em>un + belie + vable</em>. The AI
          never sees letters, only pieces. That's why it can struggle to count the r's in “strawberry”.
          {showIds && " Each piece is really just a number: the AI never sees the text at all."}
        </Takeaway>
      )}

      <p className="fine">␣ marks a space. Real tokenizer (used by GPT-4-era models). Every AI has its own, but they all work this way.</p>
    </div>
  );
}

function Stat({ value, label, highlight }) {
  return (
    <div className={`stat ${highlight ? "hl" : ""}`}>
      <span className="stat-num">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

// How many pieces per word, shown as a fill bar. English sits around 1–1.3.
function PieceMeter({ ratio }) {
  const pct = Math.min(100, (ratio / 4) * 100);
  const level = ratio < 1.5 ? "low" : ratio < 2.5 ? "mid" : "high";
  return (
    <div className="meter" aria-label={`${ratio.toFixed(1)} pieces per word`}>
      <div className="meter-track">
        <div className={`meter-fill ${level}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="meter-label">{ratio.toFixed(1)} pieces per word</span>
    </div>
  );
}

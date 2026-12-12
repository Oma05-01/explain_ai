import { useEffect, useMemo, useState } from "react";
import { loadTokenizer, tokenize, countWords, pieceLabel, dictionarySize } from "./tokenize.js";
import { Takeaway, Pills, Explain, ModalButton, tokenColors } from "../../shared/ui.jsx";
import BpeDemo from "./BpeDemo.jsx";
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
  const [picked, setPicked] = useState(0);

  useEffect(() => {
    loadTokenizer().then(setEnc);
  }, []);

  const tokens = useMemo(() => (enc && text ? tokenize(enc, text) : []), [enc, text]);
  const words = countWords(text);
  const ratio = words ? tokens.length / words : 0;
  const hasFragments = tokens.some((t) => t.fragment);
  const pickedIndex = Math.min(picked, Math.max(0, tokens.length - 1));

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
            className={`chip ${t.fragment ? "fragment" : ""} ${showIds ? "pickable" : ""} ${showIds && i === pickedIndex ? "picked" : ""}`}
            style={{ background: tokenColors[i % tokenColors.length], animationDelay: `${Math.min(i, 30) * 45}ms` }}
            title={t.fragment ? "Only part of a letter" : `Piece #${i + 1}`}
            onClick={showIds ? () => setPicked(i) : undefined}
            role={showIds ? "button" : undefined}
            tabIndex={showIds ? 0 : undefined}
            onKeyDown={showIds ? (e) => (e.key === "Enter" || e.key === " ") && setPicked(i) : undefined}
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

      {showIds && enc && tokens.length > 0 && (
        <>
          <Explain title="What do these numbers mean?" open>
            <NumbersExplained enc={enc} tokens={tokens} index={pickedIndex} />
          </Explain>
          <ModalButton label="How were these numbers made?" title="Build a mini dictionary, the way the AI's was built">
            <BpeDemo />
          </ModalButton>
        </>
      )}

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

// Shows that a token's number is just its line in the AI's dictionary.
function NumbersExplained({ enc, tokens, index }) {
  const t = tokens[index];
  const rows = [-2, -1, 0, 1, 2]
    .map((d) => ({ id: t.id + d, label: pieceLabel(enc, t.id + d), me: d === 0 }))
    .filter((r) => r.label !== null);
  return (
    <div className="numx">
      <div className="numx-step">
        <span className="numx-n">1</span>
        <div>
          <strong>Every piece has a line number in the AI's dictionary.</strong> The dictionary has{" "}
          {dictionarySize(enc).toLocaleString()} pieces. Tap any piece above to look it up.
        </div>
      </div>
      <div className="numx-dict" aria-label="Part of the AI's dictionary">
        <div className="numx-dict-head"><span>Line</span><span>Piece</span></div>
        {rows.map((r) => (
          <div key={r.id} className={`numx-dict-row ${r.me ? "me" : ""}`}>
            <span className="numx-id">{r.id}</span>
            <span className="numx-piece">{r.label}</span>
          </div>
        ))}
      </div>
      <p className="ex-caption">Its neighbours in the dictionary have nothing to do with it.</p>

      <div className="numx-step">
        <span className="numx-n">2</span>
        <div><strong>This is all the AI actually receives</strong>: no letters, just these numbers.</div>
      </div>
      <div className="numx-strip">
        {tokens.map((tk, i) => (
          <span key={i} style={{ background: tokenColors[i % tokenColors.length] }} className={i === index ? "me" : ""}>{tk.id}</span>
        ))}
      </div>

      <div className="numx-step">
        <span className="numx-n">3</span>
        <div>
          <strong>The number is only a label, like a house number.</strong> It tells you <em>when</em> the piece was
          added to the dictionary (see below), not what it means. Meaning arrives at the next stop, where each number is
          swapped for a fingerprint. <a href="#vectors">Go to stop 2 →</a>
        </div>
      </div>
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

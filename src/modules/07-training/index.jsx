import { useEffect, useRef, useState } from "react";
import { createModel, step, guess, rightKind, sentences, groups } from "./sim.js";
import { Takeaway, ModalButton } from "../../shared/ui.jsx";
import PracticeExplained from "./PracticeExplained.jsx";
import "./training.css";

// Map units (0–100) → SVG units, leaving room on the right for labels.
const mx = (x) => 10 + x * 3.15;
const my = (y) => 12 + y * 3.76;

export default function Training() {
  const model = useRef(createModel());
  const [, setTick] = useState(0);
  const [last, setLast] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = useRef(null);
  const m = model.current;

  useEffect(() => () => clearTimeout(run.current), []);

  const practise = (total) => {
    if (total === 1) {
      setLast(step(m));
      setTick((t) => t + 1);
      return;
    }
    const frames = total >= 1000 ? 25 : 10;
    const per = Math.ceil(total / frames);
    let done = 0;
    setBusy(true);
    const tick = () => {
      let r = null;
      for (let i = 0; i < per && done < total; i++, done++) r = step(m);
      setLast(r);
      setTick((t) => t + 1);
      if (done < total) run.current = setTimeout(tick, 80);
      else setBusy(false);
    };
    tick();
  };

  const forget = () => {
    clearTimeout(run.current);
    model.current = createModel();
    setLast(null);
    setBusy(false);
    setTick((t) => t + 1);
  };

  // What the game panel shows: the last practice round, or a first look before any training.
  const si = last ? last.si : 0;
  const sentence = sentences[si];
  const odds = last ? last.odds : guess(m, 0);
  const top = [...odds].sort((a, b) => b.p - a.p).slice(0, 4);
  const kindNow = Math.round(
    (sentences.reduce((a, s, i) => a + rightKind(guess(m, i), s.g), 0) / sentences.length) * 100
  );
  const topRightKind = top[0].g === sentence.g;
  const [before, after] = sentence.text.split("___");

  const phase = m.steps === 0 ? 0 : m.steps < 100 ? 1 : m.steps < 600 ? 2 : 3;

  return (
    <div className="tr">
      <div className="tr-stats">
        <div className="tr-stat">
          <span className="tr-num">{m.steps.toLocaleString()}</span>
          <span className="tr-lab">sentences practised</span>
        </div>
        <div className="tr-stat">
          <span className={`tr-num ${kindNow >= 70 ? "good" : kindNow >= 40 ? "warn" : "bad"}`}>{kindNow}%</span>
          <span className="tr-lab">of its guesses are the right kind of word</span>
        </div>
      </div>

      <ModalButton label="What happens during practice?" title="What happens during one round of practice">
        <PracticeExplained />
      </ModalButton>

      <div className="tr-controls">
        <button className="btn primary" onClick={() => practise(1)} disabled={busy}>Practise 1 sentence</button>
        <button className="btn ghost" onClick={() => practise(100)} disabled={busy}>Practise 100</button>
        <button className="btn ghost" onClick={() => practise(1000)} disabled={busy}>Practise 1,000</button>
        <button className="btn ghost" onClick={forget} disabled={m.steps === 0}>Forget everything</button>
      </div>

      <div className="tr-grid">
        <div className="tr-game">
          <div className="tr-panel-title">Guess the next word</div>
          <p className="tr-sentence">
            {before}
            <span className={`tr-blank ${last ? "filled" : ""}`}>{last ? last.answer : "?"}</span>
            {after}
          </p>
          <div className="tr-guess-title">{last ? "The AI had guessed:" : "The AI would guess:"}</div>
          {top.map((o) => (
            <div key={o.w} className={`tr-bar ${last && o.w === last.answer ? "answer" : ""}`}>
              <span className="tr-bar-word">{o.w}</span>
              <span className="tr-bar-track">
                <span className="tr-bar-fill" style={{ width: `${Math.max(3, o.p * 100)}%`, background: groups[o.g].color }} />
              </span>
              <span className="tr-bar-pct">{Math.round(o.p * 100)}%</span>
            </div>
          ))}
          {last && (
            <p className={`tr-verdict ${topRightKind ? "ok" : "no"}`}>
              {topRightKind
                ? `Its top guess was a ${groups[sentence.g].label.toLowerCase()} word. Close enough! Nudged a little closer.`
                : `It guessed “${top[0].w}”: wrong kind of word. Nudged: “${last.answer}” pulled closer, “${top[0].w}” pushed away.`}
            </p>
          )}
        </div>

        <div className="tr-mapwrap">
          <div className="tr-panel-title">The meaning map, forming by itself</div>
          <svg viewBox="0 0 400 400" className="tr-map" role="img" aria-label="Words moving on a map as the AI practises">
            {m.words.map((w) => (
              <g key={w.w} className={`tr-word ${last && w.w === last.answer ? "hit" : ""}`} style={{ transform: `translate(${mx(w.x)}px, ${my(w.y)}px)` }}>
                <circle r={last && w.w === last.answer ? 8 : 6} fill={groups[w.g].color} />
                <text x="10" y="5">{w.w}</text>
              </g>
            ))}
          </svg>
          <div className="tr-legend">
            {Object.entries(groups).map(([k, g]) => (
              <span key={k}><i style={{ background: g.color }} />{g.label}</span>
            ))}
          </div>
        </div>
      </div>

      <Wrongness history={m.history} />

      <Takeaway>
        {phase === 0 && (
          <>A brand-new AI knows nothing. Its guesses are random and its map is a jumble. It plays the same guess-the-next-word game as stop 6, except now it gets told the right answer. Press practise and watch.</>
        )}
        {phase === 1 && (
          <>
            Each round: guess the next word, see the real one, nudge the map a tiny bit. One nudge does almost nothing.
            Try practising 100.
          </>
        )}
        {phase === 2 && (
          <>
            Groups are starting to form, and nobody is drawing them. Words that fit the same gaps keep getting pulled
            toward the same spots. Keep going.
          </>
        )}
        {phase === 3 && (
          <>
            <strong>That's training.</strong> Nobody taught it that jollof is food. It worked it out from which sentences
            jollof finishes. This is where the map in stop 3 and the fingerprints in stop 2 come from. Real AIs do this with
            trillions of words.
          </>
        )}
      </Takeaway>
      <p className="fine">
        Simplified: real training adjusts billions of numbers (called weights) with a method called gradient descent,
        on a map with thousands of directions. The idea is the same: guess, compare, nudge, repeat.
      </p>
    </div>
  );
}

// Small chart: how often it picks the wrong kind of word, falling as it practises.
function Wrongness({ history }) {
  const W = 600, H = 90;
  const pts = history.length > 1 ? history : [history[0] ?? 0.82, history[0] ?? 0.82];
  const n = pts.length;
  const d = pts
    .map((v, i) => `${i === 0 ? "M" : "L"}${((i / (n - 1)) * W).toFixed(1)} ${(8 + (1 - v) * (H - 16)).toFixed(1)}`)
    .join(" ");
  return (
    <div className="tr-chart">
      <div className="tr-panel-title">How often it guesses the wrong kind of word</div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="tr-chart-svg" role="img" aria-label="Wrong guesses over time">
        <line x1="0" y1={H - 8} x2={W} y2={H - 8} className="tr-axis" />
        <path d={d} className="tr-line" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="tr-chart-labels"><span>first sentence</span><span>latest</span></div>
    </div>
  );
}

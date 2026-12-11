import { useMemo, useState } from "react";
import { Takeaway } from "../../shared/ui.jsx";
import "./nextword.css";

const START = "Lagos traffic is usually very";

// A tiny hand-built "language model": what can come next at each step, with base odds.
// Real models score ~100,000 possible pieces at every step.
const adjectives = [
  ["bad", 0.36], ["heavy", 0.27], ["slow", 0.15], ["chaotic", 0.1], ["unpredictable", 0.07], ["light", 0.05],
];
const linkers = [["in", 0.4], ["on", 0.25], ["during", 0.2], ["at", 0.15]];
const endings = {
  in: [["the evenings", 0.45], ["Lekki", 0.25], ["the rainy season", 0.2], ["December", 0.1]],
  on: [["Mondays", 0.45], ["Fridays", 0.35], ["rainy days", 0.2]],
  during: [["rush hour", 0.6], ["the festive season", 0.25], ["the rains", 0.15]],
  at: [["night", 0.3], ["closing time", 0.7]],
};

function optionsFor(picked) {
  if (picked.length === 0) return adjectives;
  if (picked.length === 1) return linkers;
  if (picked.length === 2) return endings[picked[1]];
  if (picked.length === 3) return [[".", 1]];
  return [];
}

// Creativity (temperature): low = always the favourite, high = long shots get a real chance.
function reshape(opts, t) {
  const w = opts.map(([, p]) => Math.pow(p, 1 / t));
  const sum = w.reduce((a, b) => a + b, 0);
  return opts.map(([word], i) => ({ word, p: w[i] / sum }));
}

export default function NextWord() {
  const [picked, setPicked] = useState([]);
  const [temp, setTemp] = useState(1);
  const [flash, setFlash] = useState(null);

  const opts = optionsFor(picked);
  const dist = useMemo(() => reshape(opts, temp), [opts, temp]);
  const done = opts.length === 0;

  const pick = (word) => {
    setFlash(word);
    setPicked((p) => [...p, word]);
  };

  const roll = () => {
    let r = Math.random();
    for (const d of dist) {
      if ((r -= d.p) <= 0) return pick(d.word);
    }
    pick(dist[dist.length - 1].word);
  };

  const creativity = temp < 0.5 ? "Safe" : temp < 1.3 ? "Balanced" : "Wild";

  return (
    <div className="nw">
      <div className="nw-sentence" aria-live="polite">
        <span className="nw-start">{START}</span>
        {picked.map((w, i) => (
          <span key={i} className={`nw-word ${w === "." ? "dot" : ""}`}>{w === "." ? "." : ` ${w}`}</span>
        ))}
        {!done && <span className="nw-caret" aria-hidden="true">▍</span>}
      </div>

      {!done ? (
        <>
          <div className="nw-q">What comes next? The AI scores every option:</div>
          <div className="nw-bars">
            {dist.map((d, i) => (
              <button key={`${picked.length}-${d.word}`} className="nw-row" onClick={() => pick(d.word)} style={{ animationDelay: `${i * 50}ms` }}>
                <span className="nw-label">{d.word === "." ? "· (end)" : d.word}</span>
                <span className="nw-track">
                  <span className="nw-fill" style={{ width: `${d.p * 100}%` }} />
                </span>
                <span className="nw-pct">{Math.round(d.p * 100)}%</span>
              </button>
            ))}
          </div>

          <div className="nw-controls">
            <label className="nw-temp">
              <span>Creativity: <strong>{creativity}</strong></span>
              <input type="range" min="0.2" max="2" step="0.1" value={temp} onChange={(e) => setTemp(+e.target.value)} />
            </label>
            <button className="btn primary" onClick={roll}>Let the AI pick</button>
          </div>
        </>
      ) : (
        <div className="nw-done">
          <p>Sentence finished, one piece at a time.</p>
          <button className="btn primary" onClick={() => setPicked([])}>Start again</button>
        </div>
      )}

      <div className="nw-loop" aria-hidden="true">
        <span>Read everything so far</span><span>→</span><span>Score every option</span><span>→</span>
        <span>Pick one</span><span>→</span><span>Add it</span><span className="nw-back">↺ repeat</span>
      </div>

      <Takeaway>
        {flash && !done && picked.length > 0 ? (
          <>“{flash}” is now part of the text. The AI reads the whole sentence again, including that word, to choose the next one.</>
        ) : done ? (
          <>That's all an AI ever does when it writes: score, pick, add, repeat, thousands of times for a long answer.</>
        ) : (
          <>
            The AI never plans a whole sentence. It only ever guesses the <strong>next piece</strong>. Tap a bar to choose
            yourself, or let the AI roll the dice. Push creativity up and the long shots start winning.
          </>
        )}
      </Takeaway>
      <p className="fine">
        Simplified: the odds are made up, and phrases like “rush hour” are really several pieces. The most likely word
        isn't always the true one, which is how AI can sound confident and still be wrong.
      </p>
    </div>
  );
}

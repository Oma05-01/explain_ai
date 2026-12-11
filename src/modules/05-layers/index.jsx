import { useEffect, useRef, useState } from "react";
import { Takeaway, Pills } from "../../shared/ui.jsx";
import "./layers.css";

// The AI as a 6-floor building. Each floor reads a shared clipboard and may add a note.
// `notes[i]` is what floor i+1 adds; `same: true` means it looked but added nothing new.
// `breaks` says what the answer becomes if that floor is removed (floors not listed don't matter much).
const questions = {
  state: {
    label: "Which state is Lekki in?",
    prompt: "Lekki is in the state of",
    input: "Lekki",
    notes: [
      { text: "“Lekki” is the name of a place." },
      { text: "It's an area in Lagos." },
      { text: "So Lekki is in Lagos State." },
      { text: "The question wants a state: Lagos State fits.", same: true },
      { text: "Double-checks: nothing new.", same: true },
      { text: "Ready to say: “Lagos”." },
    ],
    answer: "Lagos State",
    breaks: { 1: "I'm not sure, I don't know “Lekki”.", 3: "Lagos (the city, not the state)" },
  },
  capital: {
    label: "The capital of the state where Lekki is…",
    prompt: "The capital of the state where Lekki is, is",
    input: "Lekki",
    notes: [
      { text: "“Lekki” is the name of a place." },
      { text: "It's an area in Lagos." },
      { text: "So Lekki is in Lagos State." },
      { text: "The question wants that state's capital." },
      { text: "The capital of Lagos State is Ikeja." },
      { text: "Ready to say: “Ikeja”." },
    ],
    answer: "Ikeja",
    breaks: { 1: "I'm not sure, I don't know “Lekki”.", 3: "Abuja (it lost track of which state)", 5: "Lagos State (stuck one step short)" },
  },
  airport: {
    label: "Harder: …which airport is in that capital?",
    prompt: "The capital of the state where Lekki is has which airport?",
    input: "Lekki",
    notes: [
      { text: "“Lekki” is the name of a place." },
      { text: "It's an area in Lagos." },
      { text: "So Lekki is in Lagos State." },
      { text: "The question wants the capital, then an airport." },
      { text: "The capital of Lagos State is Ikeja." },
      { text: "Out of floors! The airport step never happened." },
    ],
    answer: "Ikeja?",
    incomplete: true,
    breaks: { 1: "I'm not sure, I don't know “Lekki”.", 3: "Abuja?", 5: "Lagos State?" },
    // With "think out loud", the first two steps are already written down, so the building starts further along.
    thinking: {
      input: "Ikeja",
      written: "Lekki is in Lagos State, and its capital is Ikeja.",
      notes: [
        { text: "“Ikeja” is a place (already worked out on paper)." },
        { text: "Ikeja is the capital of Lagos State.", same: true },
        { text: "The question now only needs: which airport is in Ikeja?" },
        { text: "The big airport in Ikeja is Murtala Muhammed International." },
        { text: "Double-checks: nothing new.", same: true },
        { text: "Ready to say: “Murtala Muhammed”." },
      ],
      answer: "Murtala Muhammed International Airport",
      breaks: { 1: "I'm not sure.", 4: "Ikeja Airport? (half remembered)" },
    },
  },
};

const pills = Object.entries(questions).map(([value, q]) => ({ value, label: q.label }));
const FLOORS = 6;

// Floor geometry (SVG units). Floor 1 is at the bottom.
const FX = 40, FW = 230, FH = 50, GAP = 6, GROUND = 420;
const floorY = (f) => GROUND - f * (FH + GAP);

export default function Layers() {
  const [qKey, setQKey] = useState("capital");
  const [thinking, setThinking] = useState(false);
  const [floor, setFloor] = useState(0);
  const [removed, setRemoved] = useState([]);
  const [playing, setPlaying] = useState(false);
  const timer = useRef(null);

  const base = questions[qKey];
  const q = thinking && base.thinking ? { ...base, ...base.thinking } : base;

  // What each floor actually contributes, given any removed floors.
  const firstBreak = removed.filter((f) => q.breaks[f]).sort((a, b) => a - b)[0];
  const floorNotes = q.notes.map((n, i) => {
    const f = i + 1;
    if (removed.includes(f)) {
      return { text: q.breaks[f] ? "Floor removed. Its step is missing!" : "Floor removed, but nothing important lived here.", gone: true };
    }
    if (firstBreak && f > firstBreak && !n.same) {
      return { text: "Can't continue properly: an earlier step is missing.", stuck: true };
    }
    return n;
  });
  const answer = firstBreak ? q.breaks[firstBreak] : q.answer;
  const status = firstBreak ? "wrong" : q.incomplete ? "incomplete" : "right";

  const reset = () => { setPlaying(false); setFloor(0); };
  const pickQuestion = (k) => { setQKey(k); setThinking(false); setRemoved([]); reset(); };
  const toggleFloor = (f) => {
    if (f === FLOORS) return;
    setRemoved((r) => (r.includes(f) ? r.filter((x) => x !== f) : [...r, f]));
  };

  useEffect(() => {
    if (!playing) return;
    if (floor >= FLOORS) { setPlaying(false); return; }
    timer.current = setTimeout(() => setFloor((f) => f + 1), floor === 0 ? 350 : 750);
    return () => clearTimeout(timer.current);
  }, [playing, floor]);

  const play = () => { setFloor(0); setPlaying(true); };
  const clipY = floor === 0 ? GROUND + 26 : floorY(floor) + FH / 2;

  return (
    <div className="ly">
      <Pills items={pills} active={qKey} onPick={pickQuestion} label="Pick a question" />

      {base.thinking && (
        <label className="switch">
          <input type="checkbox" checked={thinking} onChange={(e) => { setThinking(e.target.checked); setRemoved([]); reset(); }} />
          <span className="switch-track" aria-hidden="true"><span /></span>
          Let the AI think out loud first
        </label>
      )}

      <div className="ly-prompt">
        <span className="ly-prompt-label">Question going in</span>
        {q.prompt}
        {thinking && q.written && (
          <div className="ly-written">
            <span>Written out first:</span> {q.written}
          </div>
        )}
      </div>

      <div className="ly-grid">
        <div className="ly-buildingwrap">
          <svg viewBox="0 0 340 470" className="ly-building" role="img" aria-label={`A ${FLOORS}-floor building; the clipboard is on floor ${floor}`}>
            <polygon points={`${FX - 10},${floorY(FLOORS) - 4} ${FX + FW / 2},${floorY(FLOORS) - 44} ${FX + FW + 10},${floorY(FLOORS) - 4}`} className="ly-roof" />
            {status !== "right" || floor < FLOORS ? null : (
              <text x={FX + FW / 2} y={floorY(FLOORS) - 16} textAnchor="middle" className="ly-roof-text">answer ↑</text>
            )}
            {Array.from({ length: FLOORS }, (_, i) => {
              const f = i + 1;
              const n = floorNotes[i];
              const state = removed.includes(f) ? "gone" : f < floor ? "done" : f === floor ? "now" : "todo";
              return (
                <g
                  key={f}
                  className={`ly-floor ${state} ${f === FLOORS ? "top" : ""}`}
                  onClick={() => toggleFloor(f)}
                  role={f === FLOORS ? undefined : "button"}
                  tabIndex={f === FLOORS ? undefined : 0}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && toggleFloor(f)}
                  aria-label={f === FLOORS ? "Top floor" : `${removed.includes(f) ? "Put back" : "Remove"} floor ${f}`}
                >
                  <rect x={FX} y={floorY(f)} width={FW} height={FH} rx="6" />
                  <text x={FX + 14} y={floorY(f) + 21} className="ly-floor-name">{f === FLOORS ? "Top floor" : `Floor ${f}`}</text>
                  <text x={FX + 14} y={floorY(f) + 38} className="ly-floor-sub">
                    {state === "gone" ? "removed (tap to put back)" : f <= floor ? (n.stuck ? "stuck" : n.same ? "checked, nothing new" : "added a note") : f === FLOORS ? "picks the next word" : "tap to remove"}
                  </text>
                  {[0, 1, 2].map((w) => (
                    <rect key={w} x={FX + FW - 62 + w * 18} y={floorY(f) + 14} width="12" height="18" rx="2" className="ly-window" />
                  ))}
                </g>
              );
            })}
            <line x1="10" y1={GROUND + 2} x2="330" y2={GROUND + 2} className="ly-ground" />
            <g className="ly-input" transform={`translate(${FX + FW / 2} ${GROUND + 30})`}>
              <rect x="-46" y="-15" width="92" height="30" rx="8" />
              <text textAnchor="middle" y="5">{q.input}</text>
            </g>
            <g className="ly-clip" style={{ transform: `translate(${FX + FW + 34}px, ${clipY}px)` }}>
              <rect x="-16" y="-20" width="32" height="40" rx="4" />
              <rect x="-7" y="-24" width="14" height="7" rx="2" className="ly-clip-top" />
              <line x1="-9" y1="-6" x2="9" y2="-6" /><line x1="-9" y1="2" x2="9" y2="2" /><line x1="-9" y1="10" x2="4" y2="10" />
            </g>
          </svg>
          <p className="ly-caption" aria-live="polite">
            {floor === 0 ? `“${q.input}” enters at the ground floor.` : `${floor === FLOORS ? "Top floor" : `Floor ${floor}`}: ${floorNotes[floor - 1].text}`}
          </p>
          <div className="ly-controls">
            <button className="btn primary" onClick={() => setFloor((f) => Math.min(FLOORS, f + 1))} disabled={floor >= FLOORS || playing}>
              Go up a floor
            </button>
            <button className="btn ghost" onClick={play} disabled={playing}>Play all</button>
            <button className="btn ghost" onClick={reset}>Start again</button>
          </div>
        </div>

        <div className="ly-side">
          <div className="ly-clipboard">
            <div className="ly-panel-title">The shared clipboard</div>
            {floor === 0 && <p className="ly-empty">Only the word “{q.input}” so far. Go up a floor.</p>}
            <ol className="ly-notes">
              {floorNotes.slice(0, floor).map((n, i) => (
                <li
                  key={`${qKey}-${thinking}-${i}-${removed.join()}`}
                  className={`${n.same ? "same" : ""} ${n.gone ? "gone" : ""} ${n.stuck ? "stuck" : ""} ${i === floor - 1 ? "new" : ""}`}
                >
                  <span className="ly-note-floor">{i + 1 === FLOORS ? "Top" : `F${i + 1}`}</span>
                  {n.text}
                </li>
              ))}
            </ol>
          </div>

          <div className={`ly-answer ${floor >= FLOORS ? `show ${status}` : ""}`} aria-live="polite">
            <div className="ly-panel-title">Answer</div>
            {floor >= FLOORS ? (
              <>
                <p className="ly-answer-text">{answer}</p>
                <p className="ly-answer-why">
                  {status === "right" && "Every step happened, one floor building on the last."}
                  {status === "wrong" && "A floor that held a key step was removed, so the chain broke."}
                  {status === "incomplete" && "Three steps needed, but the building ran out of floors. Try “think out loud”."}
                </p>
              </>
            ) : (
              <p className="ly-empty">Appears when the clipboard reaches the top.</p>
            )}
          </div>

          <p className="ly-links">
            On every floor, words also look at each other (<a href="#attention">stop 4</a>). The top floor hands its guess to{" "}
            <a href="#next-word">stop 6</a>.
          </p>
        </div>
      </div>

      <Takeaway>
        {status === "wrong" && floor >= FLOORS ? (
          <>
            Floors depend on each other: remove one that held a key step and every floor above it loses its footing.
            Removing an unimportant floor barely matters. Try a different one.
          </>
        ) : thinking ? (
          <>
            Writing the first steps down gave the building a head start, so its floors only had one step left. That's why
            AI gets smarter when it “thinks out loud” before answering.
          </>
        ) : (
          <>
            One floor can only do a little. Understanding is built in steps: place → state → capital. Each floor reads the
            clipboard, adds what it knows, and passes it up. Try removing a floor, or the harder question.
          </>
        )}
      </Takeaway>
      <p className="fine">
        Simplified: real models have dozens to over a hundred floors, and the “clipboard” is a list of numbers, not
        sentences. Researchers have traced chains like this one inside real models.
      </p>
    </div>
  );
}

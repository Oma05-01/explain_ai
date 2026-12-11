import { useEffect, useMemo, useState } from "react";
import { sentences, handbookTitle } from "../../shared/handbook.js";
import { Takeaway } from "../../shared/ui.jsx";
import "./rag.css";

const labels = {
  1: "Opening hours", 2: "Sunday hours", 3: "Cooking time", 4: "Lekki & Ajah delivery", 5: "Outside Lekki",
  6: "Refunds", 7: "Hygiene rules", 8: "Suya time", 9: "Lost items", 10: "Complaints",
};
const topicColor = {
  hours: "var(--g-places)", food: "var(--g-food)", delivery: "var(--g-transport)",
  money: "var(--g-weather)", staff: "var(--g-feelings)", front: "var(--g-tech)",
};

const presets = [
  {
    q: "What time do you close on Sunday?", x: 24, y: 26,
    answer: "On Sundays we close at 6pm. On other days it's 9pm.",
    guess: "We close at 10pm every day.",
  },
  {
    q: "Can I get my money back?", x: 56, y: 40,
    answer: "Yes, within 7 days, as long as you show your receipt.",
    guess: "Yes, refunds are available within 30 days, no questions asked.",
  },
  {
    q: "Do you deliver to Ajah?", x: 74, y: 72,
    answer: "Yes. Our own riders deliver within Lekki and Ajah.",
    guess: "Sorry, we only deliver within Victoria Island.",
  },
  {
    q: "How long will my jollof take?", x: 72, y: 26,
    answer: "About 20 minutes, because every order is cooked fresh.",
    guess: "Your jollof will be ready in 5 minutes.",
  },
];

// ---- Simple meaning-ish search for questions people type themselves -------------
const synonyms = {
  money: "refund", refund: "refund", back: "refund", receipt: "refund", return: "refund",
  close: "close", shut: "close", open: "open", hour: "open", time: "open", sunday: "sunday",
  deliver: "deliver", delivery: "deliver", rider: "deliver", ajah: "ajah", lekki: "lekki",
  jollof: "jollof", food: "jollof", cook: "cook", long: "cook", suya: "suya", grill: "suya",
  lost: "lost", forgot: "lost", complain: "complaint", complaint: "complaint", manager: "complaint",
  wash: "wash", hand: "wash", cap: "cap", hygiene: "wash",
};
const norm = (w) => {
  let s = w.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (s.length > 4) s = s.replace(/(ing|ed|es|s)$/, "");
  return synonyms[s] ?? null;
};
const termsOf = (text) => new Set(text.split(/\s+/).map(norm).filter(Boolean));
const chunkTerms = Object.fromEntries(sentences.map((s) => [s.id, termsOf(s.text)]));

function searchTyped(text) {
  const qt = termsOf(text);
  const scored = sentences
    .map((s) => ({ s, score: [...qt].filter((t) => chunkTerms[s.id].has(t)).length }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!scored.length) return { x: 50, y: 50, found: [] };
  const top = scored.slice(0, 2);
  const x = top.reduce((a, r) => a + r.s.x, 0) / top.length + 4;
  const y = top.reduce((a, r) => a + r.s.y, 0) / top.length - 4;
  return { x, y, found: top.map((r) => r.s.id) };
}

// Map units (0–100) → SVG.
const px = (x) => 30 + x * 5.4;
const py = (y) => 20 + y * 4.2;

export default function Rag() {
  const [qIndex, setQIndex] = useState(1);
  const [typed, setTyped] = useState("");
  const [asked, setAsked] = useState(null); // a typed question after pressing Ask
  const [lookup, setLookup] = useState(true);
  const [stage, setStage] = useState(0);

  const current = asked ?? presets[qIndex];

  // Where the question lands and which chunks are nearest.
  const result = useMemo(() => {
    if (current.typedResult) return current.typedResult;
    const ranked = sentences
      .map((s) => ({ id: s.id, d: Math.hypot(s.x - current.x, s.y - current.y) }))
      .sort((a, b) => a.d - b.d);
    return { x: current.x, y: current.y, found: ranked.slice(0, 2).map((r) => r.id) };
  }, [current]);

  // Play the steps one after another whenever the question changes.
  useEffect(() => {
    setStage(0);
    const timers = [1, 2, 3].map((s) => setTimeout(() => setStage(s), s * 650));
    return () => timers.forEach(clearTimeout);
  }, [current, lookup]);

  const askTyped = (e) => {
    e.preventDefault();
    if (!typed.trim()) return;
    const r = searchTyped(typed);
    setAsked({ q: typed.trim(), typedResult: r });
  };

  const byId = Object.fromEntries(sentences.map((s) => [s.id, s]));
  const found = lookup ? result.found : [];
  const answer = asked
    ? result.found.length
      ? lookup ? "The AI would now answer using the chunks on its desk." : "Without looking, the AI would have to guess."
      : "Nothing in the handbook matches. A good AI should say “I don't know” instead of guessing."
    : lookup ? current.answer : current.guess;

  const steps = ["Your question", "Find the closest chunks", "Put them on the AI's desk", "Answer"];

  return (
    <div className="rag">
      <div className="rag-qs" role="group" aria-label="Pick a question">
        {presets.map((p, i) => (
          <button key={p.q} className={`pill ${!asked && qIndex === i ? "on" : ""}`} onClick={() => { setAsked(null); setTyped(""); setQIndex(i); }}>
            {p.q}
          </button>
        ))}
      </div>
      <form className="rag-ask" onSubmit={askTyped}>
        <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="…or ask your own question about the kitchen" aria-label="Your question" />
        <button className="btn primary" type="submit" disabled={!typed.trim()}>Ask</button>
      </form>

      <label className="switch">
        <input type="checkbox" checked={lookup} onChange={(e) => setLookup(e.target.checked)} />
        <span className="switch-track" aria-hidden="true"><span /></span>
        Let the AI look it up first
      </label>

      <ol className="rag-steps" aria-hidden="true">
        {steps.map((s, i) => (
          <li key={s} className={`${stage >= i ? "on" : ""} ${!lookup && (i === 1 || i === 2) ? "skip" : ""}`}>
            <span>{i + 1}</span>{s}
          </li>
        ))}
      </ol>

      <div className="rag-grid">
        <div className="rag-mapwrap">
          <div className="rag-panel-title">The handbook, as a map of meaning</div>
          <svg viewBox="0 0 600 450" className="rag-map" role="img" aria-label="Handbook chunks on a meaning map, with the question placed among them">
            {lookup && stage >= 1 && found.map((id) => (
              <line key={id} x1={px(result.x)} y1={py(result.y)} x2={px(byId[id].x)} y2={py(byId[id].y)} className="rag-link" />
            ))}
            {sentences.map((s) => {
              const hit = lookup && stage >= 1 && found.includes(s.id);
              return (
                <g key={s.id} className={`rag-chunk ${hit ? "hit" : ""}`} transform={`translate(${px(s.x)} ${py(s.y)})`}>
                  <circle r={hit ? 11 : 8} fill={topicColor[s.topic]} />
                  <text x={s.x > 65 ? -14 : 14} y="5" textAnchor={s.x > 65 ? "end" : "start"}>{labels[s.id]}</text>
                </g>
              );
            })}
            <g className="rag-q" transform={`translate(${px(result.x)} ${py(result.y)})`}>
              <circle r="13" />
              <text y="5" textAnchor="middle">?</text>
            </g>
          </svg>
        </div>

        <div className="rag-side">
          <div className={`rag-desk ${stage >= 2 ? "show" : ""}`}>
            <div className="rag-panel-title">The AI's desk</div>
            <div className="rag-desk-q"><strong>Question:</strong> {current.q}</div>
            {lookup ? (
              found.length ? (
                found.map((id, i) => {
                  const match = Math.round(Math.max(0.05, 1 - Math.hypot(byId[id].x - result.x, byId[id].y - result.y) / 60) * 100);
                  return (
                  <div key={id} className={`rag-card ${match < 60 ? "weak" : ""}`} style={{ animationDelay: `${i * 120}ms`, borderColor: topicColor[byId[id].topic] }}>
                    <span className="rag-card-tag">From the handbook · {match}% match{match < 60 ? " (weak, probably not useful)" : ""}</span>
                    {byId[id].text}
                  </div>
                  );
                })
              ) : (
                <div className="rag-empty">No matching chunks found.</div>
              )
            ) : (
              <div className="rag-empty">Nothing looked up. The AI only has what it remembers from training.</div>
            )}
          </div>

          <div className={`rag-answer ${stage >= 3 ? "show" : ""} ${lookup ? "good" : "made-up"}`} aria-live="polite">
            <div className="rag-panel-title">
              Answer {lookup ? <span className="badge good">based on the handbook</span> : <span className="badge bad">guessed, no sources</span>}
            </div>
            <p>{answer}</p>
          </div>
        </div>
      </div>

      <Takeaway>
        {lookup ? (
          <>
            This is <strong>RAG</strong> (retrieval-augmented generation): find the closest chunks first, then answer from
            them. Notice “money back” found “Refunds” even though the words differ. The search uses meaning, like the map at
            stop 3.
          </>
        ) : (
          <>
            Without looking it up, the AI still answers <strong>confidently</strong>, but it's guessing. It has never seen
            this kitchen's handbook. That's how made-up answers (“hallucinations”) happen.
          </>
        )}
      </Takeaway>
      <p className="fine">{handbookTitle} is made up for this demo. Questions you type are matched with a simple word-meaning list, not a real AI model.</p>
    </div>
  );
}

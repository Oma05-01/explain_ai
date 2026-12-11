import { useEffect, useState } from "react";
import { checkpoints } from "./flow/checkpoints.js";
import RouteBar from "./flow/RouteBar.jsx";
import Checkpoint from "./flow/Checkpoint.jsx";

const ready = checkpoints.filter((c) => c.ready);

function stepFromHash() {
  const id = window.location.hash.replace("#", "");
  const i = ready.findIndex((c) => c.id === id);
  return i >= 0 ? i : 0;
}

export default function App() {
  const [step, setStep] = useState(stepFromHash);

  useEffect(() => {
    const onHash = () => setStep(stepFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = (i) => {
    const next = Math.max(0, Math.min(ready.length - 1, i));
    window.location.hash = ready[next].id;
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const current = ready[step];

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="brand-dot" aria-hidden="true" />
          How AI works
        </div>
        <p className="tagline">A journey from your words to the AI's answer. Tap, drag and play — no maths needed.</p>
      </header>

      <RouteBar checkpoints={checkpoints} currentId={current.id} onSelect={(id) => go(ready.findIndex((c) => c.id === id))} />

      <main>
        <Checkpoint key={current.id} number={step + 1} checkpoint={current} />
      </main>

      <nav className="step-nav" aria-label="Checkpoint navigation">
        <button className="btn ghost" onClick={() => go(step - 1)} disabled={step === 0}>
          ← Back
        </button>
        <span className="step-count">
          Stop {step + 1} of {ready.length}
        </span>
        {step < ready.length - 1 ? (
          <button className="btn primary" onClick={() => go(step + 1)}>
            Next: {ready[step + 1].short} →
          </button>
        ) : (
          <span className="soon-note">More stops coming soon</span>
        )}
      </nav>
    </div>
  );
}

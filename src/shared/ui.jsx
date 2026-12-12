// Small building blocks reused by every checkpoint.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { track } from "./track.js";

// Which stop a component is on, so panels and feedback can say where they were used.
export const StopContext = createContext("unknown");

// Soft colours used to tell neighbouring tokens apart.
export const tokenColors = [
  "var(--tok-1)",
  "var(--tok-2)",
  "var(--tok-3)",
  "var(--tok-4)",
  "var(--tok-5)",
  "var(--tok-6)",
];

// A short "what just happened" note under an interactive stage.
export function Takeaway({ children }) {
  return (
    <div className="takeaway">
      <div>{children}</div>
    </div>
  );
}

// A "What does this mean?" panel: closed by default so the page stays visual,
// opened when a visitor wants the explanation. Put a picture inside, not paragraphs.
// Each opening is recorded, which shows which explanations people need most.
export function Explain({ title, children, open = false, kind = "panel" }) {
  const stop = useContext(StopContext);
  const onToggle = (e) => {
    if (e.currentTarget.open) track({ type: kind === "faq" ? "faq_open" : "panel_open", stop, title });
  };
  return (
    <details className={`explain ${kind}`} open={open} onToggle={onToggle}>
      <summary>
        <span className="explain-q" aria-hidden="true">?</span>
        {title}
      </summary>
      <div className="explain-body">{children}</div>
    </details>
  );
}

// "People often ask…": questions with ready-made visual answers.
export function Faq({ items }) {
  if (!items?.length) return null;
  return (
    <section className="faq" aria-label="Common questions">
      <h2 className="faq-title">People often ask…</h2>
      {items.map((it) => (
        <Explain key={it.q} title={it.q} kind="faq">
          {it.a}
        </Explain>
      ))}
    </section>
  );
}

// "Was this clear?" at the end of every stop.
export function Feedback() {
  const stop = useContext(StopContext);
  const [state, setState] = useState("ask"); // ask | confused | thanks
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const yes = () => {
    track({ type: "feedback", stop, clear: true });
    setState("thanks");
  };
  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("Tell us what was confusing, or press Skip.");
      return;
    }
    track({ type: "feedback", stop, clear: false, text: text.trim().slice(0, 1000) });
    setState("thanks");
  };
  const skip = () => {
    track({ type: "feedback", stop, clear: false });
    setState("thanks");
  };

  return (
    <div className="fb" aria-live="polite">
      {state === "ask" && (
        <>
          <span className="fb-q">Was this stop clear?</span>
          <button className="btn ghost small" onClick={yes}>Yes, clear</button>
          <button className="btn ghost small" onClick={() => setState("confused")}>Not really</button>
        </>
      )}
      {state === "confused" && (
        <form className="fb-form" onSubmit={send}>
          <label htmlFor={`fb-${stop}`} className="fb-q">What confused you? Your words help us add the right explanation.</label>
          <textarea
            id={`fb-${stop}`}
            value={text}
            onChange={(e) => { setText(e.target.value); setError(""); }}
            rows={3}
            maxLength={1000}
            placeholder="e.g. I don't get why the numbers change…"
          />
          {error && <span className="fb-error">{error}</span>}
          <span className="fb-note">Please don't include personal details.</span>
          <div className="fb-actions">
            <button className="btn primary small" type="submit">Send</button>
            <button className="btn ghost small" type="button" onClick={skip}>Skip</button>
          </div>
        </form>
      )}
      {state === "thanks" && <span className="fb-q">Thanks! That helps make this better.</span>}
    </div>
  );
}

// A popup window over the page. Closes with ×, the Escape key, or a tap outside it.
// Use it for deeper explanations so each stop stays uncluttered.
export function Modal({ open, onClose, title, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.body.classList.add("modal-open");
    } else if (!open && d.open) {
      d.close();
    }
    return () => document.body.classList.remove("modal-open");
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onClose={() => { document.body.classList.remove("modal-open"); onClose(); }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button className="modal-x" onClick={onClose} aria-label="Close">×</button>
      </div>
      <div className="modal-body">{open && children}</div>
    </dialog>
  );
}

// A button that opens a popup. Each opening is recorded like the "?" panels.
export function ModalButton({ label, title, children }) {
  const stop = useContext(StopContext);
  const [open, setOpen] = useState(false);
  const show = () => {
    track({ type: "modal_open", stop, title });
    setOpen(true);
  };
  return (
    <>
      <button className="modal-btn" onClick={show}>
        <span className="explain-q" aria-hidden="true">i</span>
        {label}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={title}>
        {children}
      </Modal>
    </>
  );
}

// Click-through steps inside a popup. steps: [{ title, visual, text }]
export function Stepper({ steps }) {
  const [i, setI] = useState(0);
  const s = steps[i];
  return (
    <div className="stepper">
      <div className="stepper-dots" role="tablist" aria-label="Steps">
        {steps.map((st, k) => (
          <button
            key={k}
            role="tab"
            aria-selected={k === i}
            aria-label={`Step ${k + 1}: ${st.title}`}
            className={`stepper-dot ${k === i ? "on" : k < i ? "done" : ""}`}
            onClick={() => setI(k)}
          />
        ))}
      </div>
      <div className="stepper-panel" key={i}>
        <div className="stepper-count">Step {i + 1} of {steps.length}</div>
        <h3>{s.title}</h3>
        <div className="stepper-visual">{s.visual}</div>
        <p>{s.text}</p>
      </div>
      <div className="stepper-nav">
        <button className="btn ghost small" onClick={() => setI(i - 1)} disabled={i === 0}>← Back</button>
        {i < steps.length - 1 ? (
          <button className="btn primary small" onClick={() => setI(i + 1)}>Next →</button>
        ) : (
          <button className="btn ghost small" onClick={() => setI(0)}>Start again</button>
        )}
      </div>
    </div>
  );
}

// A row of quick-pick buttons.
export function Pills({ items, active, onPick, label }) {
  return (
    <div className="pills" role="group" aria-label={label}>
      {items.map((it) => (
        <button
          key={it.value}
          className={`pill ${active === it.value ? "on" : ""}`}
          onClick={() => onPick(it.value)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

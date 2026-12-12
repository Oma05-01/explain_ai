import { StopContext, Faq, Feedback } from "../shared/ui.jsx";

// Shared frame for every checkpoint: number, headline, one-line idea, the interactive stage,
// then common questions and a "was this clear?" check.
export default function Checkpoint({ number, checkpoint }) {
  const { id, title, idea, Component, faq } = checkpoint;
  return (
    <StopContext.Provider value={id}>
      <section className="checkpoint">
        <div className="cp-head">
          <span className="cp-num">Stop {number}</span>
          <h1>{title}</h1>
          <p className="cp-idea">{idea}</p>
        </div>
        <div className="cp-stage">
          <Component />
        </div>
        <Faq items={faq} />
        <Feedback key={id} />
      </section>
    </StopContext.Provider>
  );
}

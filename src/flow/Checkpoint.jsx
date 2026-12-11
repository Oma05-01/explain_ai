// Shared frame for every checkpoint: number, headline, one-line idea, then the interactive stage.
export default function Checkpoint({ number, checkpoint }) {
  const { title, idea, Component } = checkpoint;
  return (
    <section className="checkpoint">
      <div className="cp-head">
        <span className="cp-num">Stop {number}</span>
        <h1>{title}</h1>
        <p className="cp-idea">{idea}</p>
      </div>
      <div className="cp-stage">
        <Component />
      </div>
    </section>
  );
}

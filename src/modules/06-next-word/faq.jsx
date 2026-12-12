import { Bars, Pair, Flow } from "../../shared/visuals.jsx";

const base = [["bad", 0.36], ["heavy", 0.27], ["slow", 0.15], ["chaotic", 0.1], ["light", 0.05]];
const reshape = (t) => {
  const w = base.map(([, p]) => Math.pow(p, 1 / t));
  const s = w.reduce((a, b) => a + b, 0);
  return base.map(([word], i) => ({ label: word, value: w[i] / s }));
};

export default [
  {
    q: "What does “creativity” actually change?",
    a: (
      <>
        <Pair
          left={{ title: "Safe", children: <Bars rows={reshape(0.3)} /> }}
          right={{ title: "Wild", children: <Bars rows={reshape(2)} /> }}
        />
        <p>
          It doesn't add new ideas. It reshapes the odds. Safe makes the favourite almost certain, while Wild flattens the
          bars so long shots get picked more often. The usual name for this setting is “temperature”.
        </p>
      </>
    ),
  },
  {
    q: "If it only picks one word at a time, can it plan ahead?",
    a: (
      <>
        <Flow
          steps={[
            { title: "Before writing a line", sub: "an ending is already likely", tone: "accent" },
            { title: "Words are picked", sub: "that lead toward it" },
            { title: "The line lands there", tone: "good" },
          ]}
        />
        <p>
          A bit, yes. It still writes one piece at a time, but researchers have caught models choosing a rhyming word
          before writing the line that leads to it. The plan lives in its numbers rather than on the page.
        </p>
      </>
    ),
  },
  {
    q: "Why does AI sometimes say wrong things so confidently?",
    a: (
      <>
        <Bars
          rows={[
            { label: "Sydney", value: 0.55, color: "var(--bad)" },
            { label: "Canberra (correct)", value: 0.4, color: "var(--good)" },
            { label: "Melbourne", value: 0.05 },
          ]}
          caption="“The capital of Australia is ___”, illustrative odds"
        />
        <p>
          Its odds measure what text usually looks like, not what's true. A famous city that's mentioned a lot can
          outscore the right answer, and the AI writes it just as smoothly. Stop 9 shows one fix: looking things up first.
        </p>
      </>
    ),
  },
];

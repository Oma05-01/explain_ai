import { Bars, Chips, Pair } from "../../shared/visuals.jsx";

export default [
  {
    q: "Where do the percentages come from?",
    a: (
      <>
        <Bars
          rows={[
            { label: "“bad” × Lagos", value: 1.0 / 3.5, display: "score 1.0" },
            { label: "“bad” × traffic", value: 1, display: "score 3.5", strong: true },
            { label: "“bad” × is", value: 2.1 / 3.5, display: "score 2.1" },
            { label: "“bad” × itself", value: 2.4 / 3.5, display: "score 2.4" },
          ]}
          caption="Step 1: how well each word matches what “bad” is looking for"
        />
        <Bars
          rows={[
            { label: "Lagos", value: 0.05 }, { label: "traffic", value: 0.6, strong: true },
            { label: "is", value: 0.15 }, { label: "itself", value: 0.2 },
          ]}
          caption="Step 2: scores turned into shares that add up to 100%"
        />
        <p>
          Each word asks a question (“what am I describing?”) and every earlier word carries a label. Better matches get
          bigger scores, and the scores are shared out so they total 100%, with bigger scores getting a much bigger share. The numbers here are illustrative.
        </p>
      </>
    ),
  },
  {
    q: "Why can't a word look at the words after it?",
    a: (
      <>
        <Chips items={[{ t: "Lagos" }, { t: "traffic" }, { t: "is" }, { t: "bad" }, { t: "…", tone: "dashed" }, { t: "…", tone: "dashed" }]} caption="When “bad” is being written, the rest doesn't exist yet" />
        <p>
          Because the AI writes one piece at a time, left to right. When it's working on “bad”, the next words haven't
          been written yet. During training it's blocked from peeking, so it learns to manage without the future.
        </p>
      </>
    ),
  },
  {
    q: "Does each word only look around once?",
    a: (
      <>
        <Pair
          left={{ title: "One “look” tracks grammar", children: <Chips items={[{ t: "bad" }, { t: "→" , tone: "muted"}, { t: "traffic", tone: "good" }]} caption="what does this describe?" /> }}
          right={{ title: "Another tracks the topic", children: <Chips items={[{ t: "today" }, { t: "→", tone: "muted" }, { t: "Lagos", tone: "good" }]} caption="where is this about?" /> }}
        />
        <p>
          No. Real models run dozens of looks side by side (called “heads”), each noticing something different, and they
          do it again on every floor of the building at stop 5.
        </p>
      </>
    ),
  },
];

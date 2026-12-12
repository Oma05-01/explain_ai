import { Stepper } from "../../shared/ui.jsx";
import { Chips, Bars, MiniMap, Pair } from "../../shared/visuals.jsx";
import { groups } from "../../shared/wordSpace.js";

// One round of practice, step by step, for the "What happens during practice?" popup.
const sentence = [{ t: "I" }, { t: "␣ate" }, { t: "␣a" }, { t: "␣plate" }, { t: "␣of" }];
const food = groups.food.color, place = groups.places.color, tech = groups.tech.color, feel = groups.feelings.color;

const steps = [
  {
    title: "Read the text so far",
    visual: <Chips items={[...sentence, { t: "?", tone: "dashed" }]} caption="A real sentence from the practice text, with the next word hidden" />,
    text: "The AI takes a sentence from its practice text and covers up the next word. Its job: guess what comes next.",
  },
  {
    title: "Make a guess",
    visual: (
      <Bars
        rows={[
          { label: "Accra", value: 0.3, color: place },
          { label: "phone", value: 0.22, color: tech },
          { label: "jollof", value: 0.12, color: food },
          { label: "sad", value: 0.09, color: feel },
          { label: "…every other word", value: 0.27, color: "var(--muted)" },
        ]}
        caption="Its odds for the hidden word"
      />
    ),
    text: "It gives every word it knows a chance of being next. A brand-new AI's odds are basically random, so “Accra” might win.",
  },
  {
    title: "Uncover the real word",
    visual: <Chips items={[...sentence, { t: "␣jollof", tone: "good" }]} caption="The sentence actually said “jollof”" />,
    text: "Then it's shown the word that was really there. Nobody explains why. It only gets the answer.",
  },
  {
    title: "Measure how wrong it was",
    visual: (
      <Bars
        rows={[
          { label: "Chance it gave “jollof”", value: 0.12, color: "var(--bad)", display: "12%" },
          { label: "A perfect guess", value: 1, color: "var(--good)", display: "100%" },
        ]}
        caption="The gap between the two is the error"
      />
    ),
    text: "The gap between what it gave the right word (12%) and a perfect guess (100%) is its error. A big gap means a big correction; a near-perfect guess means almost none.",
  },
  {
    title: "Nudge the numbers",
    visual: (
      <MiniMap
        height={190}
        points={[
          { t: "“I ate a plate of…”", x: 40, y: 50, color: "var(--ink)", strong: true },
          { t: "jollof (before)", x: 85, y: 10, color: "var(--line-strong)" },
          { t: "jollof", x: 58, y: 36, color: food, strong: true },
          { t: "Accra (before)", x: 30, y: 72, color: "var(--line-strong)" },
          { t: "Accra", x: 10, y: 95, color: place },
        ]}
        lines={[[1, 2, "pulled closer"], [3, 4, "pushed away"]]}
        caption="On the meaning map: the right word moves toward the sentence, the wrong guess moves away"
      />
    ),
    text: "Every number involved is adjusted a tiny bit, so that next time “jollof” scores higher after this kind of sentence and “Accra” scores lower. In a real AI this happens to billions of numbers at once. Engineers call it gradient descent.",
  },
  {
    title: "Repeat, trillions of times",
    visual: (
      <Pair
        left={{ title: "Before practice", children: <Bars rows={[{ label: "Accra", value: 0.3, color: place }, { label: "phone", value: 0.22, color: tech }, { label: "jollof", value: 0.12, color: food }]} /> }}
        right={{ title: "After lots of practice", tone: "good", children: <Bars rows={[{ label: "jollof", value: 0.31, color: food }, { label: "rice", value: 0.28, color: food }, { label: "Accra", value: 0.01, color: place }]} /> }}
      />
    ),
    text: "One nudge does almost nothing. But after trillions of rounds, food words win after “a plate of”, and the meaning map forms by itself. That's all practice is: guess, compare, nudge, repeat. Close this and try it below.",
  },
];

export default function PracticeExplained() {
  return <Stepper steps={steps} />;
}

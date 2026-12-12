import { Columns, Flow, Pair, Chips } from "../../shared/visuals.jsx";

export default [
  {
    q: "How much text do real AIs practise on?",
    a: (
      <>
        <Columns
          cols={[
            { label: "This page", value: 0.004, display: "2,000 rounds", color: "var(--muted)" },
            { label: "A lifetime of heavy reading", value: 0.02, display: "≈ 200M words" },
            { label: "A large AI", value: 1, display: "15 trillion pieces" },
          ]}
          caption="Not to scale: the last bar would be about 50,000 times taller than the middle one"
        />
        <p>
          Meta's Llama 3 models practised on about 15 trillion pieces of text. Reading that non-stop, day and night, would
          take a person more than 80,000 years.
        </p>
      </>
    ),
  },
  {
    q: "Does it remember every sentence it practised on?",
    a: (
      <>
        <Flow
          steps={[
            { title: "Trillions of sentences", sub: "read once or a few times" },
            { title: "Patterns kept", sub: "in the numbers", tone: "accent" },
            { title: "Most exact sentences", sub: "not stored", tone: "muted" },
          ]}
        />
        <p>
          Mostly no. It keeps patterns, like which words go together, not copies. But text it saw many times, like famous
          quotes, can stick word for word. That's a known privacy and copyright concern.
        </p>
      </>
    ),
  },
  {
    q: "Does the AI keep learning when I chat with it?",
    a: (
      <>
        <Pair
          left={{ title: "Training (months)", tone: "good", children: <Chips items={[{ t: "guess" }, { t: "check" }, { t: "nudge" }]} caption="numbers change" /> }}
          right={{ title: "Chatting with you", children: <Chips items={[{ t: "read" }, { t: "answer", tone: "muted" }]} caption="numbers stay frozen" /> }}
        />
        <p>
          Not during the chat. Its numbers are frozen once training ends, and it only “remembers” what's in the current
          conversation. Some companies may use chats to train a future version, depending on your settings, but the
          model you're talking to doesn't change.
        </p>
      </>
    ),
  },
];

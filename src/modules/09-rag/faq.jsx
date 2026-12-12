import { Flow, Pair, Chips } from "../../shared/visuals.jsx";

export default [
  {
    q: "Is this how chatbots search the web?",
    a: (
      <>
        <Flow
          steps={[
            { title: "Your question" },
            { title: "Search", sub: "the web or company files", tone: "accent" },
            { title: "Read the best results" },
            { title: "Answer + sources", tone: "good" },
          ]}
        />
        <p>
          Very similar. Instead of a handbook, the “library” is web pages or a company's own documents. When you see an
          answer with source links, this is roughly what happened.
        </p>
      </>
    ),
  },
  {
    q: "Can it still be wrong after looking things up?",
    a: (
      <>
        <Pair
          left={{ title: "Found the wrong chunk", tone: "bad", children: <Chips items={[{ t: "Cooking time · 53% match", tone: "muted" }]} caption="weak match, answer goes off" /> }}
          right={{ title: "The document is out of date", tone: "bad", children: <Chips items={[{ t: "“closes at 9pm” (old)", tone: "muted" }]} caption="answer repeats it confidently" /> }}
        />
        <p>
          Yes. Looking things up helps a lot, but the answer is only as good as what was found. Checking the sources it
          shows is still worth doing.
        </p>
      </>
    ),
  },
  {
    q: "Why not just give the AI the whole handbook every time?",
    a: (
      <>
        <Pair
          left={{ title: "Whole library on the desk", children: <><Chips items={[{ t: "page 1" }, { t: "page 2" }, { t: "…" }, { t: "page 900" }]} /><p>Slow, costly, and the key line gets lost in the pile.</p></> }}
          right={{ title: "Just the best 2 chunks", tone: "good", children: <><Chips items={[{ t: "Refunds" }, { t: "Hours" }]} /><p>Fast, cheap, focused.</p></> }}
        />
        <p>
          The AI's desk (its memory for one conversation) has limits, and every piece costs money to read. Small documents
          can just be pasted in, but for big ones finding the right chunks first works better.
        </p>
      </>
    ),
  },
];

import { Columns, MiniMap, Flow } from "../../shared/visuals.jsx";
import { groups } from "../../shared/wordSpace.js";

export default [
  {
    q: "How many numbers does a real fingerprint have?",
    a: (
      <>
        <Columns
          cols={[
            { label: "This page", value: 32 / 12288, display: "32", color: "var(--muted)" },
            { label: "Small AI models", value: 768 / 12288, display: "≈ 768" },
            { label: "Mid-size models", value: 4096 / 12288, display: "≈ 4,096" },
            { label: "Very large models", value: 1, display: "12,000+" },
          ]}
          caption="Numbers per fingerprint (bar heights to scale)"
        />
        <p>More numbers means room for finer differences in meaning. The idea is the same at every size.</p>
      </>
    ),
  },
  {
    q: "What about words with two meanings, like “bat”?",
    a: (
      <>
        <Flow
          steps={[
            { title: "bat", sub: "one starting fingerprint" },
            { title: "+ “cricket”", sub: "nearby words", tone: "accent" },
            { title: "bat (sport)", sub: "fingerprint shifted", tone: "good" },
          ]}
        />
        <p>
          Each piece starts with one fingerprint that mixes its meanings. Then the words around it reshape it: next to
          “cricket” it moves toward sport, next to “cave” toward animals. That reshaping is stop 4.{" "}
          <a href="#attention">See it →</a>
        </p>
      </>
    ),
  },
  {
    q: "Can you do maths with fingerprints?",
    a: (
      <>
        <MiniMap
          points={[
            { t: "Nigeria", x: 10, y: 70, color: groups.places.color },
            { t: "Lagos", x: 10, y: 20, color: groups.places.color },
            { t: "Ghana", x: 70, y: 75, color: groups.places.color },
            { t: "Accra", x: 70, y: 25, color: groups.places.color, strong: true },
          ]}
          lines={[[0, 1, "country → city"], [2, 3, "same move"]]}
          caption="Lagos − Nigeria + Ghana ≈ Accra (simplified)"
        />
        <p>
          Roughly, yes. Moving from a country to its biggest city tends to be the same “direction” on the map, so the
          same move from Ghana lands near Accra. It works surprisingly often in real models, but not always.
        </p>
      </>
    ),
  },
];

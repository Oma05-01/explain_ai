import { MiniMap, Pair, Chips } from "../../shared/visuals.jsx";
import { groups } from "../../shared/wordSpace.js";

const P = groups.places.color, F = groups.food.color;

export default [
  {
    q: "What do “across” and “down” mean on the map?",
    a: (
      <>
        <Pair
          left={{
            title: "The map",
            children: (
              <MiniMap height={150} points={[{ t: "Lagos", x: 10, y: 20, color: P }, { t: "Abuja", x: 25, y: 10, color: P }, { t: "jollof", x: 75, y: 75, color: F }, { t: "rice", x: 85, y: 85, color: F }]} />
            ),
          }}
          right={{
            title: "Turned around: same map",
            children: (
              <MiniMap height={150} points={[{ t: "Lagos", x: 75, y: 80, color: P }, { t: "Abuja", x: 85, y: 90, color: P }, { t: "jollof", x: 10, y: 15, color: F }, { t: "rice", x: 25, y: 5, color: F }]} />
            ),
          }}
        />
        <p>
          Nothing on their own. Only distances matter: who is near whom. Spin or flip the map and every neighbour stays
          the same, so it's the same map.
        </p>
      </>
    ),
  },
  {
    q: "Why is London so close to Lagos?",
    a: (
      <>
        <Chips label="Sentences the AI saw" items={[{ t: "She flew to ___" }, { t: "He grew up in ___" }, { t: "The weather in ___ is…" }]} />
        <Chips items={[{ t: "Lagos", tone: "good" }, { t: "London", tone: "good" }, { t: "Abuja", tone: "good" }]} caption="All fit the same gaps" />
        <p>
          The AI doesn't know about countries or continents. It notices that both names finish the same kinds of
          sentences, so they end up near each other: both are cities.
        </p>
      </>
    ),
  },
  {
    q: "Can the map be wrong or unfair?",
    a: (
      <>
        <MiniMap
          height={130}
          points={[
            { t: "she", x: 5, y: 50, color: groups.feelings.color },
            { t: "he", x: 90, y: 50, color: groups.weather.color },
            { t: "nurse", x: 22, y: 20 },
            { t: "engineer", x: 68, y: 20 },
          ]}
          caption="If the practice text keeps pairing jobs with one gender, the map does too (simplified)"
        />
        <p>
          Yes. The map copies patterns in the text it learned from, including unfair ones. If old texts mostly wrote
          “the nurse… she” and “the engineer… he”, those words drift that way. AI companies test for this and try to
          correct it, but it's a real, ongoing problem.
        </p>
      </>
    ),
  },
];

import { Columns, Pair, Barcode, Flow } from "../../shared/visuals.jsx";

export default [
  {
    q: "How many floors do real AIs have?",
    a: (
      <>
        <Columns
          cols={[
            { label: "This page", value: 6 / 120, display: "6", color: "var(--muted)" },
            { label: "Small models", value: 12 / 120, display: "≈ 12" },
            { label: "Mid-size models", value: 32 / 120, display: "≈ 32" },
            { label: "Very large models", value: 1, display: "100+" },
          ]}
          caption="Floors (layers), bar heights to scale"
        />
        <p>More floors means more steps can be chained together, which is one reason bigger models handle harder questions.</p>
      </>
    ),
  },
  {
    q: "Is the clipboard really written in sentences?",
    a: (
      <>
        <Pair
          left={{ title: "What this page shows", children: <p className="v-note">“Lekki is in Lagos State.”</p> }}
          right={{ title: "What's really there", children: <Barcode values={Array.from({ length: 40 }, (_, i) => Math.sin(i * 1.7) * Math.cos(i * 0.6))} height={26} /> }}
        />
        <p>
          No. It's a long list of numbers, like the fingerprints at stop 2. Researchers use special tools to work out
          what those numbers stand for, and that's how chains like Lekki → Lagos State → Ikeja were found inside real
          models.
        </p>
      </>
    ),
  },
  {
    q: "Why does “thinking out loud” help so much?",
    a: (
      <>
        <Flow
          steps={[
            { title: "Question in", sub: "goes up all floors" },
            { title: "Writes a step", sub: "“Lekki is in Lagos State”", tone: "accent" },
            { title: "Step goes back in", sub: "up all floors again", tone: "good" },
          ]}
          loop="repeat"
        />
        <p>
          Every word the AI writes is fed back in at the ground floor. So each written step gets a fresh trip up the whole
          building. Writing steps out is like borrowing extra floors.
        </p>
      </>
    ),
  },
];

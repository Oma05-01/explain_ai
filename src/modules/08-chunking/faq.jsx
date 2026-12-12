import { Pair, Chips, Flow } from "../../shared/visuals.jsx";

export default [
  {
    q: "What's the best chunk size?",
    a: (
      <>
        <Pair
          left={{ title: "Small chunks", children: <><Chips items={[{ t: "refunds 7 days" }]} /><p>Precise matches, but can lose the surrounding conditions.</p></> }}
          right={{ title: "Big chunks", children: <><Chips items={[{ t: "refunds… hours… delivery… hygiene…" }]} /><p>Keep context, but drag in a lot of unrelated text.</p></> }}
        />
        <p>
          There's no single best size. It's a balance, and teams test a few sizes on real questions. Cutting at natural
          breaks like paragraphs and headings usually beats cutting every N words.
        </p>
      </>
    ),
  },
  {
    q: "Why would chunks overlap?",
    a: (
      <>
        <Chips
          items={[
            { t: "…within 7 days," },
            { t: "but only if", tone: "good", sub: "in both chunks" },
            { t: "the customer shows the receipt." },
          ]}
          caption="The shared part covers the seam"
        />
        <p>
          A cut can land in the middle of an important sentence. Repeating a few words at the end of one chunk and the start
          of the next means at least one chunk holds the whole fact.
        </p>
      </>
    ),
  },
  {
    q: "What happens to tables and pictures?",
    a: (
      <>
        <Flow
          steps={[
            { title: "Tables & pictures" },
            { title: "Made readable", sub: "rows keep their headings; pictures get a written description", tone: "accent" },
            { title: "Chunks", sub: "searchable like text", tone: "good" },
          ]}
        />
        <p>
          They need special care. A table row like “7 | yes” is useless without its headings, so good systems keep them
          together. Pictures are usually turned into a written description before chunking.
        </p>
      </>
    ),
  },
];

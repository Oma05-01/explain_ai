import { Chips, Pair, Bars } from "../../shared/visuals.jsx";

// Real splits from the cl100k tokenizer (GPT-4 era) and the newer o200k tokenizer (GPT-4o era).
export default [
  {
    q: "Why not just give every whole word its own number?",
    a: (
      <>
        <Pair
          left={{
            title: "Whole words only",
            tone: "bad",
            children: (
              <>
                <Chips items={[{ t: "Oluwakayode", tone: "bad", sub: "not in the list" }]} />
                <p>Names, slang, typos and new words never end. Any word missing from the list can't be read at all.</p>
              </>
            ),
          }}
          right={{
            title: "Pieces",
            tone: "good",
            children: (
              <>
                <Chips items={[{ t: "O" }, { t: "lu" }, { t: "w" }, { t: "ak" }, { t: "ay" }, { t: "ode" }]} />
                <p>Any word can be built from pieces, even one the AI has never seen.</p>
              </>
            ),
          }}
        />
        <p>Common words still get one piece each, so ordinary text stays short.</p>
      </>
    ),
  },
  {
    q: "Why do some pieces start with ␣?",
    a: (
      <>
        <Chips label="Same word, two different pieces" items={[{ t: "traffic", sub: "line 55087" }, { t: "␣traffic", sub: "line 9629" }]} />
        <p>
          The space in front of a word is part of the piece. “traffic” at the start of a sentence and “ traffic” in the
          middle are two different dictionary lines. That's also why “Lagos” typed with no space before it got split
          into L + agos, while “ Lagos” is one piece.
        </p>
      </>
    ),
  },
  {
    q: "Does every AI cut text the same way?",
    a: (
      <>
        <Bars
          rows={[
            { label: "Older dictionary (100k pieces)", value: 20 / 24, display: "20 pieces", color: "var(--bad)" },
            { label: "Newer dictionary (200k pieces)", value: 15 / 24, display: "15 pieces", color: "var(--good)" },
          ]}
          caption="“Ẹ kú àárọ̀, ṣé dáadáa ni?” cut by two real tokenizers"
        />
        <p>
          No. Each company builds its own dictionary from its own practice text. Bigger, more varied dictionaries handle
          languages like Yoruba better: the newer one keeps “Ẹ” and “ kú” whole instead of breaking them into scraps.
        </p>
      </>
    ),
  },
];

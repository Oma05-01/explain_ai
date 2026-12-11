# 01 · Tokenization ("Chop")

**Big idea:** AI doesn't read words. It cuts text into pieces called *tokens*, and each piece is really just a number.

## What the visitor does
- Types any text, or taps an example, and watches it split into coloured pieces.
- Sees a words → pieces counter and a "pieces per word" meter.
- Toggles on the numbers to see that the AI only ever receives IDs.
- Tries the Yoruba greeting to see the **token tax**: under-represented languages get cut into many more pieces, including pieces of single letters (dashed chips).

## How it works
- `tokenize.js` uses the real `cl100k_base` tokenizer (via `js-tiktoken`), lazy-loaded so the ~1 MB vocabulary doesn't slow the first page.
- Tokens that are only part of a letter (invalid UTF-8 on their own) are labelled with the letter they belong to and drawn dashed.
- Leading spaces are shown as `␣`, and lone accent marks are drawn on a dotted circle `◌́`.

## Ideas for later
- Side-by-side comparison of two tokenizers.
- A "cost calculator": same message in English vs Yoruba vs Hausa.

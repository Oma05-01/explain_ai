# 05 · Next-word prediction ("Guess next")

**Big idea:** an AI writes by scoring every possible next piece, picking one, adding it, and repeating.

## What the visitor does
- Sees "Lagos traffic is usually very ___" and bars for each candidate word.
- Taps a bar to choose, or presses **Let the AI pick** to sample from the odds.
- Moves the **Creativity** slider (temperature): Safe always favours the top word, Wild gives long shots a chance.
- Builds a full sentence in four steps, then starts again.

## How it works
- A tiny hand-built tree of options (`adjectives` → `linkers` → `endings`) stands in for a real model.
- Temperature reshapes odds as p^(1/t), then renormalises.

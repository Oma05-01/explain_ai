# 07 · Training ("Practise")

**Big idea:** nobody teaches an AI facts one by one. It plays fill-in-the-blank on huge amounts of text, sees the real answer, and gets nudged a tiny bit every time. Do that enough and meaning organises itself.

## What the visitor does
- Presses **Practise 1 sentence** and sees the blank ("I ate a plate of ___"), the AI's guesses, the real answer, and what got nudged.
- Presses **Practise 100** and **Practise 1,000** and watches:
  - the meaning map go from jumble to tidy groups (food, places, transport…), with nobody drawing them,
  - "right kind of word" climb from ~15% to ~85%,
  - the wrongness line fall.
- Presses **Forget everything** to start over.

## How it works (`sim.js`)
- Every word and every sentence has a spot on a 2D map. The guess for a blank favours words near that sentence's spot.
- After each guess: the sentence spot and the right word move toward each other, and wrong-kind words that were close get pushed away. Words gently repel so labels stay readable.
- This is a 2D cousin of how word embeddings are learned (word2vec-style pull and push). Real models use gradient descent on billions of weights.
- Seeded randomness means every visitor sees the same story. It's tuned so 100 rounds show a start and 1,000 rounds show clear groups.

## How it connects
It explains where stop 2's fingerprints and stop 3's map come from, and why stop 6's next-word guesses are any good.

# 02 · Vectors / embeddings ("Fingerprint")

**Big idea:** each token is swapped for a long list of numbers, its fingerprint. Words used in similar ways get similar fingerprints.

## What the visitor does
- Picks two words (or a preset pair) and sees both fingerprints as bars (up = positive, down = negative) and as a colour barcode.
- Watches a dial show how alike they are (cosine similarity, shown as a percentage).
- Discovers the surprise: **happy vs sad** look alike, because the AI learns from *usage*, not meaning.

## How it works
- Fingerprints come from `src/shared/wordSpace.js`. Each word has a position on the 2D meaning map, and its 32 numbers are generated from that position (random Fourier features), so nearby words get similar fingerprints. This mimics real embeddings without shipping a model.
- Similarity = cosine of the two fingerprints, clamped at 0.

## Honest simplification
Real embeddings have hundreds to thousands of learned dimensions. The page says so in its fine print.

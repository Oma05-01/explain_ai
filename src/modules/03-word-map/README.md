# 03 · Meaning map ("Map")

**Big idea:** fingerprints put every word somewhere on a map of meaning. Similar words become neighbours, and nobody draws the groups; they emerge from training.

## What the visitor does
- Taps a word to see its closest neighbours (lines on the map plus a ranked list).
- Drags a word somewhere else and watches its neighbours change, which is a hands-on feel for what training does.
- Plays "think like the AI": drags mystery words (garri, Kano, thunder, keke) onto the area where they belong and gets instant feedback.

## How it works
- Positions and groups live in `src/shared/wordSpace.js` (shared with checkpoint 02).
- Pointer events with pointer capture handle mouse and touch drag; the SVG uses `touch-action: none`.
- A mystery word counts as correct if it's dropped closest to its group's centre.

## Ideas for later
- "Word arithmetic": Lagos − Nigeria + Ghana ≈ Accra.
- A real embedding model in the browser (transformers.js) so visitors can add any word.

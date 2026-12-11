# 04 · Attention ("Look around")

**Big idea:** each word looks back at earlier words and borrows meaning from them. "bad" means *jammed* next to "traffic" and *boring* next to "movie".

## What the visitor does
- Taps any word to make it the one "looking around". Arcs fan out to earlier words, and thicker means more attention.
- Sees later words greyed out ("can't see"), because the AI writes left to right.
- Switches between "Lagos traffic…" and "That movie…" and watches "bad" slide along a meaning scale.

## How it works
- Weights are hand-written per sentence (`sentences` in `index.jsx`) to be realistic, not computed by a model.
- On phones, the drawing switches to a narrower layout (`useNarrow`) so the words stay readable without scrolling.

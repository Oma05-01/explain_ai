# 05 · Layers ("Build up")

**Big idea:** an AI is a tall stack of layers. Each layer reads a shared "clipboard" (the residual stream), adds what it knows, and passes it up. Multi-step understanding needs multiple floors.

## What the visitor does
- Picks a question and moves the clipboard up the building floor by floor ("Go up a floor" or "Play all").
- Watches notes build up: *Lekki is a place → it's in Lagos State → the capital is Ikeja*.
- Taps a floor to **remove** it. Removing the floor that knew "Lagos State" breaks every step above it, while removing an unimportant floor barely matters.
- Tries the **harder question** (which airport is in that capital?): three steps, but the building runs out of floors and gives a half-finished answer.
- Turns on **think out loud**: the first steps are written down first, the building starts further along, and it reaches *Murtala Muhammed International Airport*.

## How it works
- Each question in `index.jsx` lists one note per floor plus `breaks`: what the answer becomes when a key floor is removed.
- Links to stop 4 (attention happens on every floor) and stop 6 (the top floor hands its guess on).

## Grounding
Interpretability research has traced two-step chains like this inside real models (for example "the capital of the state containing Dallas" → Texas → Austin). The notes here are a plain-language version, since the real clipboard is numbers, not sentences.

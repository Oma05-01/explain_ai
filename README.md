# How AI Works — an interactive journey

A visual, hands-on explainer of how AI language models work, built for people who have never written code.
Each AI function is a **stop on a route**: you tap, drag and play instead of reading paragraphs.

| Stop | Folder | Status |
|---|---|---|
| 1 · Chop: text → tokens | `src/modules/01-tokenization` | ✅ built |
| 2 · Fingerprint: tokens → vectors | `src/modules/02-vectors` | ✅ built |
| 3 · Map: the meaning map | `src/modules/03-word-map` | ✅ built |
| 4 · Look around: attention | `src/modules/04-attention` | ✅ built |
| 5 · Build up: layers | `src/modules/05-layers` | ✅ built |
| 6 · Guess next: next-word prediction | `src/modules/06-next-word` | ✅ built |
| 7 · Practise: training | `src/modules/07-training` | ✅ built |
| 8 · Chunk: chunking documents | `src/modules/08-chunking` | ✅ built |
| 9 · Look it up: RAG | `src/modules/09-rag` | ✅ built |

Each module folder has its own `README.md` describing the idea, the interaction and how it works.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
```

## Structure

```
src/
  App.jsx                 route state (hash-based: #tokens, #vectors, #word-map, #attention, …)
  flow/
    checkpoints.js        the ordered list of stops — register new modules here
    RouteBar.jsx          the "bus route" progress bar
    Checkpoint.jsx        shared frame: stop number, headline, one-line idea
  shared/
    ui.jsx                Takeaway box, Pills, token colours
    colors.js             negative → positive colour scale
    wordSpace.js          words, groups, map positions and fingerprints (used by stops 2 and 3)
    handbook.js           the made-up staff handbook (used by stops 6 and 7)
  modules/
    01-tokenization/ …    one folder per AI function
```

## Adding a new stop

1. Create `src/modules/NN-name/index.jsx` that exports a React component (plus its own CSS).
2. In `src/flow/checkpoints.js`, import it and set `ready: true` on its entry.
3. Keep it visual: one headline, one-line idea, an interactive stage, and a short takeaway.

## Design principles

- **Show, don't tell.** Every idea gets something to touch. Text is limited to a headline, one sentence and a takeaway.
- **Relatable examples.** Lagos traffic, jollof and danfo alongside globally familiar words.
- **Honest simplifications.** Where a demo is simplified, the fine print says so.

## Questions and feedback

Every stop ends with **People often ask…** (three questions with visual answers, in each module's `faq.jsx`) and a
**Was this stop clear?** box. Deeper explanations open in a closable popup (`Modal`, `ModalButton` and `Stepper` in `src/shared/ui.jsx`), for example
"What happens during practice?" on stop 7, so each page stays uncluttered. Answers are built from the shared picture blocks in `src/shared/visuals.jsx`
(`Chips`, `Bars`, `Columns`, `Flow`, `Pair`, `Barcode`, `MiniMap`), so they all look alike.

The site records three kinds of events (`src/shared/track.js`):

| Event | When |
|---|---|
| `panel_open` | someone opens a "?" explanation panel |
| `faq_open` | someone opens a "People often ask" question |
| `modal_open` | someone opens a popup |
| `feedback` | someone answers "Was this stop clear?" (with their note, if they typed one) |

Each event looks like `{"type":"feedback","stop":"vectors","clear":false,"text":"…","at":"…","page":"vectors"}`.

**While testing:** events are kept in your browser. Run `aiExplorerEvents()` in the browser console to see them.

**To collect them for real:** create a `.env` file in the project folder with

```
VITE_FEEDBACK_URL=https://your-endpoint
```

then rebuild. Any URL that accepts a POST works, for example an n8n or Zapier webhook that appends rows to a Google
Sheet, or a Formspree form. Events are sent as plain text containing JSON, so parse the body as JSON on the receiving
side. Count which panels and questions get opened most and read the "what confused you" notes; those tell you which
explanation to add next.

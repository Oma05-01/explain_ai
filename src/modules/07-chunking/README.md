# 06 · Chunking ("Chunk")

**Big idea:** long documents are cut into chunks before they can be searched. Where you cut decides whether facts survive.

## What the visitor does
- Cuts a made-up staff handbook either every N words or at full stops.
- Adjusts chunk size and overlap and watches colours (chunks) and stripes (overlap) update live.
- Watches the **refund rule** (the key fact): at 20 words per chunk it gets split into "Refunds are allowed within 7 days, but only" and "if the customer shows the receipt". Cutting at full stops or adding overlap keeps it whole.

## How it works
- The document lives in `src/shared/handbook.js` (shared with stop 7).
- The fact counts as whole if a single chunk's word range covers the entire sentence.

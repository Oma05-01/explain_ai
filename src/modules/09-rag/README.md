# 07 · RAG, retrieval-augmented generation ("Look it up")

**Big idea:** instead of answering from memory, the AI first finds the most relevant chunks and answers from them.

## What the visitor does
- Picks a question (or types one). The question lands on a meaning map of the handbook, and the two closest chunks light up.
- Watches four steps play out: question → find closest chunks → put them on the AI's desk → answer.
- Sees a match % for each chunk; weak matches are faded ("probably not useful").
- Turns **Let the AI look it up first** off and gets a confident but made-up answer, which is what a hallucination looks like.
- Notices "money back" finds "Refunds": search by meaning, not exact words.

## How it works
- Preset questions have hand-placed map positions; retrieval = nearest chunks by distance.
- Typed questions use a small synonym list as a stand-in for real embeddings. If nothing matches, the page says a good AI should answer "I don't know".

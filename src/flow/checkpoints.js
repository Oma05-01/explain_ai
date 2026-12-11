// The journey, in order. Each entry is one checkpoint (one AI function).
// To add a new function: create a folder in src/modules/, export a component
// from its index.jsx, and register it here. Set `ready: false` to show it as
// an upcoming stop on the route without a page yet.

import Tokenization from "../modules/01-tokenization/index.jsx";
import Vectors from "../modules/02-vectors/index.jsx";
import WordMap from "../modules/03-word-map/index.jsx";

export const checkpoints = [
  {
    id: "tokens",
    short: "Chop",
    title: "AI reads in pieces, not words",
    idea: "Before an AI can read anything, it cuts your text into small pieces called tokens.",
    Component: Tokenization,
    ready: true,
  },
  {
    id: "vectors",
    short: "Fingerprint",
    title: "Every piece becomes a fingerprint of numbers",
    idea: "Each token is swapped for a long list of numbers. Words used in similar ways get similar fingerprints.",
    Component: Vectors,
    ready: true,
  },
  {
    id: "word-map",
    short: "Map",
    title: "Words live on a map of meaning",
    idea: "Those fingerprints place every word somewhere on a giant map. Similar meanings end up as neighbours.",
    Component: WordMap,
    ready: true,
  },
  { id: "attention", short: "Look around", title: "Words look at each other", ready: false },
  { id: "next-word", short: "Guess next", title: "Guessing the next word", ready: false },
  { id: "chunking", short: "Chunk", title: "Cutting big documents into chunks", ready: false },
  { id: "rag", short: "Look it up", title: "Looking things up before answering", ready: false },
];

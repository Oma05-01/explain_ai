// The journey, in order. Each entry is one checkpoint (one AI function).
// To add a new function: create a folder in src/modules/, export a component
// from its index.jsx, and register it here. Set `ready: false` to show it as
// an upcoming stop on the route without a page yet.

import Tokenization from "../modules/01-tokenization/index.jsx";
import Vectors from "../modules/02-vectors/index.jsx";
import WordMap from "../modules/03-word-map/index.jsx";
import Attention from "../modules/04-attention/index.jsx";
import Layers from "../modules/05-layers/index.jsx";
import NextWord from "../modules/06-next-word/index.jsx";
import Training from "../modules/07-training/index.jsx";
import Chunking from "../modules/08-chunking/index.jsx";
import Rag from "../modules/09-rag/index.jsx";

import faqTokens from "../modules/01-tokenization/faq.jsx";
import faqVectors from "../modules/02-vectors/faq.jsx";
import faqMap from "../modules/03-word-map/faq.jsx";
import faqAttention from "../modules/04-attention/faq.jsx";
import faqLayers from "../modules/05-layers/faq.jsx";
import faqNext from "../modules/06-next-word/faq.jsx";
import faqTraining from "../modules/07-training/faq.jsx";
import faqChunking from "../modules/08-chunking/faq.jsx";
import faqRag from "../modules/09-rag/faq.jsx";

export const checkpoints = [
  {
    id: "tokens",
    faq: faqTokens,
    short: "Chop",
    title: "AI reads in pieces, not words",
    idea: "Before an AI can read anything, it cuts your text into small pieces called tokens.",
    Component: Tokenization,
    ready: true,
  },
  {
    id: "vectors",
    faq: faqVectors,
    short: "Fingerprint",
    title: "Every piece becomes a fingerprint of numbers",
    idea: "Each token is swapped for a long list of numbers. Words used in similar ways get similar fingerprints.",
    Component: Vectors,
    ready: true,
  },
  {
    id: "word-map",
    faq: faqMap,
    short: "Map",
    title: "Words live on a map of meaning",
    idea: "Those fingerprints place every word somewhere on a giant map. Similar meanings end up as neighbours.",
    Component: WordMap,
    ready: true,
  },
  {
    id: "attention",
    faq: faqAttention,
    short: "Look around",
    title: "Words look at each other",
    idea: "Each word looks back at the words before it and borrows meaning from them. That's called attention.",
    Component: Attention,
    ready: true,
  },
  {
    id: "layers",
    faq: faqLayers,
    short: "Build up",
    title: "Understanding is built floor by floor",
    idea: "An AI is a tall stack of layers. Each one reads what the floors below worked out and adds a little more.",
    Component: Layers,
    ready: true,
  },
  {
    id: "next-word",
    faq: faqNext,
    short: "Guess next",
    title: "Writing is just guessing the next piece",
    idea: "An AI writes by scoring every possible next piece, picking one, adding it, and repeating.",
    Component: NextWord,
    ready: true,
  },
  {
    id: "training",
    faq: faqTraining,
    short: "Practise",
    title: "Where the knowledge comes from: practice",
    idea: "Nobody teaches an AI facts one by one. It guesses the next word across huge amounts of text and gets nudged after every guess.",
    Component: Training,
    ready: true,
  },
  {
    id: "chunking",
    faq: faqChunking,
    short: "Chunk",
    title: "Big documents get cut into chunks",
    idea: "To search a long document, it's cut into small chunks first. Where you cut decides what survives.",
    Component: Chunking,
    ready: true,
  },
  {
    id: "rag",
    faq: faqRag,
    short: "Look it up",
    title: "Looking things up before answering",
    idea: "Instead of answering from memory, the AI finds the most relevant chunks and answers from those.",
    Component: Rag,
    ready: true,
  },
];

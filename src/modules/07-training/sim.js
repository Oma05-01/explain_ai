// A tiny, honest-in-spirit training simulation.
//
// The "AI" plays guess-the-next-word: the blank is always the next word. Every word and every sentence has a spot on a 2D map.
// The AI's guess for a blank favours words sitting close to that sentence's spot.
// After each guess it is told the right answer and nudges the map:
//   - the sentence's spot and the right word move toward each other,
//   - the wrong word it liked most is pushed away a little.
// Words that fit the same blanks end up near each other, so groups form by themselves.
// (Real training adjusts billions of numbers with "gradient descent". The idea is the same.)

import { groups } from "../../shared/wordSpace.js";

export const sentences = [
  { text: "I ate a plate of ___", g: "food" },
  { text: "For dinner, Mama is frying ___", g: "food" },
  { text: "I took a ___ to work", g: "transport" },
  { text: "I was stuck at Ojota inside a ___", g: "transport" },
  { text: "Last week she flew to ___", g: "places" },
  { text: "He grew up in ___", g: "places" },
  { text: "We stayed in because of the ___", g: "weather" },
  { text: "Everywhere was dusty from the ___", g: "weather" },
  { text: "After the match he felt so ___", g: "feelings" },
  { text: "The news made everyone ___", g: "feelings" },
  { text: "The battery is dead on my ___", g: "tech" },
  { text: "No light again, so we're relying on the ___", g: "tech" },
];

export const vocab = [
  { w: "jollof", g: "food" }, { w: "rice", g: "food" }, { w: "suya", g: "food" }, { w: "plantain", g: "food" },
  { w: "danfo", g: "transport" }, { w: "bus", g: "transport" }, { w: "okada", g: "transport" }, { w: "keke", g: "transport" },
  { w: "Lagos", g: "places" }, { w: "Abuja", g: "places" }, { w: "Accra", g: "places" }, { w: "London", g: "places" },
  { w: "rain", g: "weather" }, { w: "storm", g: "weather" }, { w: "harmattan", g: "weather" },
  { w: "happy", g: "feelings" }, { w: "sad", g: "feelings" }, { w: "angry", g: "feelings" }, { w: "excited", g: "feelings" },
  { w: "phone", g: "tech" }, { w: "laptop", g: "tech" }, { w: "generator", g: "tech" },
];

// Seeded random numbers so every visitor sees the same story.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const clamp = (v) => Math.max(4, Math.min(96, v));
const SIGMA2 = 2 * 14 * 14;
const LR = 0.22;

export function createModel(seed = 3) {
  const rand = seeded(seed);
  return {
    rand,
    steps: 0,
    words: vocab.map((v) => ({ ...v, x: 8 + rand() * 84, y: 8 + rand() * 84 })),
    spots: sentences.map(() => ({ x: 8 + rand() * 84, y: 8 + rand() * 84 })),
    history: [], // wrongness after each step (rolling)
  };
}

// The AI's odds for every word in one blank.
export function guess(model, si) {
  const c = model.spots[si];
  const scores = model.words.map((w) => Math.exp(-((w.x - c.x) ** 2 + (w.y - c.y) ** 2) / SIGMA2));
  const sum = scores.reduce((a, b) => a + b, 0);
  return model.words.map((w, i) => ({ w: w.w, g: w.g, p: scores[i] / sum }));
}

// How much of the guess went on the right KIND of word. The blank can't tell you WHICH food,
// so "any food" is the best possible guess.
export function rightKind(odds, g) {
  return odds.filter((o) => o.g === g).reduce((a, o) => a + o.p, 0);
}

// One round of practice. Returns what happened so the page can show it.
export function step(model, forced) {
  const si = forced?.si ?? Math.floor(model.rand() * sentences.length);
  const s = sentences[si];
  const options = model.words.filter((w) => w.g === s.g);
  const answer = forced?.answer ?? options[Math.floor(model.rand() * options.length)].w;

  const odds = guess(model, si);
  const before = rightKind(odds, s.g);
  const top = [...odds].sort((a, b) => b.p - a.p)[0];

  const c = model.spots[si];
  const right = model.words.find((w) => w.w === answer);

  // Pull the sentence spot and the right word together.
  c.x = clamp(c.x + LR * (right.x - c.x));
  c.y = clamp(c.y + LR * (right.y - c.y));
  right.x = clamp(right.x + LR * 0.6 * (c.x - right.x));
  right.y = clamp(right.y + LR * 0.6 * (c.y - right.y));

  // Push away the wrong-kind words the AI favoured.
  for (const w of model.words) {
    if (w.g === s.g) continue;
    const dx = w.x - c.x, dy = w.y - c.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < 28) {
      const push = LR * 6 * (1 - d / 28);
      w.x = clamp(w.x + (dx / d) * push);
      w.y = clamp(w.y + (dy / d) * push);
    }
  }

  // Keep words from sitting exactly on top of each other.
  for (let i = 0; i < model.words.length; i++) {
    for (let j = i + 1; j < model.words.length; j++) {
      const a = model.words[i], b = model.words[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.01;
      if (d < 11) {
        const k = (11 - d) * 0.25;
        a.x = clamp(a.x - (dx / d) * k); a.y = clamp(a.y - (dy / d) * k);
        b.x = clamp(b.x + (dx / d) * k); b.y = clamp(b.y + (dy / d) * k);
      }
    }
  }

  model.steps += 1;
  const last = model.history.length ? model.history[model.history.length - 1] : 1 - before;
  model.history.push(last * 0.9 + (1 - before) * 0.1);
  if (model.history.length > 2000) model.history.shift();

  return { si, sentence: s, answer, odds, before, top };
}

// A rough "how organised is the map" score: 0 = jumbled, 1 = tidy groups.
export function tidiness(model) {
  let inside = 0, ni = 0, across = 0, na = 0;
  const ws = model.words;
  for (let i = 0; i < ws.length; i++) {
    for (let j = i + 1; j < ws.length; j++) {
      const d = Math.hypot(ws[i].x - ws[j].x, ws[i].y - ws[j].y);
      if (ws[i].g === ws[j].g) { inside += d; ni++; } else { across += d; na++; }
    }
  }
  return Math.max(0, Math.min(1, 1 - inside / ni / (across / na)));
}

export { groups };

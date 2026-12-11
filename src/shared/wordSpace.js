// A small, hand-built "meaning space" shared by the vectors and word-map checkpoints.
//
// Real models learn positions for ~100,000 tokens in thousands of dimensions.
// Here, each word gets a spot on a 2D map (0–100 on both axes) so people can see it,
// and a 32-number fingerprint is generated FROM that spot. Words close on the map
// therefore get similar fingerprints, which is the property real embeddings have.

export const groups = {
  places: { label: "Places", color: "var(--g-places)", cx: 21, cy: 24 },
  food: { label: "Food", color: "var(--g-food)", cx: 72, cy: 21 },
  transport: { label: "Getting around", color: "var(--g-transport)", cx: 46, cy: 51 },
  weather: { label: "Weather", color: "var(--g-weather)", cx: 81, cy: 61 },
  feelings: { label: "Feelings", color: "var(--g-feelings)", cx: 20, cy: 76 },
  tech: { label: "Tech & power", color: "var(--g-tech)", cx: 64, cy: 84 },
};

export const words = [
  { w: "Lagos", g: "places", x: 18, y: 21 },
  { w: "Abuja", g: "places", x: 25, y: 17 },
  { w: "Accra", g: "places", x: 13, y: 28 },
  { w: "Nairobi", g: "places", x: 25, y: 30 },
  { w: "London", g: "places", x: 31, y: 23 },

  { w: "jollof", g: "food", x: 67, y: 16 },
  { w: "rice", g: "food", x: 73, y: 22 },
  { w: "suya", g: "food", x: 64, y: 25 },
  { w: "pizza", g: "food", x: 80, y: 16 },
  { w: "bread", g: "food", x: 78, y: 27 },

  { w: "danfo", g: "transport", x: 39, y: 47 },
  { w: "bus", g: "transport", x: 49, y: 43 },
  { w: "okada", g: "transport", x: 40, y: 55 },
  { w: "car", g: "transport", x: 53, y: 51 },
  { w: "traffic", g: "transport", x: 47, y: 59 },

  { w: "rain", g: "weather", x: 76, y: 56 },
  { w: "storm", g: "weather", x: 85, y: 57 },
  { w: "sunny", g: "weather", x: 75, y: 68 },
  { w: "harmattan", g: "weather", x: 84, y: 64 },

  { w: "happy", g: "feelings", x: 15, y: 72 },
  { w: "excited", g: "feelings", x: 23, y: 69 },
  { w: "sad", g: "feelings", x: 17, y: 83 },
  { w: "angry", g: "feelings", x: 26, y: 80 },

  { w: "phone", g: "tech", x: 56, y: 80 },
  { w: "internet", g: "tech", x: 66, y: 76 },
  { w: "electricity", g: "tech", x: 71, y: 88 },
  { w: "generator", g: "tech", x: 57, y: 91 },
  { w: "laptop", g: "tech", x: 74, y: 81 },
];

// Words the visitor places themselves on the map (quiz).
export const mysteryWords = [
  { w: "garri", g: "food" },
  { w: "Kano", g: "places" },
  { w: "thunder", g: "weather" },
  { w: "keke", g: "transport" },
];

// ---- Fingerprint generation ----------------------------------------------

const DIMS = 32;

// Tiny seeded random generator so every visitor sees the same fingerprints.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const rand = seeded(11);
// Normally distributed random value (Box–Muller).
const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
const SPREAD = 0.06; // smaller = meaning changes more slowly across the map
const freqs = Array.from({ length: DIMS }, () => ({
  fx: gauss() * SPREAD,
  fy: gauss() * SPREAD,
  ph: rand() * Math.PI * 2,
}));

function hash(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

// 32 numbers between roughly -1 and 1, derived from a position on the map.
export function fingerprint(x, y, word = "") {
  const r = seeded(hash(word));
  return freqs.map(({ fx, fy, ph }) => {
    const v = Math.cos(x * fx + y * fy + ph);
    return Math.max(-1, Math.min(1, v + (r() - 0.5) * 0.12));
  });
}

export function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / Math.sqrt(na * nb);
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function nearestGroup(x, y) {
  let best = null, bestD = Infinity;
  for (const [key, g] of Object.entries(groups)) {
    const d = Math.hypot(g.cx - x, g.cy - y);
    if (d < bestD) { bestD = d; best = key; }
  }
  return best;
}

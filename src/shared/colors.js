// Colour scale for numbers between -1 and 1: teal (negative) → pale (zero) → coral (positive).
const NEG = [29, 158, 117];
const MID = [236, 233, 226];
const POS = [216, 90, 48];

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

export function divergingColor(v) {
  const t = Math.max(-1, Math.min(1, v));
  const rgb = t < 0 ? mix(MID, NEG, -t) : mix(MID, POS, t);
  return `rgb(${rgb.join(",")})`;
}

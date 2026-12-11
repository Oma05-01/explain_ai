import { useMemo, useState } from "react";
import { sentences, handbookTitle, keyFactId } from "../../shared/handbook.js";
import { Takeaway, Pills, tokenColors } from "../../shared/ui.jsx";
import "./chunking.css";

// Every word of the document, remembering which sentence it came from.
const words = sentences.flatMap((s) => s.text.split(" ").map((w) => ({ w, sid: s.id })));

function chunkByWords(size, overlap) {
  const step = Math.max(1, size - overlap);
  const chunks = [];
  for (let start = 0; start < words.length; start += step) {
    chunks.push([start, Math.min(words.length, start + size)]);
    if (start + size >= words.length) break;
  }
  return chunks;
}

function chunkBySentences(perChunk, overlap) {
  // Word ranges for each sentence.
  const ranges = [];
  let i = 0;
  for (const s of sentences) {
    const n = s.text.split(" ").length;
    ranges.push([i, i + n]);
    i += n;
  }
  const step = Math.max(1, perChunk - overlap);
  const chunks = [];
  for (let s = 0; s < ranges.length; s += step) {
    const e = Math.min(ranges.length, s + perChunk);
    chunks.push([ranges[s][0], ranges[e - 1][1]]);
    if (e >= ranges.length) break;
  }
  return chunks;
}

const modes = [
  { value: "words", label: "Cut every few words" },
  { value: "sentences", label: "Cut at full stops" },
];

export default function Chunking() {
  const [mode, setMode] = useState("words");
  const [size, setSize] = useState(20);
  const [overlap, setOverlap] = useState(0);
  const [perChunk, setPerChunk] = useState(2);
  const [sOverlap, setSOverlap] = useState(0);

  const chunks = useMemo(
    () => (mode === "words" ? chunkByWords(size, overlap) : chunkBySentences(perChunk, sOverlap)),
    [mode, size, overlap, perChunk, sOverlap]
  );

  // Which chunks each word belongs to.
  const owners = useMemo(() => {
    const o = words.map(() => []);
    chunks.forEach(([a, b], ci) => {
      for (let i = a; i < b; i++) o[i].push(ci);
    });
    return o;
  }, [chunks]);

  // Is the key fact whole inside at least one chunk?
  const factIdx = words.map((w, i) => (w.sid === keyFactId ? i : -1)).filter((i) => i >= 0);
  const fA = factIdx[0], fB = factIdx[factIdx.length - 1] + 1;
  const wholeIn = chunks.findIndex(([a, b]) => a <= fA && b >= fB);
  const pieces = wholeIn >= 0 ? [] : chunks
    .map(([a, b], ci) => ({ ci, a: Math.max(a, fA), b: Math.min(b, fB) }))
    .filter((p) => p.a < p.b);

  const color = (ci) => tokenColors[ci % tokenColors.length];
  const starts = new Set(chunks.map(([a]) => a));

  return (
    <div className="ch">
      <Pills items={modes} active={mode} onPick={setMode} label="How to cut" />

      <div className="ch-controls">
        {mode === "words" ? (
          <>
            <Slider label="Words per chunk" value={size} min={6} max={60} onChange={(v) => { setSize(v); setOverlap((o) => Math.min(o, Math.floor(v / 2))); }} />
            <Slider label="Overlap (words shared with the next chunk)" value={overlap} min={0} max={Math.floor(size / 2)} onChange={setOverlap} />
          </>
        ) : (
          <>
            <Slider label="Sentences per chunk" value={perChunk} min={1} max={4} onChange={(v) => { setPerChunk(v); setSOverlap((o) => Math.min(o, v - 1)); }} />
            <Slider label="Overlap (sentences shared)" value={sOverlap} min={0} max={Math.max(0, perChunk - 1)} onChange={setSOverlap} />
          </>
        )}
        <div className="ch-count"><span>{chunks.length}</span> chunks</div>
      </div>

      <div className="ch-doc">
        <div className="ch-doc-title">{handbookTitle}</div>
        <p>
          {words.map((w, i) => {
            const o = owners[i];
            const bg = o.length > 1
              ? `repeating-linear-gradient(135deg, ${color(o[0])} 0 6px, ${color(o[1])} 6px 12px)`
              : color(o[0]);
            return (
              <span key={i}>
                {starts.has(i) && <span className="ch-cut" aria-hidden="true">✂{chunks.findIndex(([a]) => a === i) + 1}</span>}
                <span className={`ch-w ${w.sid === keyFactId ? "fact" : ""}`} style={{ background: bg }}>
                  {w.w}
                </span>{" "}
              </span>
            );
          })}
        </p>
      </div>

      <div className={`ch-check ${wholeIn >= 0 ? "ok" : "bad"}`} aria-live="polite">
        {wholeIn >= 0 ? (
          <>
            <strong>The refund rule survived.</strong> It sits whole inside chunk {wholeIn + 1}, so anyone who finds that
            chunk gets the full rule, receipt and all.
          </>
        ) : (
          <>
            <strong>The refund rule got cut in half!</strong> If the AI only finds one piece, it gets half the rule:
            <div className="ch-pieces">
              {pieces.map((p) => (
                <div key={p.ci} className="ch-piece" style={{ borderColor: color(p.ci) }}>
                  <span className="ch-piece-tag" style={{ background: color(p.ci) }}>Chunk {p.ci + 1}</span>
                  “…{words.slice(p.a, p.b).map((w) => w.w).join(" ").replace(/\.$/, "")}…”
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Takeaway>
        Big documents are too long for an AI to read every time, so they're cut into chunks that can be searched later.
        Where you cut matters. Cutting at full stops, or overlapping chunks a little, keeps facts in one piece.
        Striped words belong to two chunks at once.
      </Takeaway>
      <p className="fine">The handbook is made up for this demo. Real systems cut documents of thousands of pages, often by headings and paragraphs.</p>
    </div>
  );
}

function Slider({ label, value, min, max, onChange }) {
  return (
    <label className="ch-slider">
      <span>{label}: <strong>{value}</strong></span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  );
}

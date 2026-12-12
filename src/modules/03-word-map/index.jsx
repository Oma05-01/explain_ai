import { useMemo, useRef, useState } from "react";
import { words, groups, mysteryWords, distance, nearestGroup, fingerprint } from "../../shared/wordSpace.js";
import { divergingColor } from "../../shared/colors.js";
import { Takeaway, ModalButton } from "../../shared/ui.jsx";
import "./wordmap.css";

// Map units (0–100) → SVG pixels.
const W = 1000, H = 780;
const px = (x) => 40 + x * 9.2;
const py = (y) => 30 + y * 6.4;
const ux = (X) => (X - 40) / 9.2;
const uy = (Y) => (Y - 30) / 6.4;
const MAP_BOTTOM = 102; // below this (in map units) is the tray
const TRAY_Y = 108.6;

const startPositions = () => Object.fromEntries(words.map((w) => [w.w, { x: w.x, y: w.y }]));
const startMystery = () =>
  Object.fromEntries(
    mysteryWords.map((m, i) => [m.w, { x: 30 + i * 18, y: TRAY_Y, status: "tray" }])
  );

const groupOf = Object.fromEntries([...words, ...mysteryWords].map((w) => [w.w, w.g]));

export default function WordMap() {
  const svgRef = useRef(null);
  const drag = useRef(null);
  const [pos, setPos] = useState(startPositions);
  const [myst, setMyst] = useState(startMystery);
  const [selected, setSelected] = useState("Lagos");
  const [moved, setMoved] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Everything that sits on the map right now (real words + correctly placed mystery words).
  const onMap = useMemo(() => {
    const placed = Object.entries(myst)
      .filter(([, m]) => m.status === "placed")
      .map(([w, m]) => ({ w, x: m.x, y: m.y }));
    return [...words.map((w) => ({ w: w.w, ...pos[w.w] })), ...placed];
  }, [pos, myst]);

  const selPoint = onMap.find((p) => p.w === selected) ?? (myst[selected] && { w: selected, ...myst[selected] });
  const neighbours = useMemo(() => {
    if (!selPoint) return [];
    return onMap
      .filter((p) => p.w !== selected)
      .map((p) => ({ ...p, d: distance(p, selPoint) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 4);
  }, [onMap, selPoint, selected]);

  const toUnits = (e) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    return { x: Math.max(0, Math.min(100, ux(p.x))), y: Math.max(0, Math.min(116, uy(p.y))) };
  };

  const startDrag = (e, word, mystery) => {
    e.preventDefault();
    svgRef.current.setPointerCapture(e.pointerId);
    drag.current = { word, mystery, movedFar: false, start: toUnits(e) };
    setSelected(word);
    setFeedback(null);
  };

  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const p = toUnits(e);
    if (Math.hypot(p.x - d.start.x, p.y - d.start.y) > 1) d.movedFar = true;
    if (d.mystery) {
      setMyst((m) => ({ ...m, [d.word]: { ...m[d.word], x: p.x, y: p.y, status: "moving" } }));
    } else {
      setPos((s) => ({ ...s, [d.word]: { x: p.x, y: Math.min(p.y, 100) } }));
    }
  };

  const endDrag = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.mystery) {
      if (d.movedFar) setMoved(d.word);
      return;
    }
    const p = toUnits(e);
    if (p.y > MAP_BOTTOM) {
      setMyst((m) => ({ ...m, [d.word]: { ...m[d.word], status: "tray" } }));
      return;
    }
    const landed = nearestGroup(p.x, p.y);
    const right = groupOf[d.word];
    if (landed === right) {
      setMyst((m) => ({ ...m, [d.word]: { x: p.x, y: p.y, status: "placed" } }));
      setFeedback({ ok: true, text: `Yes! “${d.word}” belongs with ${groups[right].label.toLowerCase()}.` });
    } else {
      const i = mysteryWords.findIndex((m) => m.w === d.word);
      setMyst((m) => ({ ...m, [d.word]: { x: 30 + i * 18, y: TRAY_Y, status: "tray" } }));
      setFeedback({ ok: false, text: `Hmm, “${d.word}” isn't really ${groups[landed].label.toLowerCase()}. Try another spot.` });
    }
  };

  const reset = () => {
    setPos(startPositions());
    setMyst(startMystery());
    setSelected("Lagos");
    setMoved(null);
    setFeedback(null);
  };

  const placedCount = Object.values(myst).filter((m) => m.status === "placed").length;
  const maxD = 60;

  return (
    <div className="wm">
      <div className="wm-layout">
        <div className="wm-mapwrap">
          <svg
            ref={svgRef}
            className="wm-map"
            viewBox={`0 0 ${W} ${H}`}
            onPointerMove={onMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            role="img"
            aria-label="Map of word meanings. Drag words to move them."
          >
            {Object.entries(groups).map(([key, g]) => (
              <g key={key}>
                <circle cx={px(g.cx)} cy={py(g.cy)} r="105" fill={g.color} className="wm-halo" />
                <text x={px(g.cx)} y={py(g.cy) - 114} className="wm-group" fill={g.color} textAnchor="middle">
                  {g.label}
                </text>
              </g>
            ))}

            {selPoint &&
              neighbours.map((n) => (
                <line
                  key={n.w}
                  x1={px(selPoint.x)} y1={py(selPoint.y)} x2={px(n.x)} y2={py(n.y)}
                  className="wm-link"
                  strokeWidth={Math.max(1.5, 7 - n.d / 6)}
                />
              ))}

            <rect x="20" y="690" width="960" height="76" rx="16" className="wm-tray" />
            <text x="40" y="732" className="wm-tray-label">
              {placedCount === mysteryWords.length ? "All placed!" : "Drag onto the map →"}
            </text>

            {onMap.map((p) => (
              <WordDot
                key={p.w}
                p={p}
                color={groups[groupOf[p.w]].color}
                selected={p.w === selected}
                onDown={(e) => startDrag(e, p.w, false)}
              />
            ))}

            {Object.entries(myst)
              .filter(([, m]) => m.status !== "placed")
              .map(([w, m]) => (
                <WordDot key={w} p={{ w, ...m }} mystery selected={w === selected} onDown={(e) => startDrag(e, w, true)} />
              ))}
          </svg>
          <div className="wm-actions">
            <span className={`wm-feedback ${feedback ? (feedback.ok ? "ok" : "no") : ""}`} aria-live="polite">
              {feedback?.text ?? `Placed ${placedCount} of ${mysteryWords.length} mystery words`}
            </span>
            <button className="btn ghost small" onClick={reset}>Reset map</button>
          </div>
        </div>

        <aside className="wm-side">
          <div className="wm-side-title">
            Closest to <strong>{selected}</strong>
          </div>
          {neighbours.map((n) => (
            <div key={n.w} className="wm-nb">
              <span className="wm-nb-word">{n.w}</span>
              <span className="wm-nb-track">
                <span
                  className="wm-nb-fill"
                  style={{ width: `${Math.max(6, 100 - (n.d / maxD) * 100)}%`, background: groups[groupOf[n.w]].color }}
                />
              </span>
            </div>
          ))}
          <p className="wm-hint">Tap any word to see its neighbours. Drag it to move it.</p>
        </aside>
      </div>

      <ModalButton label="What is this map, and how is it made?" title="From fingerprint to a dot on the map">
        <MapExplained word={selected} point={selPoint} />
      </ModalButton>

      <Takeaway>
        {moved ? (
          <>
            You just changed what <strong>{moved}</strong> means to the AI: its neighbours changed. That's what
            training does, with billions of tiny nudges, until words used alike sit together.
          </>
        ) : (
          <>
            Nobody drew these groups. The AI worked out that “danfo” sits near “bus” because they appear in similar
            sentences. Try the mystery words: can you think like the AI?
          </>
        )}
      </Takeaway>
      <p className="fine">Simplified: real AI maps have thousands of directions, not two. Squashed flat, they look like this.</p>
    </div>
  );
}

function WordDot({ p, color, selected, mystery, onDown }) {
  const X = px(p.x), Y = py(p.y);
  return (
    <g
      className={`wm-word ${selected ? "sel" : ""} ${mystery ? "myst" : ""}`}
      transform={`translate(${X} ${Y})`}
      onPointerDown={onDown}
      role="button"
      aria-label={p.w}
      tabIndex={0}
    >
      <circle r={selected ? 11 : 8} fill={mystery ? "var(--card)" : color} className="wm-dot" />
      <text x="14" y="7" className="wm-label">{mystery ? `? ${p.w}` : p.w}</text>
    </g>
  );
}

// From fingerprint to dot: squash many numbers down to two, like a shadow.
function MapExplained({ word, point }) {
  const print = point ? fingerprint(point.x, point.y, word) : [];
  const lagos = words.find((w) => w.w === "Lagos");
  const abuja = words.find((w) => w.w === "Abuja");
  const jollof = words.find((w) => w.w === "jollof");
  return (
    <>
      <div className="mx-steps">
        <div className="mx-step">
          <div className="mx-n">1</div>
          <div className="mx-visual">
            <div className="mx-barcode">
              {print.map((v, i) => <span key={i} style={{ background: divergingColor(v) }} />)}
            </div>
          </div>
          <div className="mx-text">Every word has a fingerprint of many numbers (stop 2). Here's <strong>{word}</strong>'s.</div>
        </div>
        <div className="mx-step">
          <div className="mx-n">2</div>
          <div className="mx-visual">
            <svg viewBox="0 0 160 90" className="mx-shadow" aria-hidden="true">
              <circle cx="22" cy="18" r="9" className="mx-sun" />
              <polygon points="55,30 85,22 95,48 65,56" className="mx-obj" />
              <polygon points="65,56 95,48 95,62 65,70" className="mx-obj side" />
              <ellipse cx="118" cy="78" rx="30" ry="7" className="mx-shade" />
              <line x1="30" y1="24" x2="105" y2="74" className="mx-ray" />
            </svg>
          </div>
          <div className="mx-text">
            Too many numbers to draw, so they're squashed down to just two, like an object's shadow on the ground. The
            shadow loses some detail but keeps the overall shape.
          </div>
        </div>
        <div className="mx-step">
          <div className="mx-n">3</div>
          <div className="mx-visual mx-coords">
            {point && (
              <>
                <span>across <b>{Math.round(point.x)}</b></span>
                <span>down <b>{Math.round(point.y)}</b></span>
              </>
            )}
          </div>
          <div className="mx-text">Those two numbers are a spot on the map, so <strong>{word}</strong> becomes a dot.</div>
        </div>
      </div>

      <div className="mx-dist">
        <div className="mx-dist-row">
          <span>Lagos ↔ Abuja</span>
          <span className="mx-track"><span style={{ width: `${(distance(lagos, abuja) / 80) * 100}%` }} /></span>
          <span>close: used alike</span>
        </div>
        <div className="mx-dist-row">
          <span>Lagos ↔ jollof</span>
          <span className="mx-track"><span style={{ width: `${(distance(lagos, jollof) / 80) * 100}%` }} /></span>
          <span>far: used differently</span>
        </div>
      </div>
      <p>
        <strong>Distance means difference.</strong> Close dots have similar fingerprints, far dots don't. The groups
        weren't drawn by anyone: they formed during training (<a href="#training">stop 7</a>). Real AIs build this map in
        thousands of directions, which no one can picture. Squashing it to two is how researchers look at it too.
      </p>
    </>
  );
}

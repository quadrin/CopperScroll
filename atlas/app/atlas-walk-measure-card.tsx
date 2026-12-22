"use client";

import { useEffect, useState } from "react";
import { CUBITS, DEFAULT_CUBIT, MEASURE_LABEL, MEASURE_LIMIT, measureBetween, type MeasurePoint } from "./atlas-walk-measure";
import "./atlas-walk-tools.css";

const STORE = "atlas-measure-cubit";
function storedCubit() { try { const v = Number(localStorage.getItem(STORE)); return CUBITS.some(c => c.metres === v) ? v : DEFAULT_CUBIT; } catch { return DEFAULT_CUBIT; } }

// The numbers of the eye-level measuring tool (atlas-walk-measure.ts), in metres and in a chosen cubit.
// The points are picked on the display model; the card says so, and that it is not a test.
export default function WalkMeasureCard({ points, style, units, onClear }: { points: MeasurePoint[]; style: "minecraft" | "smooth" | "drawn" | null; units: "metres" | "relative" | null; onClear: () => void }) {
  const [cubit, setCubit] = useState(storedCubit);
  const [locked, setLocked] = useState(() => typeof document !== "undefined" && !!document.pointerLockElement);
  useEffect(() => { const sync = () => setLocked(!!document.pointerLockElement); document.addEventListener("pointerlockchange", sync); return () => document.removeEventListener("pointerlockchange", sync); }, []);
  const chosen = CUBITS.find(c => c.metres === cubit) ?? CUBITS.find(c => c.metres === DEFAULT_CUBIT)!;
  const m = points.length === 2 ? measureBetween(points[0], points[1]) : null;
  const calibrated = units === "metres";
  const unit = calibrated ? "m" : "model units";
  // The source may name a file: let the line break after its slashes.
  const source = chosen.source.split("/").flatMap((part, i) => i ? ["/", <wbr key={i} />, part] : [part]);
  const cubits = (metres: number) => `${(metres / cubit).toFixed(1)} cubits`;
  const row = (label: string, key: string, metres: number, text = `${metres.toFixed(2)} ${unit}`) => <div data-measure={key}><dt>{label}</dt><dd><span>{text}</span><span>{calibrated ? cubits(Math.abs(metres)) : "Scale uncalibrated"}</span></dd></div>;
  return <>
    {locked && <div className="walk-measure-crosshair" aria-hidden="true" />}
    <aside className="walk-measure-card" aria-label="Measurement">
      <header><strong>{MEASURE_LABEL}</strong>{points.length > 0 && <button className="at-key" onMouseDown={e => e.preventDefault()} onClick={onClear}>Clear</button>}</header>
      {m ? <dl>
        {row("Horizontal", "horizontal", m.horizontal)}
        {row("Height difference", "rise", m.rise, `${m.rise >= 0 ? "+" : "−"}${Math.abs(m.rise).toFixed(2)} ${unit}${Math.abs(m.rise) >= .005 ? ` (B ${m.rise > 0 ? "above" : "below"} A)` : ""}`)}
        {row("Slope distance", "slope", m.slope)}
      </dl> : <p className="walk-measure-hint">{points.length ? "Click a second point (B)." : "Click a point (A) on the model or the ground."}{locked ? " With the mouse captured, the point is under the cross." : ""}</p>}
      {m && <p className="walk-measure-help">A third click starts a new measurement; Esc clears.</p>}
      <p className="walk-measure-limit">{MEASURE_LIMIT}</p>
      <label className="walk-measure-cubit">Cubit<select className="at-field" disabled={!calibrated} aria-describedby={!calibrated ? "measure-scale-limit" : undefined} value={cubit} onChange={e => { const v = Number(e.currentTarget.value); setCubit(v); try { localStorage.setItem(STORE, String(v)); } catch { /* per-viewer convenience only */ } e.currentTarget.blur(); }}>
        {CUBITS.map(c => <option key={c.metres} value={c.metres}>{c.metres.toFixed(3)} m · {c.name}{c.metres === DEFAULT_CUBIT ? " (default)" : ""}</option>)}
      </select></label>
      <small className="walk-measure-source">{source}{chosen.metres === DEFAULT_CUBIT ? " (the default)" : ""}.</small>
      {!calibrated && <small id="measure-scale-limit" className="walk-measure-caveat walk-measure-units">This model has no calibrated physical scale. Distances use model units; metre and cubit conversions are unavailable.</small>}
      {style === "minecraft" && <small className="walk-measure-caveat">Blocks: an edge or a height can be off by up to half a block.</small>}
      <small className="walk-measure-caveat">Many heights and sizes in the display model are illustrative (Sources &amp; assumptions).</small>
    </aside>
  </>;
}

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Map as LibreMap } from "maplibre-gl";
import "./atlas-light.css";

// The painted land keeps Imhof's light from the north-west until the reader moves
// it. It is a light and not the sun, which never stands there at this latitude.
const HOME = 315, turn = "hillshade-illumination-direction";
const from = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
const steps: Record<string, number> = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 45, PageDown: -45 };

/** A ring that carries the light around the north key. The map holds the angle, so it outlives the ring. */
export default function LightDial({ map, onNorth }: { map: LibreMap; onNorth: () => void }) {
  const ring = useRef<HTMLDivElement>(null), held = useRef(false);
  const [angle, setAngle] = useState(() => Number(map.getPaintProperty("relief", turn) ?? HOME));
  function shine(next: number) {
    const degrees = (Math.round(next) % 360 + 360) % 360;
    setAngle(degrees);
    map.setPaintProperty("relief", turn, degrees);
  }
  function follow(event: PointerEvent) {
    const box = ring.current!.getBoundingClientRect();
    shine(Math.atan2(event.clientX - box.x - box.width / 2, box.y + box.height / 2 - event.clientY) * 180 / Math.PI + map.getBearing());
  }
  function key(event: KeyboardEvent) {
    if (event.key !== "Home" && !(event.key in steps)) return;
    event.preventDefault();
    shine(event.key === "Home" ? HOME : angle + steps[event.key]);
  }
  const letGo = () => { held.current = false; };
  return <div className="light-dial">
    <div ref={ring} className="light-ring" role="slider" tabIndex={0} title="Light: drag it around the land" aria-label="Light"
      aria-valuemin={0} aria-valuemax={359} aria-valuenow={angle} aria-valuetext={`from the ${from[Math.round(angle / 45) % 8]}`}
      onKeyDown={key} onDoubleClick={() => shine(HOME)} onPointerMove={event => { if (held.current) follow(event); }}
      onPointerDown={event => { held.current = true; event.currentTarget.setPointerCapture(event.pointerId); follow(event); }}
      onPointerUp={letGo} onPointerCancel={letGo}>
      <i style={{ transform: `rotate(calc(${angle}deg - var(--bearing, 0) * 1deg))` }}/>
    </div>
    <NorthKey onNorth={onNorth}/>
  </div>;
}

export function NorthKey({ onNorth, disabled }: { onNorth: () => void; disabled?: boolean }) {
  return <button type="button" disabled={disabled} aria-label="Reset north" title="Reset north" onClick={onNorth}>
    <svg className="flow-north" viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M12 2.5 15.6 12H8.4z" fill="currentColor"/><path d="M12 21.5 8.4 12h7.2z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>
  </button>;
}

"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import { mappedPlaces } from "./atlas-geography";
import { LINES, ROMAN, stopsOf } from "./atlas-strip-model";
import type { Entry, Place } from "./atlas-types";
import "./atlas-strip.css";

// The scroll as a road on a ribbon, after John Ogilby's strip maps of 1675. All
// twelve columns are in view, and the one in hand is open. Distance along it is
// lines of text, not ground, and no stop looks surer than another. An entry
// that is not on the map still has its turn: a bar across the road.
// On a phone it is a band over the map, read from the right like the text.

// The Map puts its card under the map at the same sizes.
const BAND = "(max-width: 760px) and (min-height: 479px)";
const watchBand = (changed: () => void) => {
  const query = window.matchMedia(BAND);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
type Props = {
  entries: Entry[]; places: Place[]; current: string;
  /** On the Scroll: the column in view. */
  view?: number;
  onEntry: (id: string) => void; onColumn?: (column: number) => void;
};

export default function ScrollStrip({ entries, places, current, view, onEntry, onColumn }: Props) {
  const strip = useRef<HTMLElement>(null);
  const band = useSyncExternalStore(watchBand, () => window.matchMedia(BAND).matches, () => false);
  const stops = useMemo(() => stopsOf(entries, entry => mappedPlaces(entry, places).length > 0), [entries, places]);
  const home = stops.find(s => s.id === current)?.column ?? 0, here = view ?? home;
  const [open, setOpen] = useState(here);
  // The open column follows the entry, and on the Scroll the text.
  const [followed, setFollowed] = useState({ current, here });
  if (followed.current !== current || followed.here !== here) { setFollowed({ current, here }); setOpen(here); }

  // It unrolls to show the names: under the mouse, for the keyboard, or when a
  // finger presses a column. It stays rolled up for a mouse that only crosses it.
  // Escape rolls it up again, without moving the mouse or the keyboard from it.
  const [unrolled, setUnrolled] = useState(false);
  const timer = useRef(0);
  function unroll(on: boolean, wait = 0) {
    window.clearTimeout(timer.current);
    if (wait) timer.current = window.setTimeout(() => setUnrolled(on), wait);
    else setUnrolled(on);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!unrolled) return;
    const elsewhere = (event: PointerEvent) => { if (!strip.current?.contains(event.target as Node)) unroll(false); };
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { event.stopPropagation(); unroll(false); } };
    window.addEventListener("pointerdown", elsewhere, true);
    window.addEventListener("keydown", escape, true);
    return () => {
      window.removeEventListener("pointerdown", elsewhere, true);
      window.removeEventListener("keydown", escape, true);
    };
  }, [unrolled]);

  const settled = useRef(false);
  useEffect(() => {
    const nav = strip.current, at = nav?.querySelector<HTMLElement>("[aria-current]") ?? nav?.querySelector<HTMLElement>("[data-open]");
    if (!nav || !at) return;
    const mark = at.getBoundingClientRect(), frame = nav.getBoundingClientRect();
    const calm = !settled.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    settled.current = true;
    nav.scrollBy({ left: mark.x + mark.width / 2 - frame.x - frame.width / 2, top: mark.y + mark.height / 2 - frame.y - frame.height / 2, behavior: calm ? "auto" : "smooth" });
  }, [band, current, open]);

  // One Tab stop for the whole strip. The arrows run through it in reading order.
  const [at, setAt] = useState<string | null>(null);
  // The stop last used can go when its column closes, without a word from the browser.
  const there = at?.startsWith("column") || stops.some(s => `entry ${s.id}` === at && (band || s.column === open));
  const tabStop = there ? at : band || open === home ? `entry ${current}` : `column ${open}`;
  const stop = (name: string) => ({ tabIndex: tabStop === name ? 0 : -1, onFocus: () => setAt(name) });
  function walk(event: KeyboardEvent<HTMLElement>) {
    const all = [...strip.current!.querySelectorAll<HTMLElement>("button")], from = all.indexOf(event.target as HTMLElement);
    const step = ({ ArrowDown: 1, ArrowUp: -1, ...(band && { ArrowLeft: 1, ArrowRight: -1 }) } as Record<string, number>)[event.key];
    const to = event.key === "Home" ? 0 : event.key === "End" ? all.length - 1 : step ? from + step : -1;
    if (from < 0 || !all[to]) return;
    event.preventDefault();
    all[to].focus();
  }

  return <nav ref={strip} className="scroll-road" aria-label="The scroll in reading order" data-unrolled={unrolled || undefined} onKeyDown={walk}
    onPointerEnter={event => { if (event.pointerType !== "touch") unroll(true, 120); }}
    onPointerLeave={event => { if (event.pointerType !== "touch" && !strip.current?.querySelector(":focus-visible")) unroll(false, 160); }}
    onFocus={event => { if (event.target.matches(":focus-visible")) unroll(true); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) { setAt(null); unroll(false); } }}>
    {ROMAN.map((name, column) => {
      const mine = stops.filter(s => s.column === column), shown = band || column === open;
      const range = `${mine[0]?.id}–${mine[mine.length - 1]?.id}`, carried = stops.find(s => s.column === column - 1 && s.carried)?.carried;
      const place = (first: number, lines: number) => ({ "--first": first - 1, "--span": lines }) as CSSProperties;
      return <section key={name} data-open={shown || undefined} data-home={column === home || undefined} style={{ "--lines": LINES[column] } as CSSProperties}>
        <button type="button" className="strip-column" {...stop(`column ${column}`)} aria-expanded={band ? undefined : shown} aria-current={view === column ? "location" : undefined}
          aria-label={`Column ${name}, entries ${range}`} onPointerUp={event => { if (event.pointerType === "touch") unroll(true); }}
          onClick={() => { setOpen(column); if (view !== column) onColumn?.(column); }}>
          <b>{name}</b><span>{shown ? `Column ${name}` : `Entries ${range}`}</span>
        </button>
        <ol aria-hidden={!shown || undefined}>
          {carried && <li className="strip-carried" aria-hidden="true" style={place(1, carried)}/>}
          {mine.map(({ id, title, first, last, mapped }, i) => {
            // Two entries that meet within a line have half of it each.
            const before = mine[i - 1]?.last === first ? .5 : 0, after = mine[i + 1]?.first === last ? .5 : 0;
            return <li key={id} data-unmapped={!mapped || undefined} style={place(first + before, last - first + 1 - before - after)}>
            {shown ? <button type="button" {...stop(`entry ${id}`)} aria-current={id === current || undefined} aria-label={`Entry ${id}, ${title}${mapped ? "" : ", not on the map"}`} title={mapped ? undefined : "Not on the map"}
              onClick={() => { onEntry(id); if (!strip.current?.matches(":hover")) unroll(false); }}><b>{id}</b><i/><span>{title}</span></button> : <i/>}
            </li>;
          })}
        </ol>
      </section>;
    })}
  </nav>;
}

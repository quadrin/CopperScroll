/* atlas-strip.tsx */
"use client";
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { mappedPlaces } from "/CopperScroll/atlas-site/assets/ui-e56bb2072fa1/app/atlas-geography.ts.js";
import { LINES, ROMAN, stopsOf } from "/CopperScroll/atlas-site/assets/ui-e56bb2072fa1/app/atlas-strip-model.ts.js";
const BAND = "(max-width: 760px) and (min-height: 479px)";
const watchBand = (changed) => {
  const query = window.matchMedia(BAND);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
export default function ScrollStrip({ entries, places, current, view, onEntry, onColumn }) {
  const strip = useRef(null);
  const band = useSyncExternalStore(watchBand, () => window.matchMedia(BAND).matches, () => false);
  const stops = useMemo(() => stopsOf(entries, (entry) => mappedPlaces(entry, places).length > 0), [entries, places]);
  const home = stops.find((s) => s.id === current)?.column ?? 0, here = view ?? home;
  const [open, setOpen] = useState(here);
  const [followed, setFollowed] = useState({ current, here });
  if (followed.current !== current || followed.here !== here) {
    setFollowed({ current, here });
    setOpen(here);
  }
  const [unrolled, setUnrolled] = useState(false);
  const timer = useRef(0);
  function unroll(on, wait = 0) {
    window.clearTimeout(timer.current);
    if (wait) timer.current = window.setTimeout(() => setUnrolled(on), wait);
    else setUnrolled(on);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!unrolled) return;
    const elsewhere = (event) => {
      if (!strip.current?.contains(event.target)) unroll(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        unroll(false);
      }
    };
    window.addEventListener("pointerdown", elsewhere, true);
    window.addEventListener("keydown", escape, true);
    return () => {
      window.removeEventListener("pointerdown", elsewhere, true);
      window.removeEventListener("keydown", escape, true);
    };
  }, [unrolled]);
  const settled = useRef(false);
  useEffect(() => {
    const nav = strip.current, at2 = nav?.querySelector("[aria-current]") ?? nav?.querySelector("[data-open]");
    if (!nav || !at2) return;
    const mark = at2.getBoundingClientRect(), frame = nav.getBoundingClientRect();
    const calm = !settled.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    settled.current = true;
    nav.scrollBy({ left: mark.x + mark.width / 2 - frame.x - frame.width / 2, top: mark.y + mark.height / 2 - frame.y - frame.height / 2, behavior: calm ? "auto" : "smooth" });
  }, [band, current, open]);
  const [at, setAt] = useState(null);
  const there = at?.startsWith("column") || stops.some((s) => `entry ${s.id}` === at && (band || s.column === open));
  const tabStop = there ? at : band || open === home ? `entry ${current}` : `column ${open}`;
  const stop = (name) => ({ tabIndex: tabStop === name ? 0 : -1, onFocus: () => setAt(name) });
  function walk(event) {
    const all = [...strip.current.querySelectorAll("button")], from = all.indexOf(event.target);
    const step = { ArrowDown: 1, ArrowUp: -1, ...band && { ArrowLeft: 1, ArrowRight: -1 } }[event.key];
    const to = event.key === "Home" ? 0 : event.key === "End" ? all.length - 1 : step ? from + step : -1;
    if (from < 0 || !all[to]) return;
    event.preventDefault();
    all[to].focus();
  }
  return /* @__PURE__ */ jsx(
    "nav",
    {
      ref: strip,
      className: "scroll-road",
      "aria-label": "The scroll in reading order",
      "data-unrolled": unrolled || void 0,
      onKeyDown: walk,
      onPointerEnter: (event) => {
        if (event.pointerType !== "touch") unroll(true, 120);
      },
      onPointerLeave: (event) => {
        if (event.pointerType !== "touch" && !strip.current?.querySelector(":focus-visible")) unroll(false, 160);
      },
      onFocus: (event) => {
        if (event.target.matches(":focus-visible")) unroll(true);
      },
      onBlur: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setAt(null);
          unroll(false);
        }
      },
      children: ROMAN.map((name, column) => {
        const mine = stops.filter((s) => s.column === column), shown = band || column === open;
        const range = `${mine[0]?.id}–${mine[mine.length - 1]?.id}`, carried = stops.find((s) => s.column === column - 1 && s.carried)?.carried;
        const place = (first, lines) => ({ "--first": first - 1, "--span": lines });
        return /* @__PURE__ */ jsxs("section", { "data-open": shown || void 0, "data-home": column === home || void 0, style: { "--lines": LINES[column] }, children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              className: "strip-column",
              ...stop(`column ${column}`),
              "aria-expanded": band ? void 0 : shown,
              "aria-current": view === column ? "location" : void 0,
              "aria-label": `Column ${name}, entries ${range}`,
              onPointerUp: (event) => {
                if (event.pointerType === "touch") unroll(true);
              },
              onClick: () => {
                setOpen(column);
                if (view !== column) onColumn?.(column);
              },
              children: [
                /* @__PURE__ */ jsx("b", { children: name }),
                /* @__PURE__ */ jsx("span", { children: shown ? `Column ${name}` : `Entries ${range}` })
              ]
            }
          ),
          /* @__PURE__ */ jsxs("ol", { "aria-hidden": !shown || void 0, children: [
            carried && /* @__PURE__ */ jsx("li", { className: "strip-carried", "aria-hidden": "true", style: place(1, carried) }),
            mine.map(({ id, title, first, last, mapped }, i) => {
              const before = mine[i - 1]?.last === first ? 0.5 : 0, after = mine[i + 1]?.first === last ? 0.5 : 0;
              return /* @__PURE__ */ jsx("li", { "data-unmapped": !mapped || void 0, style: place(first + before, last - first + 1 - before - after), children: shown ? /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  ...stop(`entry ${id}`),
                  "aria-current": id === current || void 0,
                  "aria-label": `Entry ${id}, ${title}${mapped ? "" : ", not on the map"}`,
                  title: mapped ? void 0 : "Not on the map",
                  onClick: () => {
                    onEntry(id);
                    if (!strip.current?.matches(":hover")) unroll(false);
                  },
                  children: [
                    /* @__PURE__ */ jsx("b", { children: id }),
                    /* @__PURE__ */ jsx("i", {}),
                    /* @__PURE__ */ jsx("span", { children: title })
                  ]
                }
              ) : /* @__PURE__ */ jsx("i", {}) }, id);
            })
          ] })
        ] }, name);
      })
    }
  );
}

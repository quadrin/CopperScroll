/* atlas-walk-measure-card.tsx */
"use client";
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { useEffect, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { CUBITS, DEFAULT_CUBIT, MEASURE_LABEL, MEASURE_LIMIT, measureBetween } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-walk-measure.ts.js";
const STORE = "atlas-measure-cubit";
function storedCubit() {
  try {
    const v = Number(localStorage.getItem(STORE));
    return CUBITS.some((c) => c.metres === v) ? v : DEFAULT_CUBIT;
  } catch {
    return DEFAULT_CUBIT;
  }
}
export default function WalkMeasureCard({ points, style, units, onClear }) {
  const [cubit, setCubit] = useState(storedCubit);
  const [locked, setLocked] = useState(() => typeof document !== "undefined" && !!document.pointerLockElement);
  useEffect(() => {
    const sync = () => setLocked(!!document.pointerLockElement);
    document.addEventListener("pointerlockchange", sync);
    return () => document.removeEventListener("pointerlockchange", sync);
  }, []);
  const chosen = CUBITS.find((c) => c.metres === cubit) ?? CUBITS.find((c) => c.metres === DEFAULT_CUBIT);
  const m = points.length === 2 ? measureBetween(points[0], points[1]) : null;
  const calibrated = units === "metres";
  const unit = calibrated ? "m" : "model units";
  const source = chosen.source.split("/").flatMap((part, i) => i ? ["/", /* @__PURE__ */ jsx("wbr", {}, i), part] : [part]);
  const cubits = (metres) => `${(metres / cubit).toFixed(1)} cubits`;
  const row = (label, key, metres, text = `${metres.toFixed(2)} ${unit}`) => /* @__PURE__ */ jsxs("div", { "data-measure": key, children: [
    /* @__PURE__ */ jsx("dt", { children: label }),
    /* @__PURE__ */ jsxs("dd", { children: [
      /* @__PURE__ */ jsx("span", { children: text }),
      /* @__PURE__ */ jsx("span", { children: calibrated ? cubits(Math.abs(metres)) : "Scale uncalibrated" })
    ] })
  ] });
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    locked && /* @__PURE__ */ jsx("div", { className: "walk-measure-crosshair", "aria-hidden": "true" }),
    /* @__PURE__ */ jsxs("aside", { className: "walk-measure-card", "aria-label": "Measurement", children: [
      /* @__PURE__ */ jsxs("header", { children: [
        /* @__PURE__ */ jsx("strong", { children: MEASURE_LABEL }),
        points.length > 0 && /* @__PURE__ */ jsx("button", { className: "at-key", onMouseDown: (e) => e.preventDefault(), onClick: onClear, children: "Clear" })
      ] }),
      m ? /* @__PURE__ */ jsxs("dl", { children: [
        row("Horizontal", "horizontal", m.horizontal),
        row("Height difference", "rise", m.rise, `${m.rise >= 0 ? "+" : "−"}${Math.abs(m.rise).toFixed(2)} ${unit}${Math.abs(m.rise) >= 5e-3 ? ` (B ${m.rise > 0 ? "above" : "below"} A)` : ""}`),
        row("Slope distance", "slope", m.slope)
      ] }) : /* @__PURE__ */ jsxs("p", { className: "walk-measure-hint", children: [
        points.length ? "Click a second point (B)." : "Click a point (A) on the model or the ground.",
        locked ? " With the mouse captured, the point is under the cross." : ""
      ] }),
      m && /* @__PURE__ */ jsx("p", { className: "walk-measure-help", children: "A third click starts a new measurement; Esc clears." }),
      /* @__PURE__ */ jsx("p", { className: "walk-measure-limit", children: MEASURE_LIMIT }),
      /* @__PURE__ */ jsxs("label", { className: "walk-measure-cubit", children: [
        "Cubit",
        /* @__PURE__ */ jsx("select", { className: "at-field", disabled: !calibrated, "aria-describedby": !calibrated ? "measure-scale-limit" : void 0, value: cubit, onChange: (e) => {
          const v = Number(e.currentTarget.value);
          setCubit(v);
          try {
            localStorage.setItem(STORE, String(v));
          } catch {
          }
          e.currentTarget.blur();
        }, children: CUBITS.map((c) => /* @__PURE__ */ jsxs("option", { value: c.metres, children: [
          c.metres.toFixed(3),
          " m · ",
          c.name,
          c.metres === DEFAULT_CUBIT ? " (default)" : ""
        ] }, c.metres)) })
      ] }),
      /* @__PURE__ */ jsxs("small", { className: "walk-measure-source", children: [
        source,
        chosen.metres === DEFAULT_CUBIT ? " (the default)" : "",
        "."
      ] }),
      !calibrated && /* @__PURE__ */ jsx("small", { id: "measure-scale-limit", className: "walk-measure-caveat walk-measure-units", children: "This model has no calibrated physical scale. Distances use model units; metre and cubit conversions are unavailable." }),
      style === "minecraft" && /* @__PURE__ */ jsx("small", { className: "walk-measure-caveat", children: "Blocks: an edge or a height can be off by up to half a block." }),
      /* @__PURE__ */ jsx("small", { className: "walk-measure-caveat", children: "Many heights and sizes in the display model are illustrative (Sources & assumptions)." })
    ] })
  ] });
}

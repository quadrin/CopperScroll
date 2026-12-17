"use client";

import { useEffect, useState } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js";
import { CUBITS, DEFAULT_CUBIT, MEASURE_LABEL, MEASURE_LIMIT, measureBetween } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-walk-measure.ts.js";

import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const STORE = "atlas-measure-cubit";
function storedCubit() {
  try {
    const v = Number(localStorage.getItem(STORE));
    return CUBITS.some(c => c.metres === v) ? v : DEFAULT_CUBIT;
  } catch {
    return DEFAULT_CUBIT;
  }
}

// The numbers of the eye-level measuring tool (atlas-walk-measure.ts), in metres and in a chosen cubit.
// The points are picked on the display model; the card says so, and that it is not a test.
export default function WalkMeasureCard({
  points,
  style,
  units,
  onClear
}) {
  var _CUBITS$find;
  const [cubit, setCubit] = useState(storedCubit);
  const [locked, setLocked] = useState(() => typeof document !== "undefined" && !!document.pointerLockElement);
  useEffect(() => {
    const sync = () => setLocked(!!document.pointerLockElement);
    document.addEventListener("pointerlockchange", sync);
    return () => document.removeEventListener("pointerlockchange", sync);
  }, []);
  const chosen = (_CUBITS$find = CUBITS.find(c => c.metres === cubit)) !== null && _CUBITS$find !== void 0 ? _CUBITS$find : CUBITS.find(c => c.metres === DEFAULT_CUBIT);
  const m = points.length === 2 ? measureBetween(points[0], points[1]) : null;
  const calibrated = units === "metres";
  const unit = calibrated ? "m" : "model units";
  const cubits = metres => `${(metres / cubit).toFixed(1)} cubits`;
  const row = (label, key, metres, text = `${metres.toFixed(2)} ${unit}`) => /*#__PURE__*/_jsxs("div", {
    "data-measure": key,
    children: [/*#__PURE__*/_jsx("dt", {
      children: label
    }), /*#__PURE__*/_jsxs("dd", {
      children: [/*#__PURE__*/_jsx("span", {
        children: text
      }), /*#__PURE__*/_jsx("span", {
        children: calibrated ? cubits(Math.abs(metres)) : "Scale uncalibrated"
      })]
    })]
  });
  return /*#__PURE__*/_jsxs(_Fragment, {
    children: [locked && /*#__PURE__*/_jsx("div", {
      className: "walk-measure-crosshair",
      "aria-hidden": "true"
    }), /*#__PURE__*/_jsxs("aside", {
      className: "walk-measure-card",
      "aria-label": "Measurement",
      children: [/*#__PURE__*/_jsxs("header", {
        children: [/*#__PURE__*/_jsx("strong", {
          children: "Measure"
        }), points.length > 0 && /*#__PURE__*/_jsx("button", {
          onMouseDown: e => e.preventDefault(),
          onClick: onClear,
          children: "Clear"
        })]
      }), /*#__PURE__*/_jsx("p", {
        className: "walk-measure-warning",
        children: MEASURE_LABEL
      }), m ? /*#__PURE__*/_jsxs("dl", {
        children: [row("Horizontal", "horizontal", m.horizontal), row("Height difference", "rise", m.rise, `${m.rise >= 0 ? "+" : "−"}${Math.abs(m.rise).toFixed(2)} ${unit}${Math.abs(m.rise) >= .005 ? ` (B ${m.rise > 0 ? "above" : "below"} A)` : ""}`), row("Slope distance", "slope", m.slope)]
      }) : /*#__PURE__*/_jsxs("p", {
        className: "walk-measure-hint",
        children: [points.length ? "Click a second point (B)." : "Click a point (A) on the model or the ground.", locked ? " With the mouse captured, the point is under the cross." : ""]
      }), /*#__PURE__*/_jsxs("label", {
        className: "walk-measure-cubit",
        children: ["Cubit", /*#__PURE__*/_jsx("select", {
          disabled: !calibrated,
          "aria-describedby": !calibrated ? "measure-scale-limit" : undefined,
          value: cubit,
          onChange: e => {
            const v = Number(e.currentTarget.value);
            setCubit(v);
            try {
              localStorage.setItem(STORE, String(v));
            } catch {/* per-viewer convenience only */}
            e.currentTarget.blur();
          },
          children: CUBITS.map(c => /*#__PURE__*/_jsxs("option", {
            value: c.metres,
            children: [c.metres.toFixed(3), " m \xB7 ", c.name, c.metres === DEFAULT_CUBIT ? " (default)" : ""]
          }, c.metres))
        })]
      }), /*#__PURE__*/_jsxs("small", {
        className: "walk-measure-source",
        children: [chosen.source, chosen.metres === DEFAULT_CUBIT ? " (the default)" : "", "."]
      }), !calibrated && /*#__PURE__*/_jsx("small", {
        id: "measure-scale-limit",
        className: "walk-measure-caveat walk-measure-units",
        children: "This model has no calibrated physical scale. Distances use model units; metre and cubit conversions are unavailable."
      }), style === "minecraft" && /*#__PURE__*/_jsx("small", {
        className: "walk-measure-caveat",
        children: "Blocks: an edge or a height can be off by up to half a block."
      }), /*#__PURE__*/_jsx("small", {
        className: "walk-measure-caveat",
        children: "Many heights and sizes in the display model are illustrative (Sources & assumptions)."
      }), /*#__PURE__*/_jsx("p", {
        className: "walk-measure-limit",
        children: MEASURE_LIMIT
      }), /*#__PURE__*/_jsx("small", {
        className: "walk-measure-help",
        children: "A third click starts a new measurement \xB7 Esc clears."
      })]
    })]
  });
}

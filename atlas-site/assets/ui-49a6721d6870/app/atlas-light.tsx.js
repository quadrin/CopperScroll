/* atlas-light.tsx */
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
const HOME = 315, turn = "hillshade-illumination-direction";
const from = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
const steps = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 45, PageDown: -45 };
export default function LightDial({ map, onNorth }) {
  const ring = useRef(null), held = useRef(false);
  const [angle, setAngle] = useState(() => Number(map.getPaintProperty("relief", turn) ?? HOME));
  function shine(next) {
    const degrees = (Math.round(next) % 360 + 360) % 360;
    setAngle(degrees);
    map.setPaintProperty("relief", turn, degrees);
  }
  function follow(event) {
    const box = ring.current.getBoundingClientRect();
    shine(Math.atan2(event.clientX - box.x - box.width / 2, box.y + box.height / 2 - event.clientY) * 180 / Math.PI + map.getBearing());
  }
  function key(event) {
    if (event.key !== "Home" && !(event.key in steps)) return;
    event.preventDefault();
    shine(event.key === "Home" ? HOME : angle + steps[event.key]);
  }
  const letGo = () => {
    held.current = false;
  };
  return /* @__PURE__ */ jsxs("div", { className: "light-dial", children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: ring,
        className: "light-ring",
        role: "slider",
        tabIndex: 0,
        title: "Light: drag it around the land",
        "aria-label": "Light",
        "aria-valuemin": 0,
        "aria-valuemax": 359,
        "aria-valuenow": angle,
        "aria-valuetext": `from the ${from[Math.round(angle / 45) % 8]}`,
        onKeyDown: key,
        onDoubleClick: () => shine(HOME),
        onPointerMove: (event) => {
          if (held.current) follow(event);
        },
        onPointerDown: (event) => {
          held.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        },
        onPointerUp: letGo,
        onPointerCancel: letGo,
        children: /* @__PURE__ */ jsx("i", { style: { transform: `rotate(calc(${angle}deg - var(--bearing, 0) * 1deg))` } })
      }
    ),
    /* @__PURE__ */ jsx(NorthKey, { onNorth })
  ] });
}
export function NorthKey({ onNorth, disabled }) {
  return /* @__PURE__ */ jsx("button", { type: "button", disabled, "aria-label": "Reset north", title: "Reset north", onClick: onNorth, children: /* @__PURE__ */ jsxs("svg", { className: "flow-north", viewBox: "0 0 24 24", width: "22", height: "22", "aria-hidden": true, children: [
    /* @__PURE__ */ jsx("path", { d: "M12 2.5 15.6 12H8.4z", fill: "currentColor" }),
    /* @__PURE__ */ jsx("path", { d: "M12 21.5 8.4 12h7.2z", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinejoin: "round" })
  ] }) });
}

/* atlas-walk-touch.tsx */
"use client";
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { ArrowUpLeft, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsUp, Maximize2, Minimize2 } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
const KEYS = { forward: ["w"], back: ["s"], left: ["a"], right: ["d"], "forward-left": ["w", "a"], "forward-right": ["w", "d"] };
const GRID = [["forward-left", "forward", "forward-right"], ["left", "centre", "right"], [null, "back", null]];
const PAD = [["forward-left", "Forward left", ArrowUpLeft], ["forward", "Forward", ChevronUp], ["forward-right", "Forward right", ArrowUpRight], ["left", "Left", ChevronLeft], ["right", "Right", ChevronRight], ["back", "Back", ChevronDown]];
const diagonal = (cell) => cell === "forward-left" || cell === "forward-right";
export default function WalkTouchControls({ walker, flying, crouched, sprintEnabled }) {
  const fingers = useRef(/* @__PURE__ */ new Map());
  const [cells, setCells] = useState([]);
  const [buttons, setButtons] = useState([]);
  const [fullscreen, setFullscreen] = useState(false);
  const canFullscreen = typeof document !== "undefined" && !!document.fullscreenEnabled;
  const keysHeld = () => [...new Set([...fingers.current.values()].flatMap((f) => f.keys))];
  const place = (id, cell) => {
    const before = keysHeld();
    const live = cell !== void 0 && diagonal(cell) && !before.includes("w") ? null : cell;
    if (live === void 0) fingers.current.delete(id);
    else fingers.current.set(id, { cell: live, keys: live && live !== "centre" ? KEYS[live] : [] });
    const after = keysHeld(), w = walker();
    for (const k of before) if (!after.includes(k)) w?.release(k);
    for (const k of after) if (!before.includes(k)) w?.press(k);
    setCells([...fingers.current.values()].map((f) => f.cell));
  };
  const cellAt = (pad, x, y) => {
    const r = pad.getBoundingClientRect(), col = Math.min(2, Math.max(0, Math.floor((x - r.left) / r.width * 3))), row = Math.min(2, Math.max(0, Math.floor((y - r.top) / r.height * 3)));
    return GRID[row][col];
  };
  const capture = (e) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
    }
  };
  const down = (e) => {
    e.preventDefault();
    capture(e);
    const cell = cellAt(e.currentTarget, e.clientX, e.clientY);
    if (cell === "centre" && !flying) walker()?.toggleCrouch();
    place(e.pointerId, cell);
  };
  const move = (e) => {
    if (fingers.current.has(e.pointerId)) place(e.pointerId, cellAt(e.currentTarget, e.clientX, e.clientY));
  };
  const up = (e) => {
    if (fingers.current.has(e.pointerId)) place(e.pointerId, void 0);
  };
  const step = (e, keys) => {
    if (e.detail !== 0) return;
    const w = walker();
    keys.forEach((k) => w?.press(k));
    setTimeout(() => keys.forEach((k) => w?.release(k)), 250);
  };
  const holdKey = (key) => {
    const release = () => {
      walker()?.release(key);
      setButtons((b) => b.filter((x) => x !== key));
    };
    return {
      onPointerDown: (e) => {
        e.preventDefault();
        capture(e);
        walker()?.press(key);
        setButtons((b) => [...b, key]);
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
      onClick: (e) => step(e, [key])
    };
  };
  useEffect(() => {
    const sync = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    const held = fingers.current;
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      held.clear();
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {
      });
    };
  }, []);
  const forward = cells.some((c) => c === "forward" || diagonal(c));
  return /* @__PURE__ */ jsxs("div", { className: "walk-touch", "aria-label": "Touch controls", children: [
    /* @__PURE__ */ jsxs("div", { className: "walk-touch-pad", role: "group", "aria-label": "Move", onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, onLostPointerCapture: up, children: [
      PAD.map(([cell, label, Icon]) => /* @__PURE__ */ jsx("button", { className: `walk-touch-${cell}`, "aria-label": label, hidden: diagonal(cell) && !forward, "data-held": cells.includes(cell), onClick: (e) => step(e, KEYS[cell]), children: /* @__PURE__ */ jsx(Icon, { size: 26, strokeWidth: 2 }) }, cell)),
      /* @__PURE__ */ jsx("button", { className: "walk-touch-centre", "aria-label": "Crouch", "aria-pressed": crouched, disabled: flying, onClick: (e) => {
        if (e.detail === 0) walker()?.toggleCrouch();
      }, children: /* @__PURE__ */ jsx("span", {}) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "walk-touch-actions", children: [
      /* @__PURE__ */ jsxs("div", { className: "walk-touch-modes", children: [
        /* @__PURE__ */ jsx("button", { "aria-pressed": sprintEnabled, title: "Sprint (or double-tap forward)", onClick: () => walker()?.toggleSprint(), children: "Sprint" }),
        /* @__PURE__ */ jsx("button", { "aria-pressed": flying, title: "Creative-mode flight (or double-tap jump)", onClick: () => walker()?.toggleFly(), children: "Fly" }),
        canFullscreen && /* @__PURE__ */ jsx("button", { "aria-label": fullscreen ? "Exit full screen" : "Full screen", "aria-pressed": fullscreen, onClick: () => {
          if (document.fullscreenElement) void document.exitFullscreen().catch(() => {
          });
          else void document.documentElement.requestFullscreen().catch(() => {
          });
        }, children: fullscreen ? /* @__PURE__ */ jsx(Minimize2, { size: 20 }) : /* @__PURE__ */ jsx(Maximize2, { size: 20 }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "walk-touch-lift", children: [
        flying && /* @__PURE__ */ jsx("button", { className: "walk-touch-down", "aria-label": "Down", "data-held": buttons.includes("shift"), ...holdKey("shift"), children: /* @__PURE__ */ jsx(ChevronDown, { size: 30, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsx("button", { className: "walk-touch-jump", "aria-label": flying ? "Up" : "Jump", "data-held": buttons.includes(" "), ...holdKey(" "), children: flying ? /* @__PURE__ */ jsx(ChevronUp, { size: 30, strokeWidth: 2 }) : /* @__PURE__ */ jsx(ChevronsUp, { size: 30, strokeWidth: 2 }) })
      ] })
    ] })
  ] });
}

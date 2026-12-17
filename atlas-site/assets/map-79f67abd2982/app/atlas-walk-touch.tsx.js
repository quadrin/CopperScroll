"use client";

import { useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js";
import { ArrowUpLeft, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsUp, Maximize2, Minimize2 } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/icons.js";


// On-screen controls for touch screens, after Minecraft Pocket Edition: a D-pad at the bottom left and a jump
// button at the bottom right; look by dragging the view. A finger can slide between the arrows; the diagonal
// arrows appear while moving forward; the centre is crouch. Double-tap forward to sprint and jump to fly, as with
// the keys (atlas-walk-physics.ts). The controls press the same keys as the keyboard, so the walk is unchanged.
import { jsx as _jsx, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const KEYS = {
  forward: ["w"],
  back: ["s"],
  left: ["a"],
  right: ["d"],
  "forward-left": ["w", "a"],
  "forward-right": ["w", "d"]
};
const GRID = [["forward-left", "forward", "forward-right"], ["left", "centre", "right"], [null, "back", null]];
const PAD = [["forward-left", "Forward left", ArrowUpLeft], ["forward", "Forward", ChevronUp], ["forward-right", "Forward right", ArrowUpRight], ["left", "Left", ChevronLeft], ["right", "Right", ChevronRight], ["back", "Back", ChevronDown]];
const diagonal = cell => cell === "forward-left" || cell === "forward-right";
export default function WalkTouchControls({
  walker,
  flying,
  crouched,
  sprintEnabled
}) {
  // Each finger on the D-pad holds one cell and its keys.
  const fingers = useRef(new Map());
  const [cells, setCells] = useState([]);
  const [buttons, setButtons] = useState([]);
  const [fullscreen, setFullscreen] = useState(false);
  const canFullscreen = typeof document !== "undefined" && !!document.fullscreenEnabled;
  const keysHeld = () => [...new Set([...fingers.current.values()].flatMap(f => f.keys))];
  const place = (id, cell) => {
    const before = keysHeld();
    // A diagonal works only while forward is held, as it appears only then.
    const live = cell !== undefined && diagonal(cell) && !before.includes("w") ? null : cell;
    if (live === undefined) fingers.current.delete(id);else fingers.current.set(id, {
      cell: live,
      keys: live && live !== "centre" ? KEYS[live] : []
    });
    const after = keysHeld(),
      w = walker();
    for (const k of before) if (!after.includes(k)) w === null || w === void 0 || w.release(k);
    for (const k of after) if (!before.includes(k)) w === null || w === void 0 || w.press(k);
    setCells([...fingers.current.values()].map(f => f.cell));
  };
  const cellAt = (pad, x, y) => {
    const r = pad.getBoundingClientRect(),
      col = Math.min(2, Math.max(0, Math.floor((x - r.left) / r.width * 3))),
      row = Math.min(2, Math.max(0, Math.floor((y - r.top) / r.height * 3)));
    return GRID[row][col];
  };
  // Capture keeps a finger's moves on its control; a pointer that cannot be captured still works.
  const capture = e => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {/* not an active pointer */}
  };
  const down = e => {
    var _walker;
    e.preventDefault();
    capture(e);
    const cell = cellAt(e.currentTarget, e.clientX, e.clientY);
    if (cell === "centre" && !flying) (_walker = walker()) === null || _walker === void 0 || _walker.toggleCrouch();
    place(e.pointerId, cell);
  };
  const move = e => {
    if (fingers.current.has(e.pointerId)) place(e.pointerId, cellAt(e.currentTarget, e.clientX, e.clientY));
  };
  const up = e => {
    if (fingers.current.has(e.pointerId)) place(e.pointerId, undefined);
  };
  // Keyboard or screen-reader activation (a click without a pointer) takes one short step.
  const step = (e, keys) => {
    if (e.detail !== 0) return;
    const w = walker();
    keys.forEach(k => w === null || w === void 0 ? void 0 : w.press(k));
    setTimeout(() => keys.forEach(k => w === null || w === void 0 ? void 0 : w.release(k)), 250);
  };
  const holdKey = key => {
    const release = () => {
      var _walker2;
      (_walker2 = walker()) === null || _walker2 === void 0 || _walker2.release(key);
      setButtons(b => b.filter(x => x !== key));
    };
    return {
      onPointerDown: e => {
        var _walker3;
        e.preventDefault();
        capture(e);
        (_walker3 = walker()) === null || _walker3 === void 0 || _walker3.press(key);
        setButtons(b => [...b, key]);
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
      onClick: e => step(e, [key])
    };
  };
  useEffect(() => {
    const sync = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    const held = fingers.current;
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      held.clear();
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, []);
  const forward = cells.some(c => c === "forward" || diagonal(c));
  return /*#__PURE__*/_jsxs("div", {
    className: "walk-touch",
    "aria-label": "Touch controls",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "walk-touch-pad",
      role: "group",
      "aria-label": "Move",
      onPointerDown: down,
      onPointerMove: move,
      onPointerUp: up,
      onPointerCancel: up,
      onLostPointerCapture: up,
      children: [PAD.map(([cell, label, Icon]) => /*#__PURE__*/_jsx("button", {
        className: `walk-touch-${cell}`,
        "aria-label": label,
        hidden: diagonal(cell) && !forward,
        "data-held": cells.includes(cell),
        onClick: e => step(e, KEYS[cell]),
        children: /*#__PURE__*/_jsx(Icon, {
          size: 26,
          strokeWidth: 2.5
        })
      }, cell)), /*#__PURE__*/_jsx("button", {
        className: "walk-touch-centre",
        "aria-label": "Crouch",
        "aria-pressed": crouched,
        disabled: flying,
        onClick: e => {
          var _walker4;
          if (e.detail === 0) (_walker4 = walker()) === null || _walker4 === void 0 || _walker4.toggleCrouch();
        },
        children: /*#__PURE__*/_jsx("span", {})
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "walk-touch-actions",
      children: [canFullscreen && /*#__PURE__*/_jsx("button", {
        className: "walk-touch-small",
        "aria-label": fullscreen ? "Exit full screen" : "Full screen",
        "aria-pressed": fullscreen,
        onClick: () => {
          if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});else void document.documentElement.requestFullscreen().catch(() => {});
        },
        children: fullscreen ? /*#__PURE__*/_jsx(Minimize2, {
          size: 18
        }) : /*#__PURE__*/_jsx(Maximize2, {
          size: 18
        })
      }), /*#__PURE__*/_jsx("button", {
        className: "walk-touch-small",
        "aria-pressed": flying,
        title: "Creative-mode flight (or double-tap jump)",
        onClick: () => {
          var _walker5;
          return (_walker5 = walker()) === null || _walker5 === void 0 ? void 0 : _walker5.toggleFly();
        },
        children: "Fly"
      }), /*#__PURE__*/_jsx("button", {
        className: "walk-touch-small",
        "aria-pressed": sprintEnabled,
        title: "Sprint (or double-tap forward)",
        onClick: () => {
          var _walker6;
          return (_walker6 = walker()) === null || _walker6 === void 0 ? void 0 : _walker6.toggleSprint();
        },
        children: "Sprint"
      }), flying && /*#__PURE__*/_jsx("button", {
        className: "walk-touch-big walk-touch-down",
        "aria-label": "Down",
        "data-held": buttons.includes("shift"),
        ...holdKey("shift"),
        children: /*#__PURE__*/_jsx(ChevronDown, {
          size: 30,
          strokeWidth: 2.5
        })
      }), /*#__PURE__*/_jsx("button", {
        className: "walk-touch-big walk-touch-jump",
        "aria-label": flying ? "Up" : "Jump",
        "data-held": buttons.includes(" "),
        ...holdKey(" "),
        children: flying ? /*#__PURE__*/_jsx(ChevronUp, {
          size: 30,
          strokeWidth: 2.5
        }) : /*#__PURE__*/_jsx(ChevronsUp, {
          size: 30,
          strokeWidth: 2.5
        })
      })]
    })]
  });
}

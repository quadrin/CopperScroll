/* atlas-photo.tsx */
"use client";
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { Fragment as Fragment2, useCallback, useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { ArrowRight, ChevronLeft, ChevronRight, Focus, Minus, Plus, RotateCcw } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import photo from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-photo-data.json.js";
import { Reload } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-boundary.tsx.js";
import { plain, ReadingCard, Segments, useScrollText } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-text.tsx.js";
import ReaderBranches from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-reader-branches.tsx.js";
import { photoTarget, wordOwner } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-reader-model.ts.js";
import { parseAtlasHash } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-navigation.ts.js";
const START = { x: 170, y: 330, width: 700, height: 1e3 };
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const viewDescriptions = {
  photo: "The published museum photograph, full size.",
  grooves: "Computed groove contrast from the photograph. Corrosion pits and cracks can also appear as dark lines.",
  relief: "Computed grayscale with noise reduction and local contrast."
};
function bounded(b) {
  return { ...b, x: clamp(b.x, -300, photo.width - b.width + 300), y: clamp(b.y, -300, photo.height - b.height + 300) };
}
export default function PhotoReader({ entryId, onEntry, onText, onUnavailable }) {
  const { data, failed, lineWords, notesFor } = useScrollText();
  const [selection, setSelection] = useState(() => ({ entryId, index: data ? photoTarget(data, entryId).index : null }));
  const selected = selection.entryId === entryId && selection.index !== null ? selection.index : data ? photoTarget(data, entryId).index : 1;
  const [view, setView] = useState(START);
  const [tracing, setTracing] = useState(false);
  const [viewId, setViewId] = useState("photo");
  const [opacity, setOpacity] = useState(0.85);
  const [original, setOriginal] = useState(false);
  const [imageState, setImageState] = useState("loading");
  const [retry, setRetry] = useState(0);
  const svg = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  const pinch = useRef(null);
  const pointers = useRef(/* @__PURE__ */ new Map());
  const item = photo.words[selected];
  const line = Object.values(data?.entries ?? {}).flat().find((l) => l.ref === item.line);
  const word = line?.w[item.word];
  const owner = data ? wordOwner(data, item.line, item.word) : void 0;
  const base = define_import_meta_env_default?.BASE_URL ?? "/";
  const layer = photo.views.find((v) => v.id === viewId) ?? photo.views.find((v) => v.id === "photo");
  useEffect(() => {
    if (!data) return;
    const target = photoTarget(data, entryId);
    const requestedEntry = parseAtlasHash(window.location.hash)?.entryId;
    if (target.entryId !== entryId && (!requestedEntry || requestedEntry === entryId)) onUnavailable();
  }, [data, entryId, onUnavailable]);
  function chooseView(id) {
    if (id === viewId) return;
    setImageState("loading");
    setViewId(id);
  }
  const zoom = useCallback((factor, cx, cy) => {
    setView((b) => {
      const w = clamp(b.width * factor, 150, 1400), f = w / b.width;
      const x = cx ?? b.x + b.width / 2, y = cy ?? b.y + b.height / 2;
      return bounded({ x: x - (x - b.x) * f, y: y - (y - b.y) * f, width: w, height: b.height * f });
    });
  }, []);
  function focus(index = selected) {
    const [x, y, w, h] = photo.words[index].box;
    const rect = svg.current?.getBoundingClientRect();
    const aspect = rect ? rect.width / rect.height : 0.8;
    const width = Math.max(w + 100, (h + 160) * aspect);
    const height = width / aspect;
    setView(bounded({ x: x + w / 2 - width / 2, y: y + h / 2 - height / 2, width, height }));
  }
  function pick(index, center = false) {
    const word2 = photo.words[index];
    const nextOwner = data ? wordOwner(data, word2.line, word2.word) : void 0;
    setSelection({ entryId: nextOwner ?? entryId, index });
    if (nextOwner && nextOwner !== entryId) onEntry(nextOwner);
    if (center) focus(index);
  }
  function next(delta) {
    pick((selected + delta + photo.words.length) % photo.words.length, true);
  }
  function start(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const rect = e.currentTarget.getBoundingClientRect();
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, view, scale: Math.min(rect.width / view.width, rect.height / view.height), moved: false };
    moved.current = false;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), view };
    }
  }
  function move(e) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()], p = pinch.current;
      const width = clamp(p.view.width * p.distance / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), 150, 1400);
      const height = p.view.height * width / p.view.width;
      setView(bounded({ x: p.view.x + (p.view.width - width) / 2, y: p.view.y + (p.view.height - height) / 2, width, height }));
      moved.current = true;
      return;
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) > 4) {
      d.moved = true;
      moved.current = true;
    }
    if (d.moved) setView(bounded({ ...d.view, x: d.view.x - dx / d.scale, y: d.view.y - dy / d.scale }));
  }
  function end(e) {
    const wasPinch = pointers.current.size > 1 || !!pinch.current;
    pointers.current.delete(e.pointerId);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!moved.current && !wasPinch && e.type !== "pointercancel") {
      const matrix = e.currentTarget.getScreenCTM();
      if (matrix) {
        const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
        const i = photo.words.findIndex(({ box: [x, y, w, h] }) => point.x >= x && point.x <= x + w && point.y >= y && point.y <= y + h);
        if (i >= 0) pick(i);
      }
    }
    drag.current = null;
    pinch.current = null;
  }
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    function wheel(e) {
      e.preventDefault();
      const matrix = el.getScreenCTM();
      const p = matrix ? new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse()) : null;
      zoom(Math.exp(clamp(e.deltaY, -150, 150) * 2e-3), p?.x, p?.y);
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoom]);
  if (data && photoTarget(data, entryId).entryId !== entryId) return /* @__PURE__ */ jsx("div", { className: "reader-reader reader-original-desk", children: /* @__PURE__ */ jsxs("p", { className: "scroll-status", role: "status", children: [
    "Entry ",
    entryId,
    " has no aligned photograph. Opening its full text…"
  ] }) });
  const legend = /* @__PURE__ */ jsxs("p", { className: "reader-legend", children: [
    /* @__PURE__ */ jsxs("span", { children: [
      /* @__PURE__ */ jsx("i", {}),
      "visible groove"
    ] }),
    " ",
    /* @__PURE__ */ jsxs("span", { children: [
      /* @__PURE__ */ jsx("i", { className: "legend-dashed" }),
      "radiograph-supported"
    ] })
  ] });
  const version = layer.id === "photo" ? "Original photograph" : `${layer.label} · computed`;
  return /* @__PURE__ */ jsxs("div", { className: "reader-reader reader-original-desk", children: [
    /* @__PURE__ */ jsxs("header", { className: "reader-bar", children: [
      /* @__PURE__ */ jsx("h2", { children: photo.title }),
      /* @__PURE__ */ jsxs("button", { type: "button", className: "reader-leave", "aria-label": "Full text", onClick: onText, children: [
        "Full text",
        /* @__PURE__ */ jsx(ArrowRight, { size: 16, "aria-hidden": "true" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "reader-workspace", children: [
      /* @__PURE__ */ jsxs("div", { className: "reader-plate", children: [
        /* @__PURE__ */ jsxs("section", { className: "reader-stage", "aria-label": "Photograph with word tracings", children: [
          /* @__PURE__ */ jsxs(
            "svg",
            {
              ref: svg,
              className: "reader-canvas",
              "data-view": layer.id,
              viewBox: `${view.x} ${view.y} ${view.width} ${view.height}`,
              preserveAspectRatio: "xMidYMid meet",
              "aria-label": `Copper Scroll strip 13, ${layer.label.toLowerCase()} view. Select an outlined word; drag to pan or scroll to zoom.`,
              tabIndex: 0,
              onPointerDown: start,
              onPointerMove: move,
              onPointerUp: end,
              onPointerCancel: end,
              onDoubleClick: () => zoom(0.65),
              onKeyDown: (e) => {
                if (["ArrowRight", "ArrowLeft", "+", "=", "-", "0", " "].includes(e.key)) e.preventDefault();
                if (e.key === "ArrowRight") next(-1);
                if (e.key === "ArrowLeft") next(1);
                if (e.key === "+" || e.key === "=") zoom(0.8);
                if (e.key === "-") zoom(1.25);
                if (e.key === "0") setView(START);
                if (e.key === " ") setOriginal(true);
              },
              onKeyUp: (e) => {
                if (e.key === " ") setOriginal(false);
              },
              onBlur: () => setOriginal(false),
              children: [
                imageState !== "failed" && /* @__PURE__ */ jsx("image", { href: `${base}${layer.image}`, x: 0, y: 0, width: photo.width, height: photo.height, onLoad: () => setImageState("loaded"), onError: () => setImageState("failed") }, `${layer.id}-${retry}`),
                original && layer.image !== photo.image && /* @__PURE__ */ jsx("image", { href: `${base}${photo.image}`, x: 0, y: 0, width: photo.width, height: photo.height }),
                !original && imageState === "loaded" && photo.words.map((w, i) => /* @__PURE__ */ jsxs("g", { className: `reader-word ${i === selected ? "selected" : ""}`, "data-word-id": w.id, children: [
                  /* @__PURE__ */ jsx("rect", { x: w.box[0], y: w.box[1], width: w.box[2], height: w.box[3], rx: 2, className: "reader-hit", vectorEffect: "non-scaling-stroke" }),
                  i === selected && tracing && /* @__PURE__ */ jsxs("g", { className: "reader-trace", opacity, pointerEvents: "none", children: [
                    w.paths.map((d, j) => /* @__PURE__ */ jsxs("g", { children: [
                      /* @__PURE__ */ jsx("path", { d, className: "trace-shadow" }),
                      /* @__PURE__ */ jsx("path", { d, className: "trace-line", pathLength: 1 })
                    ] }, `${w.id}-${j}`)),
                    w.inferred.map((d, j) => /* @__PURE__ */ jsxs("g", { children: [
                      /* @__PURE__ */ jsx("path", { d, className: "trace-shadow trace-inferred" }),
                      /* @__PURE__ */ jsx("path", { d, className: "trace-line trace-inferred" })
                    ] }, `${w.id}-i${j}`))
                  ] })
                ] }, w.id))
              ]
            }
          ),
          imageState === "loading" && /* @__PURE__ */ jsxs("p", { className: "reader-loading", role: "status", children: [
            "Loading the ",
            layer.id === "photo" ? "photograph" : `${layer.label.toLowerCase()} image`,
            "…"
          ] }),
          imageState === "failed" && /* @__PURE__ */ jsxs("p", { className: "reader-loading", role: "alert", children: [
            "The image could not load. ",
            /* @__PURE__ */ jsx("button", { type: "button", className: "at-key", onClick: () => {
              setImageState("loading");
              setRetry((v) => v + 1);
            }, children: "Retry" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "reader-controls", role: "group", "aria-label": "Photograph controls", children: [
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => zoom(1.3), "aria-label": "Zoom out", children: /* @__PURE__ */ jsx(Minus, { size: 18, "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => zoom(1 / 1.3), "aria-label": "Zoom in", children: /* @__PURE__ */ jsx(Plus, { size: 18, "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setView(START), "aria-label": "Reset photograph view", title: "Reset photograph view", children: /* @__PURE__ */ jsx(RotateCcw, { size: 17, "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => focus(), "aria-label": "Focus selected word", title: "Focus selected word", children: /* @__PURE__ */ jsx(Focus, { size: 18, "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsxs("span", { children: [
              Math.round(START.width / view.width * 100),
              "%"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("p", { className: "reader-plate-caption", children: [
          /* @__PURE__ */ jsx("strong", { children: version }),
          " · Jordan Museum. ",
          /* @__PURE__ */ jsx("a", { href: photo.source, target: "_blank", rel: "noreferrer", children: photo.author }),
          ", 2020 · ",
          /* @__PURE__ */ jsx("a", { href: photo.licenseUrl, target: "_blank", rel: "noreferrer", children: photo.license })
        ] }),
        /* @__PURE__ */ jsxs("details", { className: "at-group reader-image-tools", children: [
          /* @__PURE__ */ jsxs("summary", { children: [
            "Image tools",
            tracing && /* @__PURE__ */ jsx("span", { className: "at-value", children: "Provisional tracing on" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "reader-tools", children: [
            /* @__PURE__ */ jsxs("div", { className: "reader-view-choice", children: [
              /* @__PURE__ */ jsxs("label", { children: [
                "Image version",
                /* @__PURE__ */ jsx("select", { className: "at-field", "aria-label": "Image version", value: layer.id, onChange: (e) => chooseView(e.target.value), children: [...photo.views].sort((a, b) => Number(b.id === "photo") - Number(a.id === "photo")).map((v) => /* @__PURE__ */ jsx("option", { value: v.id, children: v.id === "photo" ? "Original photograph" : `${v.label} · computed` }, v.id)) })
              ] }),
              /* @__PURE__ */ jsx("p", { className: "at-note", children: viewDescriptions[layer.id] }),
              /* @__PURE__ */ jsx("button", { type: "button", className: "at-key reader-hold-photo", "aria-pressed": original, onPointerDown: (e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setOriginal(true);
              }, onPointerUp: () => setOriginal(false), onPointerCancel: () => setOriginal(false), onLostPointerCapture: () => setOriginal(false), onKeyDown: (e) => {
                if (e.key === " " || e.key === "Enter") setOriginal(true);
              }, onKeyUp: () => setOriginal(false), onBlur: () => setOriginal(false), children: "Hold for original photo" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "reader-trace-choice", children: [
              /* @__PURE__ */ jsxs("label", { className: "at-check", children: [
                /* @__PURE__ */ jsx("input", { type: "checkbox", checked: tracing, onChange: (e) => setTracing(e.target.checked) }),
                "Provisional tracing"
              ] }),
              /* @__PURE__ */ jsxs("label", { className: "reader-opacity", children: [
                "Trace opacity",
                /* @__PURE__ */ jsx("input", { type: "range", min: ".15", max: "1", step: ".05", value: opacity, onChange: (e) => setOpacity(+e.target.value) })
              ] }),
              legend
            ] }),
            /* @__PURE__ */ jsx("p", { className: "at-note", children: "Drag to pan · scroll or pinch to zoom. Use the arrow keys to move between words." })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("aside", { className: "reader-reading", "aria-label": "Selected word interpretation", children: [
        /* @__PURE__ */ jsxs("div", { className: "reader-word-nav", children: [
          /* @__PURE__ */ jsx("button", { type: "button", className: "at-key", onClick: () => next(-1), "aria-label": "Previous mapped word", children: /* @__PURE__ */ jsx(ChevronLeft, { size: 18, "aria-hidden": "true" }) }),
          /* @__PURE__ */ jsx("select", { className: "at-field", "aria-label": "Choose a mapped word", value: selected, onChange: (e) => pick(+e.target.value, true), children: photo.words.map((w, i) => /* @__PURE__ */ jsxs("option", { value: i, children: [
            lineWords[w.line]?.[w.word] ? plain(lineWords[w.line][w.word]) : "…",
            " · ",
            w.line
          ] }, w.id)) }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "at-key", onClick: () => next(1), "aria-label": "Next mapped word", children: /* @__PURE__ */ jsx(ChevronRight, { size: 18, "aria-hidden": "true" }) })
        ] }),
        failed ? /* @__PURE__ */ jsx("p", { role: "alert", children: /* @__PURE__ */ jsx(Reload, { children: "The text could not load." }) }) : !data || !word || !line ? /* @__PURE__ */ jsx("p", { role: "status", children: "Loading the reading…" }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(ReadingCard, { data, line, sel: { line: item.line, word: item.word }, notesFor, lineWords, children: /* @__PURE__ */ jsxs("div", { className: "reader-line-context", children: [
            /* @__PURE__ */ jsxs("p", { className: "reader-context", children: [
              "Entry ",
              owner ?? "…",
              " · ",
              item.line
            ] }),
            /* @__PURE__ */ jsx("p", { className: "reader-line-he", dir: "rtl", lang: "he", children: line.w.map((w, i) => /* @__PURE__ */ jsxs(Fragment2, { children: [
              i > 0 && " ",
              /* @__PURE__ */ jsx("span", { className: i === item.word ? "active" : void 0, children: w.n ?? /* @__PURE__ */ jsx(Segments, { w }) })
            ] }, i)) }),
            /* @__PURE__ */ jsx("p", { className: "reader-translation", children: line.tr.map((s) => typeof s === "string" ? s : s[0]).join("") })
          ] }) }),
          owner && ["31", "49"].includes(owner) && /* @__PURE__ */ jsx(ReaderBranches, { entryId: owner }, owner),
          /* @__PURE__ */ jsxs("details", { className: "at-group", children: [
            /* @__PURE__ */ jsx("summary", { children: "Lettering & tracing" }),
            /* @__PURE__ */ jsxs("p", { children: [
              /* @__PURE__ */ jsx("strong", { children: "Provisional tracing." }),
              " ",
              item.note
            ] }),
            legend
          ] })
        ] }),
        /* @__PURE__ */ jsxs("details", { className: "at-group", children: [
          /* @__PURE__ */ jsx("summary", { children: "Sources & coverage" }),
          /* @__PURE__ */ jsxs("p", { children: [
            /* @__PURE__ */ jsx("strong", { children: layer.id === "photo" ? "Original photograph." : "Computed photograph transform." }),
            " ",
            viewDescriptions[layer.id],
            " Eight mapped words in VII 7–11; the rest of the surface is unaligned. Solid strokes follow grooves visible in the photograph; dashed strokes are supported by the separately published radiograph."
          ] }),
          /* @__PURE__ */ jsx("p", { children: "The Grooves and Relief images and the tracings are derived from the photograph and use the same licence." }),
          /* @__PURE__ */ jsxs("p", { children: [
            photo.alignmentReference,
            " A facsimile photographs a copy; it is not the original metal. Grooves and Relief are computed transforms of the museum photograph, not X-rays or infrared images. ",
            photo.imageProcessing
          ] }),
          /* @__PURE__ */ jsx("p", { children: "Hebrew: Abegg / ETCBC, CC BY-NC 4.0 (two words each at IX 12, IX 15, X 8, X 17 and XII 8, and one at XII 3, are changed, after Puech; one at XI 15 is changed after the metal and Milik’s drawing). Translation and edition summaries: this project. Tracings are provisional, not a diplomatic transcription." })
        ] })
      ] })
    ] })
  ] });
}

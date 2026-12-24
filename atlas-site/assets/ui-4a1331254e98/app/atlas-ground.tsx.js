/* atlas-ground.tsx */
"use client";
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { ExternalLink, Eye, EyeOff, Maximize, Minus, Plus } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import sceneData from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-scenes.json.js";
import galleryData from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-site-gallery.json.js";
const annotated = sceneData;
const gallery = galleryData.map((g) => ({ placeId: g.placeId, src: `dossiers/site-photos/gallery/${g.web}`, thumb: `dossiers/site-photos/gallery/${g.thumb}`, sourceUrl: g.sourceUrl, title: g.title, author: g.author, credit: g.credit, license: g.license, licenseUrl: g.licenseUrl, width: g.webWidth, height: g.webHeight, alt: g.alt, caption: g.caption, highlights: [], date: g.date, kind: g.kind, relevance: g.relevance }));
const scenes = [...annotated, ...gallery];
const photographedPlaces = [...new Set(scenes.map((s) => s.placeId))];
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const licence = (s) => s.licenseUrl ? /* @__PURE__ */ jsx("a", { className: "at-link", href: s.licenseUrl, target: "_blank", rel: "noreferrer", children: s.license }) : /* @__PURE__ */ jsx("span", { children: s.license });
export default function GroundView({ place, entry, places, onPlace }) {
  const placeScenes = scenes.filter((s) => s.placeId === place?.id);
  const [photoIndex, setPhotoIndex] = useState(0);
  const scene = placeScenes[photoIndex] ?? placeScenes[0];
  const base = define_import_meta_env_default?.BASE_URL ?? "/";
  const viewport = useRef(null), strip = useRef(null);
  const [size, setSize] = useState({ width: 360, height: 270 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [showHighlights, setShowHighlights] = useState(true);
  const [active, setActive] = useState(scene?.highlights[0]?.id ?? "");
  const [imageState, setImageState] = useState("loading");
  const drag = useRef(null);
  const ratio = scene ? scene.width / scene.height : 1;
  const baseWidth = Math.max(size.width, size.height * ratio);
  const imageWidth = baseWidth * zoom, imageHeight = imageWidth / ratio;
  const maxX = Math.max(0, (imageWidth - size.width) / 2), maxY = Math.max(0, (imageHeight - size.height) / 2);
  const panX = clamp(offset.x, -maxX, maxX), panY = clamp(offset.y, -maxY, maxY);
  const minimumZoom = Math.min(1, size.width / baseWidth, size.height / (baseWidth / ratio));
  const whole = maxX <= 2 && maxY <= 2;
  const streetUrl = place?.lat != null && place.lon != null && place.locationStatus !== "regional" ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${place.lat}%2C${place.lon}` : null;
  const image = (s, thumb = false) => {
    const src = thumb ? s.thumb ?? s.src : s.src;
    return /^https?:/.test(src) ? src : `${base}${src}`;
  };
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(([r]) => setSize({ width: r.contentRect.width, height: r.contentRect.height }));
    observer.observe(element);
    return () => observer.disconnect();
  }, [scene]);
  function choosePhoto(index) {
    setPhotoIndex(index);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setActive(placeScenes[index]?.highlights[0]?.id ?? "");
    if (placeScenes[index] !== scene) setImageState("loading");
  }
  function changeZoom(value, at = { x: 0, y: 0 }) {
    const next = clamp(value, minimumZoom, 4), k = next / zoom;
    setZoom(next);
    setOffset({ x: (panX - at.x) * k + at.x, y: (panY - at.y) * k + at.y });
  }
  function reset() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }
  function selectFeature(h) {
    setActive(h.id);
    setShowHighlights(true);
    setOffset({ x: clamp((50 - h.x) / 100 * imageWidth, -maxX, maxX), y: clamp((50 - h.y) / 100 * imageHeight, -maxY, maxY) });
  }
  const fromMiddle = (x, y) => {
    const r = viewport.current.getBoundingClientRect();
    return { x: x - r.left - r.width / 2, y: y - r.top - r.height / 2 };
  };
  const wheel = useRef(() => {
  });
  wheel.current = (event) => {
    if (whole && !event.ctrlKey && (event.deltaY > 0 || (viewport.current?.closest(".map-inline-body")?.scrollTop ?? 0) > 0)) return;
    event.preventDefault();
    changeZoom(zoom * (event.deltaY < 0 ? 1.08 : 0.92), fromMiddle(event.clientX, event.clientY));
  };
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const turn = (event) => wheel.current(event);
    element.addEventListener("wheel", turn, { passive: false });
    return () => element.removeEventListener("wheel", turn);
  }, [!!scene]);
  function press(event) {
    if (event.target.closest("button,a")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.classList.add("dragging");
    const point = { x: event.clientX, y: event.clientY }, pointers = drag.current?.pointers ?? /* @__PURE__ */ new Map();
    pointers.set(event.pointerId, point);
    const [a, b] = [...pointers.values()];
    drag.current = { pointers, start: point, origin: { x: panX, y: panY }, distance: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0, zoom };
  }
  function move(event) {
    const d = drag.current;
    if (!d?.pointers.has(event.pointerId)) return;
    d.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const [a, b] = [...d.pointers.values()];
    if (b && d.distance) {
      changeZoom(d.zoom * Math.hypot(a.x - b.x, a.y - b.y) / d.distance, fromMiddle((a.x + b.x) / 2, (a.y + b.y) / 2));
      return;
    }
    setOffset({ x: clamp(d.origin.x + event.clientX - d.start.x, -maxX, maxX), y: clamp(d.origin.y + event.clientY - d.start.y, -maxY, maxY) });
  }
  function release(event) {
    const d = drag.current;
    if (!d) return;
    d.pointers.delete(event.pointerId);
    const [left] = [...d.pointers.values()];
    if (left) drag.current = { ...d, start: left, origin: { x: panX, y: panY }, distance: 0 };
    else {
      drag.current = null;
      event.currentTarget.classList.remove("dragging");
    }
  }
  function turnPhoto(event) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = clamp(photoIndex + step, 0, placeScenes.length - 1);
    event.preventDefault();
    if (next !== photoIndex) choosePhoto(next);
    strip.current?.children[next]?.focus();
  }
  return /* @__PURE__ */ jsxs("section", { className: "ground-view", "aria-label": `Photographs of ${place?.shortName ?? "this proposal"}`, children: [
    scene ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          ref: viewport,
          className: "photo-viewport",
          tabIndex: 0,
          role: "region",
          "aria-label": `${scene.title}. Drag to pan; arrow keys to move; plus or minus to zoom.`,
          style: { aspectRatio: `${scene.width}/${scene.height}`, touchAction: whole ? "pan-y" : "none" },
          onPointerDown: press,
          onPointerMove: move,
          onPointerUp: release,
          onPointerCancel: release,
          onKeyDown: (event) => {
            const moves = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] };
            if (moves[event.key]) {
              event.preventDefault();
              setOffset({ x: clamp(panX + moves[event.key][0], -maxX, maxX), y: clamp(panY + moves[event.key][1], -maxY, maxY) });
            } else if (event.key === "+" || event.key === "=") {
              event.preventDefault();
              changeZoom(zoom * 1.25);
            } else if (event.key === "-") {
              event.preventDefault();
              changeZoom(zoom / 1.25);
            }
          },
          children: [
            /* @__PURE__ */ jsxs("div", { className: "photo-sheet", style: { width: imageWidth, height: imageHeight, left: (size.width - imageWidth) / 2 + panX, top: (size.height - imageHeight) / 2 + panY }, children: [
              /* @__PURE__ */ jsx("img", { src: image(scene), alt: scene.alt, draggable: false, onLoad: () => setImageState("ready"), onError: () => setImageState("error") }),
              showHighlights && imageState === "ready" && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("svg", { className: "photo-regions", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true", children: scene.highlights.map((h) => /* @__PURE__ */ jsx("polygon", { points: h.points, className: active === h.id ? "active" : "", vectorEffect: "non-scaling-stroke" }, h.id)) }),
                scene.highlights.map((h, index) => /* @__PURE__ */ jsx("button", { className: `photo-hotspot ${active === h.id ? "active" : ""}`, style: { left: `${h.x}%`, top: `${h.y}%` }, onClick: () => selectFeature(h), "aria-label": h.label, title: h.label, "aria-pressed": active === h.id, children: /* @__PURE__ */ jsx("span", { children: index + 1 }) }, h.id))
              ] })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "photo-view-label", children: "Photographic view · limited field of view" }),
            /* @__PURE__ */ jsxs("div", { className: "photo-controls at-set", role: "group", "aria-label": "Photograph view", children: [
              scene.highlights.length > 0 && /* @__PURE__ */ jsx("button", { "aria-label": showHighlights ? "Hide photographic highlights" : "Show photographic highlights", title: showHighlights ? "Hide the marks" : "Show the marks", onClick: () => setShowHighlights((v) => !v), children: showHighlights ? /* @__PURE__ */ jsx(Eye, { size: 17 }) : /* @__PURE__ */ jsx(EyeOff, { size: 17 }) }),
              /* @__PURE__ */ jsx("button", { "aria-label": "Zoom out photograph", onClick: () => changeZoom(zoom / 1.25), disabled: zoom <= minimumZoom + 1e-3, children: /* @__PURE__ */ jsx(Minus, { size: 17 }) }),
              /* @__PURE__ */ jsx("button", { "aria-label": "Zoom in photograph", onClick: () => changeZoom(zoom * 1.25), disabled: zoom >= 4, children: /* @__PURE__ */ jsx(Plus, { size: 17 }) }),
              /* @__PURE__ */ jsx("button", { "aria-label": "Reset photograph view", title: "Show the whole photograph", onClick: reset, children: /* @__PURE__ */ jsx(Maximize, { size: 15 }) })
            ] }),
            imageState === "loading" && /* @__PURE__ */ jsx("div", { className: "photo-status", role: "status", children: "Opening the field photograph…" }),
            imageState === "error" && /* @__PURE__ */ jsxs("div", { className: "photo-status", role: "status", children: [
              "The photograph could not load. ",
              /* @__PURE__ */ jsxs("a", { className: "at-link", href: scene.sourceUrl, target: "_blank", rel: "noreferrer", children: [
                "View it at the source ",
                /* @__PURE__ */ jsx(ExternalLink, { size: 13 })
              ] })
            ] })
          ]
        }
      ),
      placeScenes.length > 1 && /* @__PURE__ */ jsx("div", { ref: strip, className: "photo-gallery-strip", role: "listbox", "aria-orientation": "horizontal", "aria-label": `${placeScenes.length} photographs of this place`, onKeyDown: turnPhoto, children: placeScenes.map((s, index) => /* @__PURE__ */ jsx("button", { role: "option", "aria-selected": s === scene, "aria-label": `${index + 1}. ${s.title}${s.date ? `, ${s.date}` : ""}`, onClick: () => choosePhoto(index), children: /* @__PURE__ */ jsx("img", { src: image(s, true), alt: "", loading: "lazy", decoding: "async", draggable: false }) }, s.src)) }),
      /* @__PURE__ */ jsxs("div", { className: "ground-notes", children: [
        /* @__PURE__ */ jsxs("p", { className: "scene-caption", children: [
          (scene.kind || scene.date) && /* @__PURE__ */ jsx("b", { children: [scene.kind, scene.date].filter(Boolean).join(", ") }),
          " ",
          scene.caption
        ] }),
        scene.relevance && /* @__PURE__ */ jsx("p", { children: scene.relevance }),
        /* @__PURE__ */ jsx("p", { className: "photo-credit", children: scene.credit ? /* @__PURE__ */ jsxs(Fragment, { children: [
          "Photo: ",
          /* @__PURE__ */ jsx("a", { className: "at-link", href: scene.sourceUrl, target: "_blank", rel: "noreferrer", title: scene.title, children: scene.credit.replace(/,?\s*(CC[\w .-]*|Public domain|No known restrictions[^,]*)$/i, "") }),
          " · ",
          licence(scene),
          ". Shown resized; framing changes as you pan."
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          "Photo: ",
          /* @__PURE__ */ jsx("a", { className: "at-link", href: scene.sourceUrl, target: "_blank", rel: "noreferrer", children: scene.author }),
          " · ",
          licence(scene),
          ". Atlas overlays added; framing changes as you pan."
        ] }) }),
        /* @__PURE__ */ jsxs("p", { className: "scroll-comparison", children: [
          /* @__PURE__ */ jsxs("b", { children: [
            "Entry ",
            entry.id
          ] }),
          " ",
          entry.description
        ] })
      ] }),
      scene.highlights.length > 0 && /* @__PURE__ */ jsx("div", { className: "feature-tabs", role: "group", "aria-label": "Photograph highlights", children: scene.highlights.map((h, index) => {
        const open = active === h.id;
        return /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("button", { "aria-pressed": open, onClick: () => selectFeature(h), children: [
            /* @__PURE__ */ jsx("span", { children: index + 1 }),
            h.label
          ] }),
          open && /* @__PURE__ */ jsxs("p", { className: "feature-reading", "aria-live": "polite", children: [
            /* @__PURE__ */ jsx("b", { children: h.entryIds.includes(entry.id) ? `Compare with entry ${entry.id}` : "Visible landscape context" }),
            " ",
            h.note
          ] })
        ] }, h.id);
      }) })
    ] }) : /* @__PURE__ */ jsxs("div", { className: "ground-empty", children: [
      /* @__PURE__ */ jsx("p", { children: "This candidate has no photograph in the atlas yet." }),
      place?.lat == null && /* @__PURE__ */ jsx("p", { children: place?.locationStatus === "withheld" ? "The Atlas does not show where this place is." : "This proposal has no defensible coordinate for a Street View search." })
    ] }),
    streetUrl && /* @__PURE__ */ jsxs("p", { className: "street-view-link", children: [
      /* @__PURE__ */ jsxs("a", { className: "at-link", href: streetUrl, target: "_blank", rel: "noreferrer", children: [
        "Open nearby Google Street View ",
        /* @__PURE__ */ jsx(ExternalLink, { size: 13 })
      ] }),
      " ",
      /* @__PURE__ */ jsx("span", { children: "Coverage may be absent or some distance from the site." })
    ] }),
    !scene && /* @__PURE__ */ jsxs("div", { className: "scene-shortcuts", role: "group", "aria-label": "Places with photographs", children: [
      /* @__PURE__ */ jsx("h3", { children: "Places with photographs" }),
      photographedPlaces.filter((id) => places.some((p) => p.id === id)).map((id) => /* @__PURE__ */ jsx("button", { onClick: () => onPlace(id), children: places.find((p) => p.id === id)?.shortName }, id))
    ] })
  ] });
}

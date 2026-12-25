/* atlas-site-reference.tsx */
"use client";
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { Fragment as Fragment2, useEffect, useMemo, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { ExternalLink, Maximize, Minus, Plus, X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import SiloamComparison from "/CopperScroll/atlas-site/assets/ui-7e9f6981ab1c/app/atlas-siloam-comparison.tsx.js";
import { useSiloamNavigation } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-siloam-navigation.tsx.js";
import LibraryReferences from "/CopperScroll/atlas-site/assets/ui-7e9f6981ab1c/app/atlas-library-references.tsx.js";
import { plansForPlace } from "/CopperScroll/atlas-site/assets/ui-7e9f6981ab1c/app/atlas-explorer-model.ts.js";
import EntryText from "/CopperScroll/atlas-site/assets/ui-7e9f6981ab1c/app/atlas-text.tsx.js";
const base = define_import_meta_env_default?.BASE_URL ?? "/";
const fit = { x: 0, y: 0, zoom: 1 };
const clamp = (n) => Math.max(1, Math.min(32, n));
const opening = (limit) => {
  const first = limit.replace(/\b(Fig|Pl|No|pp?)\. /g, "$1. ").split(/[:;.] /)[0].replace(/\.$/, "");
  return first.length > 36 ? null : first;
};
function letter(a, plan, u, room) {
  const { text } = a, n = plan.north, half = [...text].reduce((best, c, i) => c === " " && Math.abs(i - text.length / 2) < Math.abs(best - text.length / 2) ? i : best, -99);
  const steps = [0, 8, -8, 16, -16, 24, -24];
  let chosen = { cost: Infinity, x: a.x, y: a.y, lines: [text] };
  for (const lines of half > 0 ? [[text], [text.slice(0, half), text.slice(half + 1)]] : [[text]]) for (const dx of steps) for (const dy of steps) {
    const x = a.x + dx * u, y = a.y + dy * u, right = x + Math.max(...lines.map((t) => t.length)) * 6.8 * u, top = y - 11 * u, bottom = y + (4 + 16 * (lines.length - 1)) * u;
    const meets = (l, r, t, b) => r > x && l < right && b > top && t < bottom;
    const marks = plan.features.filter((f, i) => {
      const q = (room[i] / u >= 25 ? 13 : 6) * u;
      return meets(f.x - q, f.x + q, f.y - q, f.y + q);
    }).length;
    const arrow = n && meets(Math.min(n.x, n.x + n.dx) - 5 * u, Math.max(n.x, n.x + n.dx) + 20 * u, Math.min(n.y, n.y + n.dy) - 6 * u, Math.max(n.y, n.y + n.dy) + 4 * u);
    const off = x < -6 * u || right > plan.width + 6 * u || top < -8 * u || bottom > plan.height + 8 * u;
    const cost = marks * 60 + (arrow ? 60 : 0) + (off ? 90 : 0) + (lines.length - 1) * 12 + Math.abs(dx) + Math.abs(dy);
    if (cost < chosen.cost) chosen = { cost, x, y, lines };
  }
  return chosen;
}
function Passage({ entryId, onRead }) {
  const [open, setOpen] = useState(false), box = useRef(null);
  useEffect(() => {
    const element = box.current;
    if (!open || !element) return;
    const observer = new ResizeObserver(() => element.scrollIntoView({ block: "nearest", behavior: "instant" }));
    observer.observe(element);
    const timer = setTimeout(() => observer.disconnect(), 1500);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [open]);
  return /* @__PURE__ */ jsxs("details", { ref: box, className: "reference-passage at-group", onToggle: (event) => setOpen(event.currentTarget.open), children: [
    /* @__PURE__ */ jsxs("summary", { children: [
      "Scroll passage · Entry ",
      entryId
    ] }),
    open && /* @__PURE__ */ jsx(EntryText, { entryId, onOpenScroll: () => onRead(entryId) })
  ] });
}
function FeatureNote({ feature, onRead }) {
  return /* @__PURE__ */ jsxs("article", { className: "reference-feature-note", "aria-label": `Details: ${feature.label}`, children: [
    /* @__PURE__ */ jsxs("p", { children: [
      /* @__PURE__ */ jsx("span", { className: "reference-kind", children: feature.kind }),
      " ",
      feature.description
    ] }),
    /* @__PURE__ */ jsxs("details", { className: "at-group", children: [
      /* @__PURE__ */ jsx("summary", { children: "Interpretation & sources" }),
      /* @__PURE__ */ jsx("p", { children: feature.limit }),
      /* @__PURE__ */ jsx("ul", { children: feature.sources.map((source) => /* @__PURE__ */ jsx("li", { children: source }, source)) }),
      /* @__PURE__ */ jsxs("a", { className: "at-link", href: feature.sourceUrl, target: "_blank", rel: "noreferrer", children: [
        "Original evidence record ",
        /* @__PURE__ */ jsx(ExternalLink, { size: 13 })
      ] })
    ] }),
    feature.entryIds.map((entryId) => /* @__PURE__ */ jsx(Passage, { entryId, onRead }, entryId))
  ] });
}
export default function SiteReference(p) {
  const siloam = useSiloamNavigation();
  const { plan, place, featureId } = p, feature = plan.features.find((f) => f.id === featureId);
  function selectFeature(id) {
    if (siloam?.reading && (id === "L102" || id === "L103")) siloam.inspect(id === "L102" ? "receiver" : "conduit");
    else p.onFeature(id);
  }
  const stage = useRef(null), svg = useRef(null), row = useRef(null), note = useRef(null);
  const [camera, setCamera] = useState(p.viewport), [imageError, setImageError] = useState(false), [size, setSize] = useState({ width: 360, height: 320 }), [near, setNear] = useState(null);
  const current = useRef(camera);
  current.current = camera;
  const drag = useRef(null);
  const lastFeature = useRef(null);
  const { width, height } = plan, alternatives = plansForPlace(place?.id ?? null), fitScale = Math.max(0.01, Math.min(size.width / width, size.height / height));
  const u = 1 / (camera.zoom * fitScale);
  const room = useMemo(() => plan.features.map((f) => Math.min(...plan.features.filter((g) => g !== f).map((g) => Math.hypot(f.x - g.x, f.y - g.y)), 1e6)), [plan]);
  const groups = useMemo(() => {
    const list = [];
    plan.features.forEach((f, i) => {
      if (list[list.length - 1]?.kind !== f.kind) list.push({ kind: f.kind, items: [] });
      list[list.length - 1].items.push({ f, i });
    });
    return list;
  }, [plan]);
  const notes = plan.annotations?.filter((a) => a.text.length > 27 && !(place?.locationStatus === "withheld" && a.text.startsWith("Registered"))) ?? [];
  const labels = plan.annotations?.filter((a) => a.text.length <= 27).map((a) => letter(a, plan, u, room)) ?? [];
  const pair = plan.features.length > 12 && plan.features.every((f) => f.label.length <= 18);
  function update(value) {
    const next = { ...value, zoom: clamp(value.zoom) };
    current.current = next;
    setCamera(next);
    p.onViewport(next);
  }
  function zoom(factor, at) {
    const c = current.current, next = clamp(c.zoom * factor), k = 1 / next - 1 / c.zoom;
    update(next > 1 ? { zoom: next, x: c.x + (at ? (at.x - width / 2) * k : 0), y: c.y + (at ? (at.y - height / 2) * k : 0) } : fit);
  }
  function local(clientX, clientY) {
    const rect = svg.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const scale = Math.min(rect.width / width, rect.height / height);
    return { x: (clientX - rect.left - (rect.width - width * scale) / 2) / scale, y: (clientY - rect.top - (rect.height - height * scale) / 2) / scale };
  }
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([r]) => setSize({ width: r.contentRect.width, height: r.contentRect.height }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    current.current = p.viewport;
    setCamera(p.viewport);
  }, [p.viewport, p.restoreNonce]);
  useEffect(() => {
    setImageError(false);
    lastFeature.current = null;
  }, [plan.id]);
  useEffect(() => {
    if (!feature || feature.id === lastFeature.current) return;
    lastFeature.current = feature.id;
    update({ zoom: Math.max(current.current.zoom, 2.4), x: width / 2 - feature.x, y: height / 2 - feature.y });
    if (siloam?.reading) return;
    note.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    row.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [featureId, plan.id, p.restoreNonce]);
  const wheel = useRef(zoom);
  wheel.current = zoom;
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const turn = (event) => {
      if (current.current.zoom <= 1 && !event.ctrlKey && (event.deltaY > 0 || (element.closest(".map-inline-body")?.scrollTop ?? 0) > 0)) return;
      event.preventDefault();
      wheel.current(event.deltaY < 0 ? 1.1 : 0.9, local(event.clientX, event.clientY));
    };
    element.addEventListener("wheel", turn, { passive: false });
    return () => element.removeEventListener("wheel", turn);
  }, [plan]);
  function press(event) {
    const target = event.target;
    if (target.closest(".site-zoom-controls,a")) return;
    const point = local(event.clientX, event.clientY);
    if (!drag.current) drag.current = { pointers: /* @__PURE__ */ new Map(), origin: current.current, start: point, distance: 0, held: !!target.closest("[role=button]") };
    const d = drag.current;
    d.pointers.set(event.pointerId, point);
    if (d.pointers.size === 2) {
      const [a, b] = [...d.pointers.values()];
      d.distance = Math.hypot(a.x - b.x, a.y - b.y);
      d.origin = current.current;
      d.held = false;
    }
    if (!d.held) for (const id of d.pointers.keys()) event.currentTarget.setPointerCapture(id);
  }
  function move(event) {
    const d = drag.current;
    if (!d?.pointers.has(event.pointerId)) return;
    if (!event.buttons) return release(event);
    const point = local(event.clientX, event.clientY);
    d.pointers.set(event.pointerId, point);
    if (d.pointers.size === 1 && d.origin.zoom <= 1 && event.pointerType !== "mouse") return;
    if (d.held) {
      if (Math.hypot(point.x - d.start.x, point.y - d.start.y) * fitScale < 5) return;
      d.held = false;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (d.pointers.size === 2) {
      const [a, b] = [...d.pointers.values()];
      zoom(d.origin.zoom * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, d.distance) / current.current.zoom);
    } else update({ ...d.origin, x: d.origin.x + (point.x - d.start.x) / d.origin.zoom, y: d.origin.y + (point.y - d.start.y) / d.origin.zoom });
  }
  function release(event) {
    const d = drag.current;
    if (!d) return;
    d.pointers.delete(event.pointerId);
    if (!d.pointers.size) drag.current = null;
    else {
      const point = [...d.pointers.values()][0];
      drag.current = { ...d, origin: current.current, start: point, distance: 0 };
    }
  }
  function name(f) {
    const x = size.width / 2 + (f.x - width / 2 + camera.x) / u, long = f.label.length * 7.6 + 28;
    const covered = (side) => plan.features.filter((g) => g !== f && Math.abs(g.y - f.y) < 18 * u && (g.x - f.x) * side > 0 && (g.x - f.x) * side < long * u).length;
    const cost = (side) => covered(side) + ((side < 0 ? x : size.width - x) < long ? 10 : 0) - (side < 0 ? x : size.width - x) / 1e4;
    const left = cost(-1) < cost(1), letters = Math.max(8, Math.floor(((left ? x : size.width - x) - 28) / 7.6));
    return /* @__PURE__ */ jsx("text", { className: "site-object-label", x: f.x + (left ? -17 : 17) * u, y: f.y + 5 * u, fontSize: 15 * u, textAnchor: left ? "end" : "start", children: f.label.length > letters ? f.label.slice(0, letters - 1).trimEnd() + "…" : f.label }, f.id);
  }
  const named = plan.features.filter((f) => f.id === featureId || f.id === near || camera.zoom > 3.5);
  return /* @__PURE__ */ jsxs("section", { className: "site-reference", "aria-label": `${place?.shortName ?? plan.label} plan and features`, children: [
    plan.id === "siloam-receiver" && /* @__PURE__ */ jsx(SiloamComparison, {}),
    (place?.lat == null || place.locationStatus === "regional") && /* @__PURE__ */ jsx("p", { className: "reference-location-note", children: place?.locationStatus === "withheld" ? "The Atlas does not show where this place is." : place?.locationStatus === "regional" ? "The map shows this place only as an area." : "Location not established; no map position is assigned." }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: stage,
        className: "site-stage",
        tabIndex: 0,
        role: "region",
        "aria-label": "Interactive site plan: drag to pan, plus or minus to zoom",
        "data-zoom": camera.zoom.toFixed(3),
        "data-pan": `${camera.x.toFixed(2)},${camera.y.toFixed(2)}`,
        style: { aspectRatio: `${width}/${height}`, touchAction: camera.zoom > 1 ? "none" : "pan-y" },
        onKeyDown: (event) => {
          if (event.target !== event.currentTarget) return;
          const moves = { ArrowLeft: [30, 0], ArrowRight: [-30, 0], ArrowUp: [0, 30], ArrowDown: [0, -30] };
          if (moves[event.key]) {
            event.preventDefault();
            update({ ...camera, x: camera.x + moves[event.key][0] / camera.zoom, y: camera.y + moves[event.key][1] / camera.zoom });
          } else if (["+", "="].includes(event.key)) {
            event.preventDefault();
            zoom(1.25);
          } else if (event.key === "-") {
            event.preventDefault();
            zoom(0.8);
          }
        },
        onPointerDown: press,
        onPointerMove: move,
        onPointerUp: release,
        onPointerCancel: release,
        children: [
          /* @__PURE__ */ jsx("svg", { ref: svg, viewBox: `0 0 ${width} ${height}`, "aria-label": plan.label, children: /* @__PURE__ */ jsxs("g", { transform: `translate(${width / 2} ${height / 2}) scale(${camera.zoom}) translate(${-width / 2 + camera.x} ${-height / 2 + camera.y})`, children: [
            plan.image ? /* @__PURE__ */ jsx("image", { href: `${base}${plan.image}`, width, height, onError: () => setImageError(true) }) : /* @__PURE__ */ jsx("g", { transform: plan.transform, children: plan.shapes?.map((shape, i) => /* @__PURE__ */ jsx("path", { d: shape.d, className: `site-shape site-shape-${shape.kind}`, vectorEffect: "non-scaling-stroke" }, i)) }),
            /* @__PURE__ */ jsxs("g", { className: "site-plan-annotations", "aria-hidden": "true", children: [
              labels.map((a) => /* @__PURE__ */ jsx("text", { fontSize: 14 * u, children: a.lines.map((line, i) => /* @__PURE__ */ jsx("tspan", { x: a.x, y: a.y + 16 * i * u, children: line }, i)) }, a.lines.join(" "))),
              plan.north && /* @__PURE__ */ jsxs("g", { transform: `translate(${plan.north.x} ${plan.north.y})`, children: [
                /* @__PURE__ */ jsx("path", { d: `M0 0 l${plan.north.dx} ${plan.north.dy}`, vectorEffect: "non-scaling-stroke" }),
                /* @__PURE__ */ jsx("path", { className: "site-north-head", d: "M-4 7 L0 -4 L4 7Z", transform: `translate(${plan.north.dx} ${plan.north.dy}) rotate(${Math.atan2(plan.north.dy, plan.north.dx) * 180 / Math.PI + 90}) scale(${u})` }),
                /* @__PURE__ */ jsx("text", { x: plan.north.dx + (plan.north.dx < 0 ? -18 : 8) * u, y: plan.north.dy + 4 * u, fontSize: 14 * u, children: "N" })
              ] }),
              plan.scale && /* @__PURE__ */ jsxs("g", { children: [
                /* @__PURE__ */ jsx("path", { d: `M${plan.scale.x} ${plan.scale.y - 5} v10 m0 -5 h${plan.scale.length} m0 -5 v10`, vectorEffect: "non-scaling-stroke" }),
                /* @__PURE__ */ jsx("text", { x: plan.scale.x, y: plan.scale.y + 5 + 15 * u, fontSize: 14 * u, children: plan.scale.label })
              ] })
            ] }),
            plan.features.map((f, i) => {
              const active = f.id === featureId, open = active || room[i] / u >= 25;
              return /* @__PURE__ */ jsxs("g", { role: "button", tabIndex: 0, "aria-label": `Inspect ${f.label}`, "aria-pressed": active, className: `site-object${active ? " active" : ""}`, onClick: () => selectFeature(f.id), onKeyDown: (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  selectFeature(f.id);
                }
              }, onPointerEnter: (event) => {
                if (event.pointerType === "mouse") setNear(f.id);
              }, onPointerLeave: () => setNear(null), onFocus: () => setNear(f.id), onBlur: () => setNear(null), children: [
                /* @__PURE__ */ jsx("circle", { className: "site-touch-target", cx: f.x, cy: f.y, r: Math.max(12, Math.min(22, room[i] / u / 2)) * u }),
                f.path && /* @__PURE__ */ jsx("path", { d: f.path, className: "site-feature-outline", vectorEffect: "non-scaling-stroke" }),
                /* @__PURE__ */ jsx("circle", { cx: f.x, cy: f.y, r: (open ? 15 : 9) * u, className: "site-object-halo", vectorEffect: "non-scaling-stroke" }),
                /* @__PURE__ */ jsx("circle", { cx: f.x, cy: f.y, r: (open ? 11 : 4.5) * u, className: "site-object-dot", vectorEffect: "non-scaling-stroke" }),
                open && /* @__PURE__ */ jsx("text", { x: f.x, y: f.y + 4.6 * u, fontSize: 14 * u, textAnchor: "middle", children: i + 1 })
              ] }, f.id);
            }),
            /* @__PURE__ */ jsx("g", { "aria-hidden": "true", children: named.map(name) })
          ] }) }),
          imageError && /* @__PURE__ */ jsxs("p", { className: "reference-image-error", children: [
            "The source image could not load. ",
            /* @__PURE__ */ jsx("a", { className: "at-link", href: `${base}${plan.image}`, target: "_blank", rel: "noreferrer", children: "Open the original figure" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "site-zoom-controls at-set", role: "group", "aria-label": "Plan view", children: [
            /* @__PURE__ */ jsx("button", { "aria-label": "Zoom out site view", onClick: () => zoom(1 / 1.3), "aria-disabled": camera.zoom <= 1, children: /* @__PURE__ */ jsx(Minus, { size: 17 }) }),
            /* @__PURE__ */ jsx("button", { "aria-label": "Zoom in site view", onClick: () => zoom(1.3), "aria-disabled": camera.zoom >= 32, children: /* @__PURE__ */ jsx(Plus, { size: 17 }) }),
            /* @__PURE__ */ jsx("button", { "aria-label": "Fit site view", title: "Show the whole plan", onClick: () => update(fit), children: /* @__PURE__ */ jsx(Maximize, { size: 15 }) })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxs("footer", { className: "reference-plan-source", children: [
      p.onOverlay && /* @__PURE__ */ jsx("button", { className: "map-plan-overlay-button at-key", onClick: p.onOverlay, children: "Overlay site plan on map" }),
      alternatives.length > 1 && /* @__PURE__ */ jsx("select", { className: "at-field", "aria-label": "Source plan", value: plan.id, onChange: (event) => p.onPlan(event.target.value), children: alternatives.map((item) => /* @__PURE__ */ jsx("option", { value: item.id, children: item.label }, item.id)) }),
      notes.length > 0 && /* @__PURE__ */ jsxs("p", { children: [
        notes.map((a) => a.text).join(". "),
        "."
      ] }),
      /* @__PURE__ */ jsxs("p", { children: [
        /* @__PURE__ */ jsx("strong", { children: plan.source }),
        ". ",
        plan.credit,
        plan.sourceUrl && /* @__PURE__ */ jsxs(Fragment, { children: [
          " ",
          /* @__PURE__ */ jsx("a", { className: "at-link", href: plan.sourceUrl, target: "_blank", rel: "noreferrer", children: "Original source" })
        ] }),
        plan.licenseUrl && /* @__PURE__ */ jsxs(Fragment, { children: [
          " ",
          /* @__PURE__ */ jsx("a", { className: "at-link", href: plan.licenseUrl, target: "_blank", rel: "noreferrer", children: "Licence" })
        ] })
      ] }),
      /* @__PURE__ */ jsx(LibraryReferences, { planIds: [plan.id], compact: true }),
      /* @__PURE__ */ jsxs("details", { className: "at-group", children: [
        /* @__PURE__ */ jsxs("summary", { children: [
          /* @__PURE__ */ jsx("span", { children: "Alignment & scale" }),
          place?.locationStatus !== "withheld" && opening(plan.limit) && /* @__PURE__ */ jsx("span", { className: "at-value", children: opening(plan.limit) })
        ] }),
        place?.locationStatus === "withheld" && /plac|register/i.test(plan.limit) && !/^No geographic/.test(plan.limit) && /* @__PURE__ */ jsx("p", { children: "The source’s own alignment, as it was drawn. The Atlas does not place this plan on the map." }),
        /* @__PURE__ */ jsx("p", { children: plan.limit })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: `site-feature-list${pair ? " site-feature-pairs" : ""}`, role: "group", "aria-label": "Site structures", children: groups.map((group) => /* @__PURE__ */ jsxs("div", { className: "site-feature-group", children: [
      /* @__PURE__ */ jsx("h3", { children: group.kind }),
      group.items.map(({ f, i }) => {
        const active = f.id === featureId;
        return /* @__PURE__ */ jsxs(Fragment2, { children: [
          /* @__PURE__ */ jsxs("button", { ref: active ? row : void 0, "aria-pressed": active, onClick: () => {
            if (!active) return selectFeature(f.id);
            lastFeature.current = null;
            p.onFeature(null);
          }, children: [
            /* @__PURE__ */ jsx("span", { children: i + 1 }),
            f.label,
            active && /* @__PURE__ */ jsx(X, { size: 15 })
          ] }),
          active && /* @__PURE__ */ jsx("div", { className: "reference-selected", ref: note, children: /* @__PURE__ */ jsx(FeatureNote, { feature: f, onRead: p.onRead }) })
        ] }, f.id);
      })
    ] }, group.items[0].i)) })
  ] });
}

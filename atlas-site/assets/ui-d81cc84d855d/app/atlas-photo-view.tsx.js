/* atlas-photo-view.tsx */
"use client";
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { createPortal } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-dom.js";
import { X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import { DEFAULT_EYE_HEIGHT, photoFrame, viewpointEye, viewpointJson, viewpointStatus } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-photo-viewpoints.ts.js";
const today = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
const norm = (deg) => (deg % 360 + 360) % 360;
function cameraViewpoint(planId, walker, runtime, el) {
  const camera = walker?.camera(), eye = camera?.eye ?? [0, DEFAULT_EYE_HEIGHT, 0], ground = runtime?.groundAt(eye[0], eye[2]) ?? null;
  const canvasAspect = el ? el.clientWidth / Math.max(el.clientHeight, 1) : 1.5;
  const hfov = camera ? 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * canvasAspect) * 180 / Math.PI : 60;
  return { plan: planId, position: [eye[0], eye[2]], ...ground == null ? { y: eye[1] } : { eyeHeight: eye[1] - ground }, bearing: norm(camera?.bearing ?? 0), pitch: camera?.pitch ?? 0, hfov: Math.min(120, hfov), status: "aligned by eye", uncertainty: {}, note: "", alignedBy: "", date: today() };
}
export default function PhotoView({ photo, start, edit = false, planId, walker, site, container, onExit }) {
  const host = container();
  const [viewpoint, setViewpoint] = useState(() => start ?? cameraViewpoint(planId, walker(), site(), container()));
  const [edited, setEdited] = useState(false);
  const [opacity, setOpacity] = useState(0.5);
  const [editing, setEditing] = useState(edit || !start);
  const [json, setJson] = useState("");
  const [copyState, setCopyState] = useState("");
  const [size, setSize] = useState(() => ({ width: host?.clientWidth ?? 1, height: host?.clientHeight ?? 1 }));
  const [aspect, setAspect] = useState(photo.width && photo.height ? photo.width / photo.height : 1.5);
  const base = define_import_meta_env_default?.BASE_URL ?? "/";
  const latest = useRef({ viewpoint, onExit, walker, site });
  useEffect(() => {
    latest.current = { viewpoint, onExit, walker, site };
  });
  useEffect(() => {
    if (!host || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(host);
    return () => observer.disconnect();
  }, [host]);
  const frame = photoFrame(viewpoint.hfov, aspect, size.width, size.height);
  useEffect(() => {
    const runtime = latest.current.site(), eye = viewpointEye(viewpoint, (x, z) => runtime?.groundAt(x, z) ?? null);
    latest.current.walker()?.setView({ eye, bearing: viewpoint.bearing, pitch: viewpoint.pitch, fov: frame.vfov });
  }, [viewpoint, frame.vfov]);
  useEffect(() => () => latest.current.walker()?.setView(null), []);
  useEffect(() => {
    const escape = (e) => {
      if (e.key !== "Escape" || document.pointerLockElement) return;
      e.stopPropagation();
      e.preventDefault();
      latest.current.onExit();
    };
    document.addEventListener("keydown", escape, true);
    return () => document.removeEventListener("keydown", escape, true);
  }, []);
  function update(change) {
    setViewpoint((v) => ({ ...v, ...change }));
    setEdited(true);
    setJson("");
    setCopyState("");
  }
  useEffect(() => {
    if (!editing) return;
    const key = (e) => {
      if (e.target.closest("input,select,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase(), big = e.shiftKey ? 10 : 1, v = latest.current.viewpoint, a = v.bearing * Math.PI / 180;
      const move = (forward, right) => {
        const d = 0.1 * big;
        return { position: [v.position[0] + (Math.sin(a) * forward + Math.cos(a) * right) * d, v.position[1] + (-Math.cos(a) * forward + Math.sin(a) * right) * d] };
      };
      const raise = (d) => v.y != null ? { y: v.y + d } : { eyeHeight: (v.eyeHeight ?? DEFAULT_EYE_HEIGHT) + d };
      const change = k === "w" || k === "arrowup" ? move(1, 0) : k === "s" || k === "arrowdown" ? move(-1, 0) : k === "a" || k === "arrowleft" ? move(0, -1) : k === "d" || k === "arrowright" ? move(0, 1) : k === "q" ? { bearing: norm(v.bearing - 0.1 * big) } : k === "e" ? { bearing: norm(v.bearing + 0.1 * big) } : k === "r" ? { pitch: v.pitch + 0.1 * big } : k === "f" ? { pitch: v.pitch - 0.1 * big } : k === "z" ? { hfov: Math.max(5, v.hfov - 0.1 * big) } : k === "x" ? { hfov: Math.min(150, v.hfov + 0.1 * big) } : k === "[" || k === "{" ? { roll: (v.roll ?? 0) - 0.1 * big } : k === "]" || k === "}" ? { roll: (v.roll ?? 0) + 0.1 * big } : k === "t" || k === "pageup" ? raise(0.05 * big) : k === "g" || k === "pagedown" ? raise(-0.05 * big) : null;
      if (!change) return;
      e.preventDefault();
      e.stopPropagation();
      update(change);
    };
    document.addEventListener("keydown", key, true);
    return () => document.removeEventListener("keydown", key, true);
  }, [editing]);
  const drag = useRef(null);
  function dragMove(e) {
    if (!drag.current) return;
    const perPixel = viewpoint.hfov / frame.width, dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    update({ bearing: norm(viewpoint.bearing - dx * perPixel), pitch: viewpoint.pitch + dy * perPixel });
  }
  async function copy() {
    const text = viewpointJson(photo.key, { ...viewpoint, status: "aligned by eye", date: edited ? today() : viewpoint.date });
    setJson(text);
    try {
      await navigator.clipboard.writeText(text);
      setCopyState('Copied. Paste it into app/atlas-photo-viewpoints.json under "viewpoints".');
    } catch {
      setCopyState("The browser did not allow copying: select the text below and copy it.");
    }
  }
  const number = (label, value, step, set, unit) => /* @__PURE__ */ jsxs("label", { children: [
    label,
    /* @__PURE__ */ jsx("input", { type: "number", "aria-label": label, step, value: value == null ? "" : Number(value.toFixed(3)), onChange: (e) => {
      const n = e.currentTarget.valueAsNumber;
      if (Number.isFinite(n)) set(n);
    } }),
    /* @__PURE__ */ jsx("span", { children: unit })
  ] });
  const absolute = viewpoint.y != null, u = viewpoint.uncertainty ?? {};
  const overlay = host ? createPortal(/* @__PURE__ */ jsx("div", { className: "photo-view-overlay", "data-editing": editing, onPointerDown: (e) => {
    if (!editing) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  }, onPointerMove: dragMove, onPointerUp: () => {
    drag.current = null;
  }, onPointerCancel: () => {
    drag.current = null;
  }, onWheel: (e) => {
    if (editing) update({ hfov: Math.min(150, Math.max(5, viewpoint.hfov * (e.deltaY > 0 ? 1.01 : 1 / 1.01))) });
  }, children: /* @__PURE__ */ jsx(
    "img",
    {
      src: `${base}${photo.src}`,
      alt: photo.caption,
      draggable: false,
      onLoad: (e) => {
        const i = e.currentTarget;
        if (i.naturalWidth && i.naturalHeight) setAspect(i.naturalWidth / i.naturalHeight);
      },
      style: { left: frame.left, top: frame.top, width: frame.width, height: frame.height, opacity, transform: viewpoint.roll ? `rotate(${viewpoint.roll}deg)` : void 0 },
      "data-frame": [frame.left, frame.top, frame.width, frame.height].map((n) => n.toFixed(1)).join(",")
    }
  ) }), host) : null;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    overlay,
    /* @__PURE__ */ jsxs("aside", { className: "photo-view-panel", "aria-label": "Photo viewpoint", "data-photo": photo.key, children: [
      /* @__PURE__ */ jsxs("header", { children: [
        /* @__PURE__ */ jsx("strong", { children: "View from the photo" }),
        /* @__PURE__ */ jsx("button", { className: "walk-close", onMouseDown: (e) => e.preventDefault(), onClick: onExit, "aria-label": "Leave the photo viewpoint", children: /* @__PURE__ */ jsx(X, { size: 18 }) })
      ] }),
      /* @__PURE__ */ jsxs("label", { className: "photo-view-opacity", children: [
        /* @__PURE__ */ jsx("span", { children: "Model" }),
        /* @__PURE__ */ jsx("input", { type: "range", min: 0, max: 1, step: 0.05, value: opacity, "aria-label": "Photo opacity: 0 shows the model only, 1 the photo only", onChange: (e) => setOpacity(e.currentTarget.valueAsNumber), onPointerUp: (e) => e.currentTarget.blur() }),
        /* @__PURE__ */ jsx("span", { children: "Photo" })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "photo-view-title", children: photo.title }),
      /* @__PURE__ */ jsx("p", { className: "photo-view-status", role: "status", children: start && !edited ? viewpointStatus(viewpoint) : start ? "Viewpoint changed here and not saved." : "No viewpoint is recorded for this photo. The view starts from the walker’s camera." }),
      start && !edited && viewpoint.note && /* @__PURE__ */ jsx("p", { className: "photo-view-note", children: viewpoint.note }),
      /* @__PURE__ */ jsxs("p", { className: "photo-view-credit", children: [
        photo.date && /* @__PURE__ */ jsxs("span", { children: [
          photo.date,
          " · "
        ] }),
        /* @__PURE__ */ jsx("a", { href: photo.sourceUrl, target: "_blank", rel: "noreferrer", children: photo.credit }),
        " · ",
        photo.licenseUrl ? /* @__PURE__ */ jsx("a", { href: photo.licenseUrl, target: "_blank", rel: "noreferrer", children: photo.license }) : /* @__PURE__ */ jsx("span", { children: photo.license })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "photo-view-limit", children: [
        start?.status === "from EXIF/GPS" ? "The camera position comes from the photo’s record; the model is not surveyed." : "The camera was placed by eye, not measured: an inference that carries the model’s own errors.",
        " Walking is paused; Esc or × returns to walking."
      ] }),
      /* @__PURE__ */ jsx("button", { className: "photo-view-edit-toggle at-link", "aria-pressed": editing, onMouseDown: (e) => e.preventDefault(), onClick: () => setEditing((v) => !v), children: editing ? "Close the viewpoint editor" : "Adjust viewpoint (for editors)" }),
      editing && /* @__PURE__ */ jsxs("div", { className: "photo-view-editor", "aria-label": "Viewpoint editor", children: [
        /* @__PURE__ */ jsx("small", { children: "Drag the photo to turn and tilt, wheel to zoom. Keys: W A S D move 0.1 m · Q E turn · R F tilt · Z X field of view · [ ] roll · T G height; Shift for ten times." }),
        /* @__PURE__ */ jsxs("div", { className: "photo-view-fields", children: [
          number("x (east)", viewpoint.position[0], 0.1, (n) => update({ position: [n, viewpoint.position[1]] }), "m"),
          number("z (south)", viewpoint.position[1], 0.1, (n) => update({ position: [viewpoint.position[0], n] }), "m"),
          absolute ? number("y (model)", viewpoint.y, 0.05, (n) => update({ y: n }), "m") : number("Eye height", viewpoint.eyeHeight ?? DEFAULT_EYE_HEIGHT, 0.05, (n) => update({ eyeHeight: n }), "m"),
          number("Bearing", viewpoint.bearing, 0.1, (n) => update({ bearing: norm(n) }), "°"),
          number("Pitch", viewpoint.pitch, 0.1, (n) => update({ pitch: n }), "°"),
          number("Roll", viewpoint.roll ?? 0, 0.1, (n) => update({ roll: n }), "°"),
          number("Field of view", viewpoint.hfov, 0.1, (n) => update({ hfov: Math.min(150, Math.max(5, n)) }), "°"),
          number("± position", u.position, 0.5, (n) => update({ uncertainty: { ...u, position: n } }), "m"),
          number("± bearing", u.bearing, 0.5, (n) => update({ uncertainty: { ...u, bearing: n } }), "°"),
          number("± height", u.height, 0.5, (n) => update({ uncertainty: { ...u, height: n } }), "m")
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "photo-view-wide", children: [
          "Height",
          /* @__PURE__ */ jsxs("select", { "aria-label": "Height reference", value: absolute ? "y" : "eye", onChange: (e) => {
            const runtime = site(), eye = viewpointEye(viewpoint, (x, z) => runtime?.groundAt(x, z) ?? null), ground = runtime?.groundAt(viewpoint.position[0], viewpoint.position[1]) ?? 0;
            update(e.currentTarget.value === "y" ? { y: eye[1], eyeHeight: void 0 } : { eyeHeight: eye[1] - ground, y: void 0 });
            e.currentTarget.blur();
          }, children: [
            /* @__PURE__ */ jsx("option", { value: "eye", children: "above the ground" }),
            /* @__PURE__ */ jsx("option", { value: "y", children: "absolute (model y)" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "photo-view-wide", children: [
          "Note",
          /* @__PURE__ */ jsx("textarea", { "aria-label": "Note", rows: 2, value: viewpoint.note, onChange: (e) => update({ note: e.currentTarget.value }) })
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "photo-view-wide", children: [
          "Aligned by",
          /* @__PURE__ */ jsx("input", { "aria-label": "Aligned by", type: "text", value: viewpoint.alignedBy, onChange: (e) => update({ alignedBy: e.currentTarget.value }) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "photo-view-actions", children: /* @__PURE__ */ jsx("button", { className: "at-key", onClick: () => void copy(), children: "Copy viewpoint JSON" }) }),
        copyState && /* @__PURE__ */ jsx("small", { role: "status", children: copyState }),
        json && /* @__PURE__ */ jsx("textarea", { className: "photo-view-json", "aria-label": "Viewpoint JSON", readOnly: true, rows: 8, value: json, onFocus: (e) => e.currentTarget.select() })
      ] })
    ] })
  ] });
}

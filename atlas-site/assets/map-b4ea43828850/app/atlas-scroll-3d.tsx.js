"use client";

var _VITE_WSRP_PHOTO_SITE, _import$meta$env;
import { useEffect, useMemo, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { createPortal } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-dom.js";
import * as T from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/three.js";
import { OrbitControls } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/OrbitControls.js";
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Lock, Minus, Plus, RotateCcw, X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import { columnAt, layoutScroll, LIGHT_NAMES, LIGHT_ORDER, pickFrame, ROMAN, SHEET_HEIGHT_M, sheetPoint, stripProfile } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-scroll-3d-model.ts.js";


// The scroll as an object: rolled, unrolled, or cut into its 23 strips. The
// strips carry the edition-based transcription. In the access-controlled build
// a media library (media/index.json next to the page) adds every photograph,
// facsimile and plate: on the strips, and in a gallery below the model. When
// the library has the registered model, each strip has its measured length
// along the surface and, as a cut strip, its measured curve; its layers (two
// lights, relief, b&w, facsimile, Allegro, hand copy, radiograph) share one grid.
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
const PX_PER_M = 3400;
const SHAPES = [{
  id: 0,
  label: "Rolled"
}, {
  id: 1,
  label: "Unrolled"
}, {
  id: 2,
  label: "Strips"
}];
const GAP_M = 0.018;
const STRIP_SETS = ["model", "wsrp88", "usc"];
// The access-controlled build (Cloudflare Pages behind Cloudflare Access). Set VITE_WSRP_PHOTO_SITE to "" to hide the links.
const PHOTO_SITE = (_VITE_WSRP_PHOTO_SITE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.VITE_WSRP_PHOTO_SITE) !== null && _VITE_WSRP_PHOTO_SITE !== void 0 ? _VITE_WSRP_PHOTO_SITE : "https://copper-scroll-photos.pages.dev/";
function median(values) {
  const v = [...values].sort((a, b) => a - b);
  return v.length ? v[Math.floor(v.length / 2)] : 0;
}
const segmentsOf = i => {
  var _i$segments;
  return (_i$segments = i.segments) !== null && _i$segments !== void 0 && _i$segments.length ? i.segments : i.segment != null ? [i.segment] : [];
};
const rectoStrips = (images, set, segment) => images.filter(i => i.set === set && i.strip && i.side === "recto" && i.segment === segment && (set !== "usc" || i.film === "colour"));

/** The photograph a strip shows for a surface choice. */
function frontFor(images, surface, segment, light) {
  if (surface === "text") return null;
  const sets = surface === "best" ? STRIP_SETS : [surface];
  for (const set of sets) {
    const hit = pickFrame(rectoStrips(images, set, segment).map(i => {
      var _i$light;
      return {
        ...i,
        light: (_i$light = i.light) !== null && _i$light !== void 0 ? _i$light : ""
      };
    }), light);
    if (hit) return hit;
  }
  return null;
}
const backFor = (images, segment) => {
  var _images$find;
  return (_images$find = images.find(i => i.set === "usc" && i.strip && i.side === "verso" && i.film === "colour" && i.segment === segment)) !== null && _images$find !== void 0 ? _images$find : null;
};

/** Illustrative copper for the unphotographed reverse. The repeating field uses
 * metres along the whole sheet so it continues uninterrupted across strip cuts.
 * Photographic surfaces always use their own UVs and never receive this grain. */
function copperReverse() {
  const size = 512,
    canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d"),
    pixels = pen.createImageData(size, size);
  const field = new Float32Array(size * size);
  let seed = 29;
  const random = () => (seed = 1664525 * seed + 1013904223 >>> 0) / 4294967296;
  for (let step = 128; step >= 1; step /= 2) {
    const n = size / step;
    const noise = Float32Array.from({
      length: n * n
    }, () => random() - .5);
    const sample = (x, y) => noise[y % n * n + x % n];
    const amplitude = Math.pow(step, .22);
    for (let y = 0; y < size; y++) {
      const j = Math.floor(y / step),
        v = y % step / step;
      for (let x = 0; x < size; x++) {
        const i = Math.floor(x / step),
          u = x % step / step;
        field[y * size + x] += amplitude * ((1 - v) * ((1 - u) * sample(i, j) + u * sample(i + 1, j)) + v * ((1 - u) * sample(i, j + 1) + u * sample(i + 1, j + 1)));
      }
    }
  }
  for (let i = 0; i < field.length; i++) {
    const patina = Math.max(0, Math.min(1, (field[i] - .32) * 2.3));
    const grain = (random() - .5) * 72;
    const light = 1 - .27 * Math.cos(field[i] * 3) + grain / 200;
    const rim = i < size * 2 || i >= size * (size - 2) ? 54 : 0;
    pixels.data.set([Math.max(0, (151 - patina * 94) * light + rim), Math.max(0, (89 + patina * 14) * light + rim), Math.max(0, (41 + patina * 52) * light + rim), 255], i * 4);
  }
  pen.putImageData(pixels, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.wrapS = T.RepeatWrapping;
  map.channel = 1;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

/** Draw the transcription onto one strip, clipped to the columns it carries. */
function drawText(layout, strip, columns, font) {
  const w = Math.max(8, Math.round((strip.u1 - strip.u0) * PX_PER_M)),
    h = Math.round(SHEET_HEIGHT_M * PX_PER_M);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#b98455");
  g.addColorStop(.5, "#9c6a3f");
  g.addColorStop(1, "#7f5331");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#6b8f7a22";
  for (let i = 0; i < w * h / 900; i++) ctx.fillRect(i * 7919 % w, i * 104729 % h, 3, 2);
  const margin = .012;
  for (const c of strip.columns) {
    var _columns$c;
    const box = layout.columns[c],
      lines = (_columns$c = columns[c]) !== null && _columns$c !== void 0 ? _columns$c : [];
    if (!lines.length) continue;
    const top = .022,
      lineH = (SHEET_HEIGHT_M - 2 * top) / Math.max(lines.length, 12);
    const right = (strip.u1 - (box.u0 + margin)) * PX_PER_M,
      left = (strip.u1 - (box.u1 - margin)) * PX_PER_M;
    let size = lineH * PX_PER_M * .6;
    ctx.font = `${size}px ${font}`;
    const longest = Math.max(...lines.map(l => ctx.measureText(l.text).width));
    if (longest > right - left) size *= (right - left) / longest;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    ctx.font = `${size}px ${font}`;
    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    lines.forEach((l, i) => {
      const y = (top + (i + .5) * lineH) * PX_PER_M;
      ctx.fillStyle = "#fbd7a644";
      ctx.fillText(l.text, right + 1.2, y + 1.2);
      ctx.fillStyle = "#2c1b0ee0";
      ctx.fillText(l.text, right, y);
    });
    ctx.restore();
  }
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** An alpha mask from a cut-out photograph, so a face keeps the broken outline. */
function alphaFrom(image, flip = false) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width / 4));
  canvas.height = Math.max(1, Math.round(image.height / 4));
  const ctx = canvas.getContext("2d");
  if (flip) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < data.data.length; i += 4) {
    const a = data.data[i + 3];
    data.data[i] = data.data[i + 1] = data.data[i + 2] = a;
    data.data[i + 3] = 255;
  }
  ctx.putImageData(data, 0, 0);
  return new T.CanvasTexture(canvas);
}
export default function Scroll3d({
  columns,
  column,
  onColumn,
  onClose
}) {
  var _import$meta$env$BASE, _import$meta$env2, _gallery$find, _activeTab$items, _LIGHT_NAMES, _shownFront$light;
  const host = useRef(null);
  const [media, setMedia] = useState(undefined);
  const [target, setTarget] = useState(0);
  const [surface, setSurface] = useState("text");
  const [light, setLight] = useState(null);
  const [selected, setSelected] = useState(null);
  const [failed, setFailed] = useState(false);
  const [scope, setScope] = useState("here");
  const [tab, setTab] = useState(null);
  const [viewing, setViewing] = useState(null);
  const runtime = useRef(null);
  const latest = useRef({
    onColumn,
    column
  });
  useEffect(() => {
    latest.current = {
      onColumn,
      column
    };
  }, [onColumn, column]);
  const base = (_import$meta$env$BASE = (_import$meta$env2 = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env2 === void 0 ? void 0 : _import$meta$env2.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";

  // The media library exists only in the access-controlled build.
  useEffect(() => {
    let cancelled = false;
    fetch(`${base}media/index.json`, {
      cache: "no-store"
    }).then(r => r.ok ? r.json() : null).then(m => {
      if (cancelled) return;
      const ok = m && Array.isArray(m.images) && Array.isArray(m.sets);
      setMedia(ok ? m : null);
      if (ok && m.images.some(i => i.strip)) setSurface("best");
    }).catch(() => {
      if (!cancelled) setMedia(null);
    });
    return () => {
      cancelled = true;
    };
  }, [base]);
  const images = useMemo(() => {
    var _media$images;
    return (_media$images = media === null || media === void 0 ? void 0 : media.images) !== null && _media$images !== void 0 ? _media$images : [];
  }, [media]);
  const modelFit = useMemo(() => {
    var _media$model;
    const f = media === null || media === void 0 || (_media$model = media.model) === null || _media$model === void 0 ? void 0 : _media$model.strips;
    return f && Object.keys(f).length === 23 ? f : null;
  }, [media]);
  const layout = useMemo(() => {
    if (media === undefined) return null;
    const widths = {};
    if (modelFit) {
      for (let s = 1; s <= 23; s++) widths[s] = modelFit[s].arc;
      return layoutScroll(widths, true);
    }
    for (let s = 1; s <= 23; s++) for (const set of STRIP_SETS) {
      const a = rectoStrips(images, set, s).map(i => {
        var _i$aspect;
        return (_i$aspect = i.aspect) !== null && _i$aspect !== void 0 ? _i$aspect : 0;
      }).filter(x => x > 0);
      if (a.length) {
        widths[s] = median(a) * SHEET_HEIGHT_M;
        break;
      }
    }
    return layoutScroll(widths);
  }, [media, images, modelFit]);
  useEffect(() => {
    const el = host.current;
    if (!el || !layout) return;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power"
      });
    } catch {
      requestAnimationFrame(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    el.appendChild(renderer.domElement);
    const scene = new T.Scene(),
      group = new T.Group();
    scene.add(group);
    const camera = new T.PerspectiveCamera(32, 1, .01, 40);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = false;
    controls.zoomToCursor = true;
    controls.screenSpacePanning = true;
    controls.maxDistance = 12;
    controls.minDistance = .08;
    scene.add(new T.HemisphereLight("#fff6e6", "#5d4a35", 1.6));
    const key = new T.DirectionalLight("#fff2d8", 2.6);
    key.position.set(-1.2, 1.4, 2.2);
    scene.add(key);
    const rake = new T.DirectionalLight("#dfe9e2", .9);
    rake.position.set(2, -.4, -1.5);
    scene.add(rake);
    const font = "'Frank Ruhl Libre','SBL Hebrew','Times New Roman',serif";
    const L = layout.length,
      H = SHEET_HEIGHT_M;
    const copper = copperReverse();
    const strips = layout.strips.map(s => {
      var _modelFit$s$segment$h, _modelFit$s$segment, _modelFit$s$segment$t, _modelFit$s$segment2;
      const n = Math.max(2, Math.ceil((s.u1 - s.u0) / .004));
      const geometry = new T.BufferGeometry();
      const pos = new Float32Array((n + 1) * 2 * 3),
        uv = new Float32Array((n + 1) * 2 * 2),
        index = [];
      for (let i = 0; i <= n; i++) {
        uv.set([1 - i / n, 0], i * 2);
        uv.set([1 - i / n, 1], (n + 1) * 2 + i * 2);
      }
      for (let i = 0; i < n; i++) {
        const t0 = n + 1 + i,
          t1 = n + 1 + i + 1;
        index.push(i + 1, i, t1, i, t0, t1);
      }
      const reverse = new Float32Array(uv);
      for (let i = 0; i < reverse.length; i += 2) reverse[i] = (s.u1 - reverse[i] * (s.u1 - s.u0)) / H;
      geometry.setAttribute("uv1", new T.BufferAttribute(reverse, 2));
      geometry.setAttribute("position", new T.BufferAttribute(pos, 3));
      geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
      geometry.setIndex(index);
      geometry.userData = {
        n,
        u0: s.u0,
        u1: s.u1,
        h: (_modelFit$s$segment$h = modelFit === null || modelFit === void 0 || (_modelFit$s$segment = modelFit[s.segment]) === null || _modelFit$s$segment === void 0 ? void 0 : _modelFit$s$segment.height) !== null && _modelFit$s$segment$h !== void 0 ? _modelFit$s$segment$h : H,
        tangent: (_modelFit$s$segment$t = modelFit === null || modelFit === void 0 || (_modelFit$s$segment2 = modelFit[s.segment]) === null || _modelFit$s$segment2 === void 0 ? void 0 : _modelFit$s$segment2.tangent) !== null && _modelFit$s$segment$t !== void 0 ? _modelFit$s$segment$t : null
      };
      const text = drawText(layout, s, columns, font);
      const front = new T.Mesh(geometry, new T.MeshStandardMaterial({
        map: text,
        metalness: .35,
        roughness: .55,
        side: T.FrontSide
      }));
      const back = new T.Mesh(geometry, new T.MeshStandardMaterial({
        map: copper,
        metalness: .32,
        roughness: .55,
        side: T.BackSide
      }));
      front.userData.segment = back.userData.segment = s.segment;
      group.add(front, back);
      return {
        segment: s.segment,
        u0: s.u0,
        u1: s.u1,
        front,
        back,
        geometry,
        text
      };
    });

    // Photographs: strip cut-outs, mapped to the strip rectangle. A verso
    // photograph is seen from behind, so it is mirrored onto the back face.
    const loader = new T.TextureLoader();
    const cache = new Map();
    function photo(path, flip) {
      const k = `${path}|${flip}`;
      let p = cache.get(k);
      if (!p) {
        p = loader.loadAsync(`${base}${path}`).then(map => {
          map.colorSpace = T.SRGBColorSpace;
          map.anisotropy = 4;
          if (flip) {
            map.wrapS = T.RepeatWrapping;
            map.repeat.x = -1;
            map.offset.x = 1;
          }
          return {
            map,
            alpha: alphaFrom(map.image, flip)
          };
        });
        cache.set(k, p);
      }
      return p;
    }
    let token = 0;
    function applySurface(s, wanted) {
      const mine = ++token;
      for (const strip of strips) {
        const fm = strip.front.material,
          bm = strip.back.material;
        const front = frontFor(images, s, strip.segment, wanted),
          back = s === "text" ? null : backFor(images, strip.segment);
        fm.map = strip.text;
        fm.alphaMap = null;
        fm.alphaTest = 0;
        bm.map = copper;
        bm.alphaMap = null;
        bm.alphaTest = 0;
        fm.needsUpdate = bm.needsUpdate = true;
        if (front !== null && front !== void 0 && front.strip) photo(front.strip, false).then(({
          map,
          alpha
        }) => {
          if (mine !== token) return;
          fm.map = map;
          fm.alphaTest = .5;
          if (!back) {
            bm.alphaMap = alpha;
            bm.alphaTest = .5;
          }
          fm.needsUpdate = bm.needsUpdate = true;
          render();
        }).catch(() => {});
        if (back !== null && back !== void 0 && back.strip) photo(back.strip, true).then(({
          map,
          alpha
        }) => {
          if (mine !== token) return;
          bm.map = map;
          bm.color.set("#ffffff");
          bm.alphaMap = alpha;
          bm.alphaTest = .5;
          bm.needsUpdate = true;
          render();
        }).catch(() => {});
      }
      render();
    }
    let shapeNow = 0;
    function place(t) {
      shapeNow = t;
      const unroll = Math.min(1, t),
        spread = Math.max(0, t - 1);
      strips.forEach((s, k) => {
        const {
          n,
          u0,
          u1,
          h,
          tangent
        } = s.geometry.userData;
        // A cut strip takes its measured curve as the strips move apart.
        const curved = tangent && unroll >= 1 && spread > 0 ? stripProfile(tangent, u1 - u0, n, spread) : null,
          centre = L / 2 - (u0 + u1) / 2;
        const attr = s.geometry.getAttribute("position");
        const dx = (11 - k) * GAP_M * spread;
        for (let i = 0; i <= n; i++) {
          const u = u0 + (u1 - u0) * i / n;
          const [x, z] = curved ? [centre + curved[i][0], curved[i][1]] : sheetPoint(u, unroll, L);
          attr.setXYZ(i, x + dx, -h / 2, z);
          attr.setXYZ(n + 1 + i, x + dx, h / 2, z);
        }
        // Shade the inside of the coil as it closes. Flat surfaces keep their
        // original tones, including any source photography.
        const interior = s.front.material;
        const depth = Math.max(0, (u0 + u1) / 2 - unroll * L);
        interior.color.setScalar(.12 + .88 * Math.exp(-depth * 9));
        attr.needsUpdate = true;
        s.geometry.computeVertexNormals();
        s.geometry.computeBoundingBox();
        s.geometry.computeBoundingSphere();
      });
      const rolled = 1 - unroll;
      group.rotation.set(-.66 * rolled, 0, -1.12 * rolled, "ZXY");
      group.position.set((.06 - L / 2) * rolled, 0, 0).applyEuler(group.rotation);
    }
    let width = 1,
      height = 1;
    function render() {
      renderer.render(scene, camera);
    }
    function fit() {
      group.updateMatrixWorld(true);
      const box = new T.Box3().setFromObject(group, true),
        size = box.getSize(new T.Vector3()),
        centre = box.getCenter(new T.Vector3());
      const vFov = T.MathUtils.degToRad(camera.fov),
        aspect = width / height;
      const dist = Math.max(size.y / 2 / Math.tan(vFov / 2), size.x / 2 / (Math.tan(vFov / 2) * aspect)) * 1.18 + size.z / 2;
      controls.target.copy(centre);
      camera.position.set(centre.x, centre.y + dist * .08, centre.z + dist);
      camera.near = dist / 200;
      camera.far = dist * 20;
      camera.updateProjectionMatrix();
      controls.update();
      render();
    }
    function zoom(scale) {
      const delta = camera.position.clone().sub(controls.target);
      camera.position.copy(controls.target).addScaledVector(delta, scale);
      controls.update();
      render();
    }
    function resize() {
      const r = el.getBoundingClientRect();
      width = Math.max(1, r.width);
      height = Math.max(1, r.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    }
    let anim = 0;
    function setShapeAnimated(to) {
      cancelAnimationFrame(anim);
      const from = shapeNow,
        reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || Math.abs(to - from) < 1e-3) {
        place(to);
        fit();
        return;
      }
      const start = performance.now(),
        ms = 900 + 700 * Math.abs(to - from);
      const tick = now => {
        const p = Math.min(1, (now - start) / ms),
          e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
        place(from + (to - from) * e);
        fit();
        if (p < 1) anim = requestAnimationFrame(tick);
      };
      anim = requestAnimationFrame(tick);
    }
    function highlight(c, segment) {
      for (const s of strips) {
        const m = s.front.material,
          onColumn = layout.strips[s.segment - 1].columns.includes(c);
        m.emissive.set(s.segment === segment ? "#a86a2c" : onColumn ? "#5b3a17" : "#000000");
        m.emissiveIntensity = s.segment === segment ? .35 : onColumn ? .18 : 0;
      }
      render();
    }
    controls.addEventListener("change", render);
    const observer = new ResizeObserver(() => {
      const {
        width: w,
        height: h
      } = el.getBoundingClientRect();
      if (width !== w || height !== h) {
        resize();
        fit();
      }
    });
    observer.observe(el);
    resize();
    place(0);
    fit();
    let down = null;
    const pd = e => {
      down = {
        x: e.clientX,
        y: e.clientY
      };
    };
    const pu = e => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
        down = null;
        return;
      }
      down = null;
      const r = el.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
      const hit = ray.intersectObjects(strips.flatMap(s => [s.front, s.back]))[0];
      if (!hit || !hit.uv) return;
      const s = strips[hit.object.userData.segment - 1],
        u = s.u1 - hit.uv.x * (s.u1 - s.u0);
      setSelected(s.segment);
      latest.current.onColumn(columnAt(layout, u));
    };
    renderer.domElement.addEventListener("pointerdown", pd);
    renderer.domElement.addEventListener("pointerup", pu);
    runtime.current = {
      setShape: setShapeAnimated,
      fit,
      zoom,
      highlight,
      surface: applySurface
    };
    highlight(latest.current.column, null);
    return () => {
      cancelAnimationFrame(anim);
      runtime.current = null;
      observer.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", pd);
      renderer.domElement.removeEventListener("pointerup", pu);
      for (const s of strips) {
        s.geometry.dispose();
        s.text.dispose();
        s.front.material.dispose();
        s.back.material.dispose();
      }
      cache.forEach(p => p.then(({
        map,
        alpha
      }) => {
        map.dispose();
        alpha.dispose();
      }).catch(() => {}));
      copper.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [layout, columns, images, base, modelFit]);
  useEffect(() => {
    var _runtime$current;
    (_runtime$current = runtime.current) === null || _runtime$current === void 0 || _runtime$current.setShape(target);
  }, [target, layout]);
  useEffect(() => {
    var _runtime$current2;
    (_runtime$current2 = runtime.current) === null || _runtime$current2 === void 0 || _runtime$current2.highlight(column, selected);
  }, [column, selected, layout]);
  useEffect(() => {
    var _runtime$current3;
    (_runtime$current3 = runtime.current) === null || _runtime$current3 === void 0 || _runtime$current3.surface(surface, light);
  }, [surface, light, layout]);
  const sets = useMemo(() => {
    var _media$sets;
    return (_media$sets = media === null || media === void 0 ? void 0 : media.sets) !== null && _media$sets !== void 0 ? _media$sets : [];
  }, [media]);
  const surfaces = STRIP_SETS.filter(s => images.some(i => i.set === s && i.strip));
  const lightPool = images.filter(i => i.strip && i.side === "recto" && (surface === "best" ? STRIP_SETS.includes(i.set) : i.set === surface));
  const order = l => {
    const i = LIGHT_ORDER.indexOf(l);
    return i < 0 ? LIGHT_ORDER.length : i;
  };
  const lights = Array.from(new Set(lightPool.map(i => {
    var _i$light2;
    return (_i$light2 = i.light) !== null && _i$light2 !== void 0 ? _i$light2 : "";
  }).filter(Boolean))).sort((a, b) => order(a) - order(b) || a.localeCompare(b));
  const layered = lights.some(l => l.startsWith("M") && l.length === 2);
  const strip = selected && layout ? layout.strips[selected - 1] : null;
  const stripFit = strip && modelFit ? modelFit[strip.segment] : null;
  const shownFront = strip ? frontFor(images, surface, strip.segment, light) : null;
  const shownBack = strip && surface !== "text" ? backFor(images, strip.segment) : null;
  const colsOf = s => s.columns.map(c => ROMAN[c]).join("–");
  const setLabel = id => {
    var _sets$find$label, _sets$find;
    return (_sets$find$label = (_sets$find = sets.find(s => s.id === id)) === null || _sets$find === void 0 ? void 0 : _sets$find.label) !== null && _sets$find$label !== void 0 ? _sets$find$label : id;
  };

  // Gallery: the images of the selected strip (or the current column), or everything.
  const gallery = useMemo(() => {
    const cols = strip ? strip.columns : [column];
    const relevant = i => {
      var _sets$find2, _layout$strips$some;
      if (scope === "all") return true;
      const level = (_sets$find2 = sets.find(s => s.id === i.set)) === null || _sets$find2 === void 0 ? void 0 : _sets$find2.level;
      if (level === "segment") return strip ? segmentsOf(i).includes(strip.segment) : (_layout$strips$some = layout === null || layout === void 0 ? void 0 : layout.strips.some(s => s.columns.includes(column) && segmentsOf(i).includes(s.segment))) !== null && _layout$strips$some !== void 0 ? _layout$strips$some : false;
      return i.column == null ? !strip : cols.includes(i.column);
    };
    const picked = images.filter(relevant);
    return sets.map(s => ({
      set: s,
      items: picked.filter(i => i.set === s.id)
    })).filter(g => g.items.length);
  }, [images, sets, strip, column, scope, layout]);
  const activeTab = (_gallery$find = gallery.find(g => g.set.id === tab)) !== null && _gallery$find !== void 0 ? _gallery$find : gallery[0];
  const list = (_activeTab$items = activeTab === null || activeTab === void 0 ? void 0 : activeTab.items) !== null && _activeTab$items !== void 0 ? _activeTab$items : [];
  const current = viewing != null ? list[viewing] : null;
  useEffect(() => {
    if (viewing == null) return;
    const k = e => {
      if (e.key === "Escape") setViewing(null);else if (e.key === "ArrowRight") setViewing(v => v == null ? v : Math.min(list.length - 1, v + 1));else if (e.key === "ArrowLeft") setViewing(v => v == null ? v : Math.max(0, v - 1));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [viewing, list.length]);
  const describe = i => {
    var _LIGHT_NAMES$i$light;
    return [i.segment != null ? `segment ${segmentsOf(i).join("–")}` : null, i.column != null ? `col. ${ROMAN[i.column]}` : null, i.side, i.film, i.light ? (_LIGHT_NAMES$i$light = LIGHT_NAMES[i.light]) !== null && _LIGHT_NAMES$i$light !== void 0 ? _LIGHT_NAMES$i$light : i.light : null, i.section && i.section !== "Full" ? i.section.toLowerCase() : null].filter(Boolean).join(" · ");
  };
  const shape = target;
  return /*#__PURE__*/_jsxs("div", {
    className: "scroll-3d",
    "data-ready": !!layout && !failed,
    children: [/*#__PURE__*/_jsxs("header", {
      className: "scroll-3d-head",
      children: [/*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("span", {
          className: "small-caps",
          children: "3Q15 \xB7 Illustrative model"
        }), /*#__PURE__*/_jsx("h2", {
          children: shape < .5 ? "Rolled" : shape < 1.5 ? "Unrolled" : "Cut into 23 strips"
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "scroll-3d-actions",
        children: [/*#__PURE__*/_jsx("div", {
          role: "group",
          "aria-label": "Shape of the scroll",
          children: SHAPES.map(s => /*#__PURE__*/_jsx("button", {
            type: "button",
            "aria-pressed": target === s.id,
            onClick: () => setTarget(s.id),
            children: s.label
          }, s.id))
        }), surfaces.length > 0 && /*#__PURE__*/_jsxs("label", {
          className: "scroll-3d-light",
          children: ["Surface", /*#__PURE__*/_jsxs("select", {
            value: surface,
            onChange: e => {
              setSurface(e.target.value);
              setLight(null);
            },
            children: [/*#__PURE__*/_jsx("option", {
              value: "best",
              children: "Best photograph per strip"
            }), surfaces.map(s => /*#__PURE__*/_jsx("option", {
              value: s,
              children: setLabel(s)
            }, s)), /*#__PURE__*/_jsx("option", {
              value: "text",
              children: "Transcription"
            })]
          })]
        }), surface !== "text" && lights.length > 0 && /*#__PURE__*/_jsxs("label", {
          className: "scroll-3d-light",
          children: [layered ? "Layer" : "Light", /*#__PURE__*/_jsxs("select", {
            value: light !== null && light !== void 0 ? light : "",
            onChange: e => setLight(e.target.value || null),
            children: [/*#__PURE__*/_jsx("option", {
              value: "",
              children: "Best per strip"
            }), lights.map(l => {
              var _LIGHT_NAMES$l;
              return /*#__PURE__*/_jsx("option", {
                value: l,
                children: (_LIGHT_NAMES$l = LIGHT_NAMES[l]) !== null && _LIGHT_NAMES$l !== void 0 ? _LIGHT_NAMES$l : l
              }, l);
            })]
          })]
        }), media === null && PHOTO_SITE && /*#__PURE__*/_jsxs("a", {
          className: "reader-text-button scroll-3d-photos",
          href: `${PHOTO_SITE}#scroll/3d`,
          target: "_blank",
          rel: "noreferrer",
          title: "The photographs of the scroll are on a separate copy of the atlas for approved readers",
          children: [/*#__PURE__*/_jsx(Lock, {
            size: 14
          }), "Photographs (sign-in)"]
        }), /*#__PURE__*/_jsxs("button", {
          type: "button",
          className: "reader-text-button",
          onClick: onClose,
          children: [/*#__PURE__*/_jsx(BookOpen, {
            size: 14
          }), "Text view"]
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "scroll-3d-frame",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "scroll-3d-stage",
        ref: host,
        tabIndex: 0,
        role: "img",
        "aria-label": `3D model of the Copper Scroll, ${shape < .5 ? "rolled" : shape < 1.5 ? "unrolled" : "cut into strips"}. Select a strip to see its segment and column.`,
        children: [!layout && !failed && /*#__PURE__*/_jsx("p", {
          className: "scroll-3d-status",
          role: "status",
          children: "Loading the model\u2026"
        }), failed && /*#__PURE__*/_jsx("p", {
          className: "scroll-3d-status",
          role: "alert",
          children: "3D rendering is not available in this browser. The text view still works."
        })]
      }), !failed && /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsxs("div", {
          className: "scroll-3d-camera",
          role: "group",
          "aria-label": "Model view",
          children: [/*#__PURE__*/_jsx("button", {
            "aria-label": "Zoom in",
            onClick: () => {
              var _runtime$current4;
              return (_runtime$current4 = runtime.current) === null || _runtime$current4 === void 0 ? void 0 : _runtime$current4.zoom(.7);
            },
            children: /*#__PURE__*/_jsx(Plus, {
              size: 18
            })
          }), /*#__PURE__*/_jsx("button", {
            "aria-label": "Zoom out",
            onClick: () => {
              var _runtime$current5;
              return (_runtime$current5 = runtime.current) === null || _runtime$current5 === void 0 ? void 0 : _runtime$current5.zoom(1 / .7);
            },
            children: /*#__PURE__*/_jsx(Minus, {
              size: 18
            })
          }), /*#__PURE__*/_jsx("button", {
            "aria-label": "Reset the view",
            title: "Reset the view",
            onClick: () => {
              var _runtime$current6;
              return (_runtime$current6 = runtime.current) === null || _runtime$current6 === void 0 ? void 0 : _runtime$current6.fit();
            },
            children: /*#__PURE__*/_jsx(RotateCcw, {
              size: 16
            })
          })]
        }), /*#__PURE__*/_jsx("p", {
          className: "scroll-3d-help",
          children: "Drag to rotate \xB7 Scroll or pinch to zoom"
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "scroll-3d-foot",
      children: [/*#__PURE__*/_jsx("div", {
        className: "scroll-3d-card",
        "aria-live": "polite",
        children: strip ? /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsxs("strong", {
            children: ["Segment ", strip.segment, " \xB7 column ", colsOf(strip)]
          }), stripFit ? /*#__PURE__*/_jsxs("span", {
            children: [stripFit.measured ? `At least ${(stripFit.arc * 100).toFixed(1)} cm along the surface, measured across the left, centre and right frames` : `About ${(stripFit.arc * 100).toFixed(1)} cm along the surface, modelled: this strip has one frame only`, " \xB7 ", (stripFit.chord * 100).toFixed(1), " cm wide as photographed \xB7 ", (stripFit.height * 100).toFixed(1), " cm high by the scale in the frame"]
          }) : /*#__PURE__*/_jsxs("span", {
            children: ["Width ", ((strip.u1 - strip.u0) * 100).toFixed(1), " cm \xB7 ", strip.measured ? "measured on a 1988 photograph (strip height = 30 cm), then scaled with all strips to a 2.4 m sheet" : "assumed: the mean of the photographed strips"]
          }), shownFront && /*#__PURE__*/_jsxs("span", {
            children: ["Front: ", setLabel(shownFront.set), " \xB7 ", (_LIGHT_NAMES = LIGHT_NAMES[(_shownFront$light = shownFront.light) !== null && _shownFront$light !== void 0 ? _shownFront$light : ""]) !== null && _LIGHT_NAMES !== void 0 ? _LIGHT_NAMES : shownFront.light, " \xB7 ", /*#__PURE__*/_jsxs("a", {
              href: `${base}${shownFront.full}`,
              target: "_blank",
              rel: "noreferrer",
              children: ["full frame ", /*#__PURE__*/_jsx(ExternalLink, {
                size: 11
              })]
            })]
          }), shownBack && /*#__PURE__*/_jsxs("span", {
            children: ["Back: ", setLabel(shownBack.set), " verso, mirrored \xB7 ", /*#__PURE__*/_jsxs("a", {
              href: `${base}${shownBack.full}`,
              target: "_blank",
              rel: "noreferrer",
              children: ["full frame ", /*#__PURE__*/_jsx(ExternalLink, {
                size: 11
              })]
            })]
          }), /*#__PURE__*/_jsxs("button", {
            type: "button",
            className: "reader-text-button",
            onClick: onClose,
            children: ["Read column ", ROMAN[column]]
          })]
        }) : shape === 0 ? /*#__PURE__*/_jsx("span", {
          children: "Choose Unrolled to see the text, or Strips to see how the scroll was cut."
        }) : /*#__PURE__*/_jsxs("span", {
          children: ["Select a strip. The strips of column ", ROMAN[column], " are lit."]
        })
      }), /*#__PURE__*/_jsxs("details", {
        className: "scroll-3d-notes",
        children: [/*#__PURE__*/_jsx("summary", {
          children: "What is drawn, and what is assumed"
        }), /*#__PURE__*/_jsx("p", {
          children: "The sheet is about 2.4 m long and 30 cm high, in 23 strips cut in Manchester in 1955\u201356. The modern Hebrew type follows M. G. Abegg Jr.\u2019s transcription. The copper texture on the reverse is simulated wherever photographs are unavailable."
        }), /*#__PURE__*/_jsx("p", {
          children: "The columns follow the segment map in the radiograph captions of Brizemeure, Lacoudre and Puech 2006 (plates CCCXXXIII\u2013CCCLVI), which give XI = 19\u201320 and XII = 21\u201323. A segment shared by two columns is split at its middle."
        }), modelFit && /*#__PURE__*/_jsx("p", {
          children: "Registered model: each strip is unrolled along its surface from the left, centre and right frames of the 1988 photographs. Its length is a lower limit, and the sheet is drawn at the sum of these lengths, not at 2.4 m. Cut into strips, each strip takes the curve found from the same frames; strips with one frame have a modelled arc. The layers of a strip lie on one grid. The facsimile, the Allegro prints, Milik\u2019s hand copy and the radiographs were fitted automatically and can be off by part of a line; Milik\u2019s column I and several radiographs did not fit and are left out."
        }), /*#__PURE__*/_jsxs("p", {
          children: [modelFit ? "Backs show the USC verso photograph, mirrored, where one exists." : images.length ? "Strip widths are measured on the 1988 photographs, with the strip height taken as 30 cm, and scaled together to 2.4 m because the photographs show the strips curved. The strip outlines are cut out of the photographs automatically; backs show the USC verso photograph, mirrored, where one exists." : "Strip widths are assumed.", " The roll is one illustrative roll with the inscribed face inside; the scroll was found as two rolls, and the joins of its three sheets are not drawn."]
        }), !images.length && (PHOTO_SITE ? /*#__PURE__*/_jsxs("p", {
          children: ["The photographs, facsimile and plates are available to approved readers on the ", /*#__PURE__*/_jsx("a", {
            href: `${PHOTO_SITE}#scroll/3d`,
            target: "_blank",
            rel: "noreferrer",
            children: "photo version of the atlas"
          }), ", which needs a sign-in."]
        }) : /*#__PURE__*/_jsx("p", {
          children: "The photographs are not published here."
        }))]
      })]
    }), gallery.length > 0 || scope === "all" ? /*#__PURE__*/_jsxs("section", {
      className: "scroll-3d-gallery",
      "aria-label": "Images of the scroll",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "scroll-3d-gallery-head",
        children: [/*#__PURE__*/_jsx("strong", {
          children: scope === "all" ? "All images" : strip ? `Images of segment ${strip.segment} (col. ${colsOf(strip)})` : `Images of column ${ROMAN[column]}`
        }), /*#__PURE__*/_jsxs("div", {
          role: "group",
          "aria-label": "Which images",
          children: [/*#__PURE__*/_jsx("button", {
            type: "button",
            "aria-pressed": scope === "here",
            onClick: () => {
              setScope("here");
              setViewing(null);
            },
            children: strip ? "This strip" : "This column"
          }), /*#__PURE__*/_jsx("button", {
            type: "button",
            "aria-pressed": scope === "all",
            onClick: () => {
              setScope("all");
              setViewing(null);
            },
            children: "Whole scroll"
          })]
        })]
      }), /*#__PURE__*/_jsx("div", {
        className: "scroll-3d-tabs",
        role: "tablist",
        children: gallery.map(g => /*#__PURE__*/_jsxs("button", {
          role: "tab",
          type: "button",
          "aria-selected": (activeTab === null || activeTab === void 0 ? void 0 : activeTab.set.id) === g.set.id,
          onClick: () => {
            setTab(g.set.id);
            setViewing(null);
          },
          children: [g.set.label, /*#__PURE__*/_jsx("span", {
            children: g.items.length
          })]
        }, g.set.id))
      }), activeTab && /*#__PURE__*/_jsx("p", {
        className: "scroll-3d-credit",
        children: activeTab.set.credit
      }), /*#__PURE__*/_jsx("ul", {
        className: "scroll-3d-thumbs",
        children: list.map((i, n) => /*#__PURE__*/_jsx("li", {
          children: /*#__PURE__*/_jsxs("button", {
            type: "button",
            onClick: () => setViewing(n),
            title: i.title,
            children: [/*#__PURE__*/_jsx("img", {
              src: `${base}${i.thumb}`,
              alt: `${i.title}${describe(i) ? ` (${describe(i)})` : ""}`,
              loading: "lazy",
              width: Math.round(130 * Math.min(1.6, i.w / i.h)),
              height: 130
            }), /*#__PURE__*/_jsx("span", {
              children: describe(i) || i.title
            })]
          })
        }, i.id))
      })]
    }) : null, current && typeof document !== "undefined" && createPortal(/*#__PURE__*/_jsxs("div", {
      className: "scroll-3d-viewer",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": current.title,
      onClick: e => {
        if (e.target === e.currentTarget) setViewing(null);
      },
      children: [/*#__PURE__*/_jsxs("figure", {
        children: [/*#__PURE__*/_jsx("img", {
          src: `${base}${current.full}`,
          alt: current.title
        }), /*#__PURE__*/_jsxs("figcaption", {
          children: [/*#__PURE__*/_jsx("strong", {
            children: current.title
          }), /*#__PURE__*/_jsxs("span", {
            children: [setLabel(current.set), describe(current) ? ` · ${describe(current)}` : "", " \xB7 ", current.w, " \xD7 ", current.h, " px"]
          }), /*#__PURE__*/_jsxs("span", {
            children: [/*#__PURE__*/_jsxs("a", {
              href: `${base}${current.full}`,
              target: "_blank",
              rel: "noreferrer",
              children: ["Open full size ", /*#__PURE__*/_jsx(ExternalLink, {
                size: 11
              })]
            }), current.link && /*#__PURE__*/_jsxs(_Fragment, {
              children: [" \xB7 ", /*#__PURE__*/_jsxs("a", {
                href: current.link,
                target: "_blank",
                rel: "noreferrer",
                children: ["Source record ", /*#__PURE__*/_jsx(ExternalLink, {
                  size: 11
                })]
              })]
            })]
          })]
        })]
      }), /*#__PURE__*/_jsx("button", {
        type: "button",
        className: "scroll-3d-viewer-close",
        "aria-label": "Close",
        onClick: () => setViewing(null),
        children: /*#__PURE__*/_jsx(X, {
          size: 18
        })
      }), /*#__PURE__*/_jsx("button", {
        type: "button",
        className: "scroll-3d-viewer-prev",
        "aria-label": "Previous image",
        disabled: viewing === 0,
        onClick: () => setViewing(v => v == null ? v : Math.max(0, v - 1)),
        children: /*#__PURE__*/_jsx(ChevronLeft, {
          size: 22
        })
      }), /*#__PURE__*/_jsx("button", {
        type: "button",
        className: "scroll-3d-viewer-next",
        "aria-label": "Next image",
        disabled: viewing === list.length - 1,
        onClick: () => setViewing(v => v == null ? v : Math.min(list.length - 1, v + 1)),
        children: /*#__PURE__*/_jsx(ChevronRight, {
          size: 22
        })
      })]
    }), document.body)]
  });
}

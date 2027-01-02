"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Lock, Minus, Plus, RotateCcw, X } from "lucide-react";
import { columnAt, layoutScroll, LIGHT_NAMES, LIGHT_ORDER, pickFrame, ROMAN, SHEET_HEIGHT_M, sheetPoint, stripProfile, type ScrollLayout, type StripFit } from "./atlas-scroll-3d-model";
import "./atlas-scroll-3d.css";

// The scroll as an object: rolled, unrolled, or cut into its 23 strips. The
// strips carry the edition-based transcription. In the access-controlled build
// a media library (media/index.json next to the page) adds every photograph,
// facsimile and plate: on the strips, and in a gallery below the model. When
// the library has the registered model, each strip has its measured length
// along the surface and, as a cut strip, its measured curve; its layers (two
// lights, relief, b&w, facsimile, Allegro, hand copy, radiograph) share one grid.

/** `runs` alternate between letters read on the metal (`true`) and letters the edition restores or supplies. */
export type Line3d = { ref: string; no: number; runs: [string, boolean][] };
type MediaImage = {
  id: string; set: string; full: string; thumb: string; w: number; h: number; title: string;
  segment?: number | null; segments?: number[]; column?: number | null; side?: string; light?: string; film?: string;
  strip?: string; aspect?: number; link?: string; kind?: string; section?: string;
};
type MediaSet = { id: string; label: string; level: "segment" | "column"; date: string; credit: string };
type Media = { sets: MediaSet[]; images: MediaImage[]; model?: { strips: Record<string, StripFit> } };
type Props = { columns: Line3d[][]; column: number; onColumn: (column: number) => void; onClose: () => void };
type Strip = { segment: number; u0: number; u1: number; front: T.Mesh; back: T.Mesh; rim: T.Mesh; text: T.CanvasTexture };
type Surface = "text" | "best" | string;
type Loaded = { map: T.Texture; alpha: T.Texture };

const PX_PER_M = 3400;
const SHAPES = [{ id: 0, label: "Rolled" }, { id: 1, label: "Unrolled" }, { id: 2, label: "Strips" }];
const GAP_M = 0.018;
// Drawn about a millimetre thick, so that a cut edge shows as metal.
const THICKNESS_M = 0.0011;
// The published three.js carries this setting but does not name it.
const EQUIRECTANGULAR = 303 as T.Mapping;
const STRIP_SETS = ["model", "wsrp88", "usc"];
// The access-controlled build (Cloudflare Pages behind Cloudflare Access). Set VITE_WSRP_PHOTO_SITE to "" to hide the links.
const PHOTO_SITE = ((import.meta.env as unknown as Record<string, string | undefined> | undefined)?.VITE_WSRP_PHOTO_SITE) ?? "https://copper-scroll-photos.pages.dev/";

function median(values: number[]) { const v = [...values].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : 0; }
const segmentsOf = (i: MediaImage) => i.segments?.length ? i.segments : i.segment != null ? [i.segment] : [];
const rectoStrips = (images: MediaImage[], set: string, segment: number) => images.filter(i => i.set === set && i.strip && i.side === "recto" && i.segment === segment && (set !== "usc" || i.film === "colour"));

/** The photograph a strip shows for a surface choice. */
function frontFor(images: MediaImage[], surface: Surface, segment: number, light: string | null) {
  if (surface === "text") return null;
  const sets = surface === "best" ? STRIP_SETS : [surface];
  for (const set of sets) { const hit = pickFrame(rectoStrips(images, set, segment).map(i => ({ ...i, light: i.light ?? "" })), light); if (hit) return hit as MediaImage; }
  return null;
}
const backFor = (images: MediaImage[], segment: number) => images.find(i => i.set === "usc" && i.strip && i.side === "verso" && i.film === "colour" && i.segment === segment) ?? null;

/** Illustrative corroded copper: brown-red metal under a thin grey-green veil,
 * with crust in the creases and along the edges of the sheet. The patina takes
 * its colours from the photographed strip. One height field drives colour,
 * sheen and relief. It is laid in metres along the whole sheet, so it runs on
 * across strip cuts, and repeats only after TILE sheet heights, more than the
 * roll shows at once. Photographs never receive this grain. It is drawn once a
 * visit, a few milliseconds at a time, after the first picture of the model. */
const TILE = 3;
const METAL = [[78, 56, 48], [160, 119, 99]], PATINA = [[95, 109, 102], [154, 165, 153]];
let corroded: HTMLCanvasElement[] | null = null, corroding: ReturnType<typeof corrodedCopper> | null = null;
function* corrodedCopper() {
  const H = 768, W = H * TILE, size = W * H;
  let seed = 29;
  const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  /** Smooth noise from the coarsest step to the finest, in pixels. It wraps along the sheet. */
  function* field(steps: number[], gain: number) {
    const out = new Float32Array(size);
    let amplitude = 1, total = 0;
    for (const step of steps) {
      const nx = W / step, ny = H / step + 1, grid = Float32Array.from({ length: nx * ny }, () => random() * 2 - 1);
      const ease = Float32Array.from({ length: step }, (_, i) => { const t = i / step; return t * t * (3 - 2 * t); });
      for (let y = 0; y < H; y++) {
        const j = Math.floor(y / step), v = ease[y % step];
        for (let i = 0; i < nx; i++) {
          const k = (i + 1) % nx;
          const left = grid[j * nx + i] * (1 - v) + grid[(j + 1) * nx + i] * v;
          const right = grid[j * nx + k] * (1 - v) + grid[(j + 1) * nx + k] * v;
          for (let x = 0, at = y * W + i * step; x < step; x++, at++) out[at] += amplitude * (left + (right - left) * ease[x]);
        }
      }
      total += amplitude * amplitude; amplitude *= gain;
      yield;
    }
    const scale = 1 / Math.sqrt(total);
    for (let i = 0; i < size; i++) out[i] *= scale;
    return out;
  }
  const dents = yield* field([128, 64, 32], .6), folds = yield* field([128, 64, 32, 16], .5), grain = yield* field([16, 8, 4, 2], .7), growth = yield* field([256, 128, 64], .6);
  const layers = [0, 1, 2].map(() => { const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H; const pen = canvas.getContext("2d")!; return { canvas, pen, image: pen.createImageData(W, H) }; });
  const [colour, surface, relief] = layers.map(l => l.image.data);
  let edge = 0;
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const step = (lo: number, hi: number, v: number) => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < size; i++) {
    const x = i % W, y = (i - x) / W, fine = grain[i], g = growth[i];
    if (!x && y % 32 === 0) yield;
    if (!x) edge = Math.exp(-Math.min(y, H - 1 - y) / 26);
    // Creases run mostly along the axis of the roll, so the field is drawn out that way.
    const fold = Math.max(0, 1 - 3.6 * Math.abs(folds[Math.floor(y * .7) * W + x])), crease = fold * fold;
    const height = .55 * dents[i] - .5 * crease + .2 * fine;
    const veil = Math.min(.5, Math.max(.06, .24 + .3 * g - .16 * height));
    const crust = step(.22, 1.15, .58 * crease + .5 * g - .4 * dents[i] + 1.15 * edge + .3 * fine);
    const patina = Math.max(veil, crust), tone = Math.min(1, Math.max(0, .5 + .5 * height + .1 * fine)), chalk = Math.min(1, Math.max(0, .3 + .35 * crust + .3 * fine));
    const at = i * 4;
    for (let c = 0; c < 3; c++) colour[at + c] = mix(mix(METAL[0][c], METAL[1][c], tone), mix(PATINA[0][c], PATINA[1][c], chalk), .92 * patina);
    surface[at + 1] = 255 * Math.min(1, .5 + .1 * fine + .45 * patina); surface[at + 2] = 255 * .55 * (1 - patina);
    relief[at] = relief[at + 1] = relief[at + 2] = 255 * Math.min(1, Math.max(0, .5 + .34 * dents[i] - .07 * crease + .035 * fine));
    colour[at + 3] = surface[at + 3] = relief[at + 3] = 255;
  }
  return layers.map(l => { l.pen.putImageData(l.image, 0, 0); return l.canvas; });
}

/** Colour, sheen and relief of the metal, in its mean tones until the grain is drawn. */
function copperLayers() {
  return ["#7b6555", "#009c64", "#808080"].map((tone, i) => {
    const plain = document.createElement("canvas"); plain.width = plain.height = 1;
    const pen = plain.getContext("2d")!; pen.fillStyle = tone; pen.fillRect(0, 0, 1, 1);
    const texture = new T.CanvasTexture(corroded?.[i] ?? plain);
    texture.wrapS = T.RepeatWrapping; texture.repeat.x = 1 / TILE; texture.channel = 1; texture.anisotropy = 4;
    if (!i) texture.colorSpace = T.SRGBColorSpace;
    return texture;
  });
}

/** A plain room with one lamp above and to the left: the only thing the metal reflects. */
function softRoom() {
  const canvas = document.createElement("canvas"); canvas.width = 256; canvas.height = 128;
  const pen = canvas.getContext("2d")!, sky = pen.createLinearGradient(0, 0, 0, 128);
  for (const [at, tone] of [[0, "#f6f3ec"], [.42, "#cfccc4"], [.55, "#a9a69e"], [.7, "#827f78"], [1, "#625f58"]] as [number, string][]) sky.addColorStop(at, tone);
  pen.fillStyle = sky; pen.fillRect(0, 0, 256, 128);
  for (const [x, y, r, tone] of [[92, 26, 44, "255,247,229"], [214, 48, 26, "214,226,222"]] as [number, number, number, string][]) {
    const glow = pen.createRadialGradient(x, y, 0, x, y, r); glow.addColorStop(0, `rgba(${tone},1)`); glow.addColorStop(.45, `rgba(${tone},.7)`); glow.addColorStop(1, `rgba(${tone},0)`);
    pen.fillStyle = glow; pen.fillRect(0, 0, 256, 128);
  }
  const room = new T.CanvasTexture(canvas); room.colorSpace = T.SRGBColorSpace; room.mapping = EQUIRECTANGULAR;
  return room;
}

/** Draw the transcription onto one strip, clipped to the columns it carries.
 * The type is printed flat on a plain copper tint: it does not imitate engraving. */
function drawText(canvas: HTMLCanvasElement, layout: ScrollLayout, strip: { u0: number; u1: number; columns: number[] }, columns: Line3d[][], metal: HTMLCanvasElement) {
  const w = Math.max(8, Math.round((strip.u1 - strip.u0) * PX_PER_M)), h = Math.round(SHEET_HEIGHT_M * PX_PER_M);
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  // The same metal as the reverse, in place, under a wash that leaves only a trace of it.
  ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1);
  const tile = TILE * h, from = strip.u0 * PX_PER_M % tile;
  for (const x of [-from, tile - from]) if (x < w) ctx.drawImage(metal, x, 0, tile, h);
  ctx.restore();
  ctx.fillStyle = "#d08a55"; ctx.globalAlpha = .68; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
  const margin = .012;
  for (const c of strip.columns) {
    const box = layout.columns[c], lines = columns[c] ?? [];
    if (!lines.length) continue;
    const top = .022, lineH = (SHEET_HEIGHT_M - 2 * top) / Math.max(lines.length, 12);
    const right = (strip.u1 - (box.u0 + margin)) * PX_PER_M, left = (strip.u1 - (box.u1 - margin)) * PX_PER_M;
    let size = lineH * PX_PER_M * .68;
    ctx.font = `500 ${size}px ${TYPE}`;
    const longest = Math.max(...lines.map(l => l.runs.reduce((sum, [text]) => sum + ctx.measureText(text).width, 0)));
    if (longest > right - left) size *= (right - left) / longest;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    ctx.font = `500 ${size}px ${TYPE}`; ctx.direction = "rtl"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
    lines.forEach((l, i) => {
      let x = right; const y = (top + (i + .5) * lineH) * PX_PER_M;
      // Letters that the edition restores or supplies are not on the metal: chalk, not ink.
      for (const [text, read] of l.runs) { ctx.fillStyle = read ? "#1c110b" : "#f7e3cb"; ctx.fillText(text, x, y); x -= ctx.measureText(text).width; }
    });
    ctx.restore();
  }
}
const TYPE = "Atlas,'Times New Roman',serif";

/** An alpha mask from a cut-out photograph, so a face keeps the broken outline. */
function alphaFrom(image: HTMLImageElement | ImageBitmap, flip = false) {
  const canvas = document.createElement("canvas"); canvas.width = Math.max(1, Math.round(image.width / 4)); canvas.height = Math.max(1, Math.round(image.height / 4));
  const ctx = canvas.getContext("2d")!;
  if (flip) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < data.data.length; i += 4) { const a = data.data[i + 3]; data.data[i] = data.data[i + 1] = data.data[i + 2] = a; data.data[i + 3] = 255; }
  ctx.putImageData(data, 0, 0); return new T.CanvasTexture(canvas);
}

// The shape and the chosen strip belong to a step of the browser's history, so
// Back and a reload find them as they were left.
const kept = (): { shape?: number; strip?: number | null } => window.history.state?.object3d ?? {};
function keep(shape: number, strip: number | null) {
  const step = window.history.state;
  if (step?.atlas) window.history.replaceState({ ...step, object3d: { shape, strip } }, "", window.location.href);
}

export default function Scroll3d({ columns, column, onColumn, onClose }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [media, setMedia] = useState<Media | null | undefined>(undefined);
  const [target, setTarget] = useState<number>(() => kept().shape ?? 0);
  const [surface, setSurface] = useState<Surface>("text");
  const [light, setLight] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(() => kept().strip ?? null);
  const [failed, setFailed] = useState(false);
  const [scope, setScope] = useState<"here" | "all">("here");
  const [tab, setTab] = useState<string | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  // The type is drawn into a texture, so its font has to be here first.
  const [lettered, setLettered] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const ready = () => { if (!cancelled) setLettered(true); };
    document.fonts.load(`500 40px ${TYPE}`, "אΚ").then(ready, ready);
    const late = window.setTimeout(ready, 3000);
    return () => { cancelled = true; window.clearTimeout(late); };
  }, []);
  const release = useRef<(() => void) | null>(null);
  const runtime = useRef<{ setShape: (t: number) => void; fit: () => void; zoom: (scale: number) => void; turn: (across: number, over: number) => void; highlight: (column: number, segment: number | null) => void; surface: (s: Surface, light: string | null) => void } | null>(null);
  const latest = useRef({ chooseStrip, column });
  useEffect(() => { latest.current = { chooseStrip, column }; });
  const base = import.meta.env?.BASE_URL ?? "/";

  // The media library exists only in the access-controlled build.
  useEffect(() => {
    let cancelled = false;
    fetch(`${base}media/index.json`, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<Media> : null).then((m: Media | null) => {
      if (cancelled) return;
      const ok = m && Array.isArray(m.images) && Array.isArray(m.sets);
      setMedia(ok ? m : null);
      if (ok && m!.images.some(i => i.strip)) setSurface("best");
    }).catch(() => { if (!cancelled) setMedia(null); });
    return () => { cancelled = true; };
  }, [base]);

  const images = useMemo(() => media?.images ?? [], [media]);
  const modelFit = useMemo(() => { const f = media?.model?.strips; return f && Object.keys(f).length === 23 ? f : null; }, [media]);
  const layout = useMemo(() => {
    if (media === undefined) return null;
    const widths: Record<number, number> = {};
    if (modelFit) { for (let s = 1; s <= 23; s++) widths[s] = modelFit[s].arc; return layoutScroll(widths, true); }
    for (let s = 1; s <= 23; s++) for (const set of STRIP_SETS) {
      const a = rectoStrips(images, set, s).map(i => i.aspect ?? 0).filter(x => x > 0);
      if (a.length) { widths[s] = median(a) * SHEET_HEIGHT_M; break; }
    }
    return layoutScroll(widths);
  }, [media, images, modelFit]);

  useEffect(() => {
    const el = host.current;
    if (!el || !layout || !lettered) return;
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); } catch { requestAnimationFrame(() => setFailed(true)); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.outputColorSpace = T.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    const scene = new T.Scene(), group = new T.Group(); scene.add(group);
    const camera = new T.PerspectiveCamera(32, 1, .01, 40);
    const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = false; controls.zoomToCursor = true; controls.screenSpacePanning = true; controls.maxDistance = 12; controls.minDistance = .08;
    const room = softRoom(); scene.environment = room;
    const lamp = new T.DirectionalLight("#fffaf2", 2); lamp.position.set(-1.4, 2, 2.2); scene.add(lamp);

    const L = layout.length, H = SHEET_HEIGHT_M;
    const metal = copperLayers(), [colour, sheen, relief] = metal;
    const letter = (text: T.CanvasTexture, strip: ScrollLayout["strips"][number]) => { drawText(text.image as HTMLCanvasElement, layout, strip, columns, colour.image as HTMLCanvasElement); text.needsUpdate = true; };
    function* corrode() {
      corroded ??= yield* (corroding ??= corrodedCopper());
      metal.forEach((texture, i) => { texture.dispose(); texture.image = corroded![i]; texture.needsUpdate = true; });
      for (const strip of strips) { letter(strip.text, layout!.strips[strip.segment - 1]); yield; }
    }
    /** Work for a moment, then let the page answer. */
    function work(job: ReturnType<typeof corrode>) {
      const until = performance.now() + 6;
      let done; do done = job.next().done; while (!done && performance.now() < until);
      if (corroded) render();
      if (!done) working = window.setTimeout(work, 0, job);
    }
    let working = corroded ? 0 : window.setTimeout(() => work(corrode()), 80);
    // The copper's relief and sheen belong to the simulated metal only. A
    // photograph is shown matt, with its own tones.
    function dress(mesh: T.Mesh, map: T.Texture, simulated: boolean, gloss = 1) {
      const m = mesh.material as T.MeshStandardMaterial;
      // The light repeats the surface's own tones. A photograph is darker than the copper and takes twice as much.
      m.map = m.emissiveMap = map; m.emissiveIntensity = simulated ? .55 : 1.1;
      m.bumpMap = simulated ? relief : null; m.bumpScale = gloss ? 3 : 1;
      m.roughnessMap = m.metalnessMap = simulated ? sheen : null;
      m.roughness = simulated ? 1 : .9; m.metalness = simulated ? gloss : 0;
      m.alphaMap = null; m.alphaTest = 0; m.needsUpdate = true;
    }
    const strips: Strip[] = layout.strips.map(s => {
      const n = Math.max(2, Math.ceil((s.u1 - s.u0) / .004));
      const uv = new Float32Array((n + 1) * 4), along = new Float32Array((n + 1) * 4), index: number[] = [];
      for (let i = 0; i <= n; i++) {
        const u = (s.u0 + (s.u1 - s.u0) * i / n) / H;
        for (const [row, v] of [[0, 0], [n + 1, 1]]) { uv.set([1 - i / n, v], (row + i) * 2); along.set([u, v], (row + i) * 2); }
      }
      for (let i = 0; i < n; i++) { const t0 = n + 1 + i, t1 = n + 1 + i + 1; index.push(i + 1, i, t1, i, t0, t1); }
      const attribute = (array: Float32Array, of: number) => new T.BufferAttribute(array, of);
      const face = () => {
        const g = new T.BufferGeometry();
        g.setAttribute("position", attribute(new Float32Array((n + 1) * 6), 3)); g.setAttribute("normal", attribute(new Float32Array((n + 1) * 6), 3));
        g.setAttribute("uv", attribute(uv, 2)); g.setAttribute("uv1", attribute(along, 2)); g.setIndex(index);
        return g;
      };
      const text = new T.CanvasTexture(document.createElement("canvas")); text.colorSpace = T.SRGBColorSpace; text.anisotropy = 8;
      letter(text, s);
      const front = new T.Mesh(face(), new T.MeshStandardMaterial({ side: T.FrontSide }));
      const back = new T.Mesh(face(), new T.MeshStandardMaterial({ side: T.BackSide }));
      // The cut metal between the two faces: top, bottom, and both ends.
      const edge = new T.BufferGeometry(), edges: number[] = [], edgeUv: number[] = [];
      for (const v of [.97, .03]) for (let i = 0; i <= n; i++) edgeUv.push(along[i * 2], v, along[i * 2], v);
      for (const row of [0, (n + 1) * 2]) for (let i = 0; i < n; i++) { const a = row + i * 2; edges.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      for (const end of [0, n]) { const a = edgeUv.length / 2; edgeUv.push(along[end * 2], 1, along[end * 2], 1, along[end * 2], 0, along[end * 2], 0); edges.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      edge.setAttribute("position", attribute(new Float32Array(edgeUv.length / 2 * 3), 3)); edge.setAttribute("normal", attribute(new Float32Array(edgeUv.length / 2 * 3), 3));
      edge.setAttribute("uv", attribute(new Float32Array(edgeUv), 2)); edge.setAttribute("uv1", attribute(new Float32Array(edgeUv), 2)); edge.setIndex(edges);
      const rim = new T.Mesh(edge, new T.MeshStandardMaterial({ side: T.DoubleSide, color: "#ffe3cf" }));
      dress(front, text, true, .3); dress(back, colour, true); dress(rim, colour, true);
      front.userData.segment = back.userData.segment = s.segment;
      front.userData = { segment: s.segment, n, h: modelFit?.[s.segment]?.height ?? H, tangent: modelFit?.[s.segment]?.tangent ?? null };
      group.add(front, back, rim);
      return { segment: s.segment, u0: s.u0, u1: s.u1, front, back, rim, text };
    });
    // The chosen strip stands in a slim frame of the site's two coppers: the
    // light one shows against dark photographs, the dark one against light
    // surfaces. It covers nothing of the strip and follows its curve. Each step
    // around the strip has six corners: three outward, in front and behind.
    const STEPS = 20, around = 2 * (STEPS + 1), corners: number[] = [];
    for (const sides of [[[0, 1], [0, 2], [1, 3]], [[2, 4], [3, 5], [4, 5]]]) for (let k = 0; k < around; k++) for (const [a, b] of sides) {
      const here = k * 6, next = (k + 1) % around * 6; corners.push(here + a, here + b, next + a, here + b, next + b, next + a);
    }
    const frame = new T.Mesh(new T.BufferGeometry(), ["#dfa16f", "#8a4018"].map(color => new T.MeshBasicMaterial({ color, side: T.DoubleSide })));
    frame.geometry.setAttribute("position", new T.BufferAttribute(new Float32Array(around * 18), 3)); frame.geometry.setIndex(corners);
    for (const tone of [0, 1]) frame.geometry.addGroup(tone * corners.length / 2, corners.length / 2, tone);
    frame.frustumCulled = false; scene.add(frame);
    // Photographs: strip cut-outs, mapped to the strip rectangle. A verso
    // photograph is seen from behind, so it is mirrored onto the back face.
    const loader = new T.TextureLoader();
    const cache = new Map<string, Promise<Loaded>>();
    function photo(path: string, flip: boolean) {
      const k = `${path}|${flip}`;
      let p = cache.get(k);
      if (!p) {
        p = loader.loadAsync(`${base}${path}`).then(map => {
          map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
          if (flip) { map.wrapS = T.RepeatWrapping; map.repeat.x = -1; map.offset.x = 1; }
          return { map, alpha: alphaFrom(map.image as HTMLImageElement, flip) };
        });
        cache.set(k, p);
      }
      return p;
    }
    let token = 0;
    function applySurface(s: Surface, wanted: string | null) {
      const mine = ++token;
      for (const strip of strips) {
        const fm = strip.front.material as T.MeshStandardMaterial, bm = strip.back.material as T.MeshStandardMaterial;
        const front = frontFor(images, s, strip.segment, wanted), back = s === "text" ? null : backFor(images, strip.segment);
        dress(strip.front, strip.text, true, .3); dress(strip.back, colour, true); strip.rim.visible = true;
        if (front?.strip) photo(front.strip, false).then(({ map, alpha }) => {
          if (mine !== token) return;
          dress(strip.front, map, false); fm.alphaTest = .5; strip.rim.visible = false;
          if (!back) { bm.alphaMap = alpha; bm.alphaTest = .5; bm.needsUpdate = true; }
          render();
        }).catch(() => {});
        if (back?.strip) photo(back.strip, true).then(({ map, alpha }) => {
          if (mine !== token) return;
          dress(strip.back, map, false); bm.alphaMap = alpha; bm.alphaTest = .5;
          render();
        }).catch(() => {});
      }
      render();
    }

    let shapeNow = 0, aim: number | null = null;
    function place(t: number) {
      shapeNow = t;
      const unroll = Math.min(1, t), spread = Math.max(0, t - 1);
      strips.forEach((s, k) => {
        const { u0, u1 } = s, { n, h, tangent } = s.front.userData as { n: number; h: number; tangent: number[] | null };
        // A cut strip takes its measured curve as the strips move apart.
        const curved = tangent && unroll >= 1 && spread > 0 ? stripProfile(tangent, u1 - u0, n, spread) : null, centre = L / 2 - (u0 + u1) / 2;
        const dx = (11 - k) * GAP_M * spread, step = (u1 - u0) / n;
        const at = (i: number): [number, number] => {
          if (!curved) return sheetPoint(Math.min(L, Math.max(0, u0 + step * i)), unroll, L);
          const [x, z] = curved[Math.min(n, Math.max(0, i))]; return [centre + x, z];
        };
        const put = (mesh: T.Mesh, name: string) => mesh.geometry.getAttribute(name) as T.BufferAttribute;
        const front = put(s.front, "position"), back = put(s.back, "position"), rim = put(s.rim, "position"), rimNormal = put(s.rim, "normal"), end = (n + 1) * 4;
        for (let i = 0; i <= n; i++) {
          const [x, z] = at(i), [ax, az] = at(i - 1), [bx, bz] = at(i + 1), span = Math.hypot(bx - ax, bz - az) || 1;
          // The inscribed face looks along (nx, nz); the reverse lies behind it.
          const tx = (bx - ax) / span, tz = (bz - az) / span, nx = tz, nz = -tx, rx = x - nx * THICKNESS_M, rz = z - nz * THICKNESS_M;
          for (const [row, y] of [[0, -h / 2], [n + 1, h / 2]]) {
            front.setXYZ(row + i, x + dx, y, z); back.setXYZ(row + i, rx + dx, y, rz);
            put(s.front, "normal").setXYZ(row + i, nx, 0, nz); put(s.back, "normal").setXYZ(row + i, nx, 0, nz);
          }
          for (const [row, y] of [[0, h / 2], [(n + 1) * 2, -h / 2]]) {
            rim.setXYZ(row + i * 2, x + dx, y, z); rim.setXYZ(row + i * 2 + 1, rx + dx, y, rz);
            for (const side of [0, 1]) rimNormal.setXYZ(row + i * 2 + side, 0, Math.sign(y), 0);
          }
          if (i % n === 0) {
            const row = end + (i ? 4 : 0), out = i ? 1 : -1;
            rim.setXYZ(row, x + dx, h / 2, z); rim.setXYZ(row + 1, rx + dx, h / 2, rz); rim.setXYZ(row + 2, x + dx, -h / 2, z); rim.setXYZ(row + 3, rx + dx, -h / 2, rz);
            for (let j = 0; j < 4; j++) rimNormal.setXYZ(row + j, tx * out, 0, tz * out);
          }
        }
        // Shade the inside of the coil as it closes. Flat surfaces keep their
        // original tones, including any source photography.
        const middle = (u0 + u1) / 2, turn = .46, inner = Math.max(0, middle - unroll * L);
        const shade = (mesh: T.Mesh, depth: number, floor: number) => (mesh.material as T.MeshStandardMaterial).color.setScalar(floor + (1 - floor) * Math.exp(-depth * 7));
        shade(s.front, inner, .16); shade(s.back, unroll < 1 ? Math.max(0, inner - turn) : 0, .2);
        for (const mesh of [s.front, s.back, s.rim]) {
          put(mesh, "position").needsUpdate = put(mesh, "normal").needsUpdate = true;
          mesh.geometry.computeBoundingBox(); mesh.geometry.computeBoundingSphere();
        }
      });
      const rolled = 1 - unroll;
      group.rotation.set(-.66 * rolled, 0, -1.12 * rolled, "ZXY");
      group.position.set((.06 - L/2) * rolled, 0, 0).applyEuler(group.rotation);
    }

    // Until the reader moves it, the model is fitted to the stage.
    let width = 1, height = 1, moved = false;
    function render() { drawFrame(); renderer.render(scene, camera); }
    /** Lay the frame around the chosen strip, as wide on the screen from any distance. */
    function drawFrame() {
      const front = aim ? strips[aim - 1].front : null;
      frame.visible = !!front;
      if (!front) return;
      frame.position.copy(group.position); frame.quaternion.copy(group.quaternion);
      const [at, look, to] = [front.geometry.getAttribute("position"), front.geometry.getAttribute("normal"), frame.geometry.getAttribute("position")] as T.BufferAttribute[], n = at.count / 2 - 1;
      const far = camera.position.distanceTo(frame.localToWorld(front.geometry.boundingSphere!.center.clone()));
      const pixel = 2 * far * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) / height, wide = 3 * pixel;
      for (let k = 0; k < around; k++) {
        const top = k > STEPS, step = top ? around - 1 - k : k, i = Math.round(step * n / STEPS) + (top ? n + 1 : 0);
        const nx = look.getX(i), nz = look.getZ(i), end = step === 0 ? -1 : step === STEPS ? 1 : 0;
        [0, .6 * wide, wide].forEach((out, ring) => [.3 * wide, -THICKNESS_M - .3 * wide].forEach((off, side) =>
          to.setXYZ(k * 6 + ring * 2 + side, at.getX(i) - nz * end * out + nx * off, at.getY(i) + (top ? out : -out), at.getZ(i) + nx * end * out + nz * off)));
      }
      to.needsUpdate = true;
    }
    function fit() {
      moved = false;
      group.updateMatrixWorld(true);
      const box = new T.Box3().setFromObject(group, true), size = box.getSize(new T.Vector3()), centre = box.getCenter(new T.Vector3());
      const vFov = T.MathUtils.degToRad(camera.fov), aspect = width / height;
      const dist = Math.max(size.y / 2 / Math.tan(vFov / 2), size.x / 2 / (Math.tan(vFov / 2) * aspect)) * 1.18 + size.z / 2;
      controls.target.copy(centre);
      camera.position.set(centre.x, centre.y + dist * .08, centre.z + dist);
      camera.near = dist / 200; camera.far = dist * 20;
      camera.updateProjectionMatrix(); controls.update(); render();
    }
    function zoom(scale:number) {
      const delta = camera.position.clone().sub(controls.target), strip = aim && strips[aim - 1];
      // Closing in on a chosen strip brings it to the middle.
      if (strip && scale < 1) controls.target.lerp(new T.Box3().setFromObject(strip.front, true).getCenter(new T.Vector3()), Math.min(1, 1.6 * (1 - scale)));
      camera.position.copy(controls.target).addScaledVector(delta, scale);
      moved = true; controls.update(); render();
    }
    function resize() { const r = el!.getBoundingClientRect(); width = Math.max(1, r.width); height = Math.max(1, r.height); renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); render(); }
    let anim = 0;
    function setShapeAnimated(to: number) {
      cancelAnimationFrame(anim);
      const from = shapeNow, reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || Math.abs(to - from) < 1e-3) { place(to); fit(); return; }
      const start = performance.now(), ms = 900 + 700 * Math.abs(to - from);
      const tick = (now: number) => { const p = Math.min(1, (now - start) / ms), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2; place(from + (to - from) * e); fit(); if (p < 1) anim = requestAnimationFrame(tick); };
      anim = requestAnimationFrame(tick);
    }
    function highlight(c: number, segment: number | null) {
      aim = segment;
      // The strips of the open column are lit. The chosen one takes most light.
      for (const s of strips) {
        const chosen = s.segment === segment, lit = chosen || layout!.strips[s.segment - 1].columns.includes(c);
        for (const [mesh, on] of [[s.front, lit], [s.back, chosen]] as [T.Mesh, boolean][]) (mesh.material as T.MeshStandardMaterial).emissive.set(on ? "#ffcf9e" : "#000000").multiplyScalar(chosen ? 1 : .36);
      }
      render();
    }
    /** Turn the model by a fraction of a circle, as dragging does. */
    function turn(across: number, over: number) {
      const place = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      place.theta += across * Math.PI * 2; place.phi = Math.min(Math.PI - .05, Math.max(.05, place.phi + over * Math.PI * 2));
      camera.position.setFromSpherical(place).add(controls.target);
      moved = true; controls.update(); render();
    }

    controls.addEventListener("change", render); controls.addEventListener("start", () => { moved = true; });
    const observer = new ResizeObserver(() => {
      const {width:w,height:h} = el.getBoundingClientRect();
      if (width !== w || height !== h) { resize(); if (!moved) fit(); }
    });
    observer.observe(el); resize();
    place(0); fit();
    let down: { x: number; y: number } | null = null;
    const pd = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const pu = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { down = null; return; } down = null;
      const r = el.getBoundingClientRect(), ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
      const hit = ray.intersectObjects(strips.flatMap(s => [s.front, s.back]))[0];
      if (!hit || !hit.uv) return;
      const s = strips[(hit.object.userData.segment as number) - 1], u = s.u1 - hit.uv.x * (s.u1 - s.u0);
      latest.current.chooseStrip(s.segment, columnAt(layout!, u));
    };
    renderer.domElement.addEventListener("pointerdown", pd); renderer.domElement.addEventListener("pointerup", pu);
    // The browser may drop the drawing and hand it back. Nothing moves here, so ask for it again.
    renderer.domElement.addEventListener("webglcontextrestored", render);
    runtime.current = { setShape: setShapeAnimated, fit, zoom, turn, highlight, surface: applySurface };
    highlight(latest.current.column, null);
    release.current = () => controls.dispose();
    return () => {
      cancelAnimationFrame(anim); window.clearTimeout(working); runtime.current = null; observer.disconnect(); controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", pd); renderer.domElement.removeEventListener("pointerup", pu);
      for (const s of strips) { s.text.dispose(); for (const mesh of [s.front, s.back, s.rim]) { mesh.geometry.dispose(); (mesh.material as T.Material).dispose(); } }
      cache.forEach(p => p.then(({ map, alpha }) => { map.dispose(); alpha.dispose(); }).catch(() => {}));
      frame.geometry.dispose(); for (const m of frame.material) m.dispose();
      for (const texture of [...metal, room]) texture.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [layout, lettered, columns, images, base, modelFit]);

  // The controls also listen on the page, and find it through their canvas. Let
  // them go while the canvas is still there.
  useLayoutEffect(() => () => release.current?.(), []);
  useEffect(() => { runtime.current?.setShape(target); }, [target, layout, lettered]);
  useEffect(() => { runtime.current?.highlight(column, selected); }, [column, selected, layout, lettered]);
  useEffect(() => { runtime.current?.surface(surface, light); }, [surface, light, layout, lettered]);

  const sets = useMemo(() => media?.sets ?? [], [media]);
  const surfaces = STRIP_SETS.filter(s => images.some(i => i.set === s && i.strip));
  const lightPool = images.filter(i => i.strip && i.side === "recto" && (surface === "best" ? STRIP_SETS.includes(i.set) : i.set === surface));
  const order = (l: string) => { const i = LIGHT_ORDER.indexOf(l); return i < 0 ? LIGHT_ORDER.length : i; };
  const lights = Array.from(new Set(lightPool.map(i => i.light ?? "").filter(Boolean))).sort((a, b) => order(a) - order(b) || a.localeCompare(b));
  const layered = lights.some(l => l.startsWith("M") && l.length === 2);
  const strip = selected && layout ? layout.strips[selected - 1] : null;
  const stripFit = strip && modelFit ? modelFit[strip.segment] : null;
  const shownFront = strip ? frontFor(images, surface, strip.segment, light) : null;
  const shownBack = strip && surface !== "text" ? backFor(images, strip.segment) : null;
  const colsOf = (s: { columns: number[] }) => s.columns.map(c => ROMAN[c]).join("–");
  const setLabel = (id: string) => sets.find(s => s.id === id)?.label ?? id;

  // Gallery: the images of the selected strip (or the current column), or everything.
  const gallery = useMemo(() => {
    const cols = strip ? strip.columns : [column];
    const relevant = (i: MediaImage) => {
      if (scope === "all") return true;
      const level = sets.find(s => s.id === i.set)?.level;
      if (level === "segment") return strip ? segmentsOf(i).includes(strip.segment) : layout?.strips.some(s => s.columns.includes(column) && segmentsOf(i).includes(s.segment)) ?? false;
      return i.column == null ? !strip : cols.includes(i.column);
    };
    const picked = images.filter(relevant);
    return sets.map(s => ({ set: s, items: picked.filter(i => i.set === s.id) })).filter(g => g.items.length);
  }, [images, sets, strip, column, scope, layout]);
  const activeTab = gallery.find(g => g.set.id === tab) ?? gallery[0];
  const list = activeTab?.items ?? [];
  const current = viewing != null ? list[viewing] : null;
  const viewer = useRef<HTMLDivElement>(null), open = viewing != null;
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    viewer.current?.querySelector<HTMLElement>(".scroll-3d-viewer-close")?.focus();
    return () => opener?.focus();
  }, [open]);
  useEffect(() => {
    if (viewing == null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        const stops = Array.from(viewer.current?.querySelectorAll<HTMLElement>("a, button:not(:disabled)") ?? []);
        const next = stops.indexOf(document.activeElement as HTMLElement) + (e.shiftKey ? -1 : 1);
        if (stops.length) { e.preventDefault(); stops[(next + stops.length) % stops.length].focus(); }
      } else if (e.key === "Escape") setViewing(null); else if (e.key === "ArrowRight") setViewing(v => v == null ? v : Math.min(list.length - 1, v + 1)); else if (e.key === "ArrowLeft") setViewing(v => v == null ? v : Math.max(0, v - 1));
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [viewing, list.length]);
  const describe = (i: MediaImage) => [i.segment != null ? `segment ${segmentsOf(i).join("–")}` : null, i.column != null ? `col. ${ROMAN[i.column]}` : null, i.side, i.film, i.light ? (LIGHT_NAMES[i.light] ?? i.light) : null, i.section && i.section !== "Full" ? i.section.toLowerCase() : null].filter(Boolean).join(" · ");

  // Another column, from the browser's Back or the text, lets go of a strip that does not carry it.
  useEffect(() => { setSelected(s => s && layout && !layout.strips[s - 1].columns.includes(column) ? null : s); }, [column, layout]);
  // A step made elsewhere, such as a column chosen on the strip, takes them over.
  useEffect(() => { if (!window.history.state?.object3d) keep(target, selected); }, [column]);
  useEffect(() => {
    const back = () => { setTarget(kept().shape ?? 0); setSelected(kept().strip ?? null); };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  function chooseShape(shape: number) { setTarget(shape); keep(shape, selected); }
  function chooseStrip(segment: number | null, at?: number) {
    setSelected(segment);
    const carried = segment && layout ? layout.strips[segment - 1].columns : [];
    const next = at ?? (carried.length && !carried.includes(column) ? carried[0] : column);
    if (next !== column) onColumn(next);
    keep(target, segment);
  }
  function steer(event: ReactKeyboardEvent) {
    const view = runtime.current, turns: Record<string, [number, number]> = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] };
    if (!view || event.metaKey || event.ctrlKey || event.altKey) return;
    if (turns[event.key]) view.turn(...turns[event.key]);
    else if (event.key === "+" || event.key === "=") view.zoom(.8);
    else if (event.key === "-") view.zoom(1.25);
    else if (event.key === "0") view.fit();
    else return;
    event.preventDefault();
  }
  const shape = target;
  return <div className="scroll-3d" data-ready={!!layout && lettered && !failed}>
    <header className={surfaces.length > 0 ? "reader-bar with-photographs" : "reader-bar"}>
      <h2>3Q15, illustrative model</h2>
      <div className="scroll-3d-actions">
        <div className="at-set" role="group" aria-label="Shape of the scroll">{SHAPES.map(s => <button key={s.id} type="button" aria-pressed={target === s.id} onClick={() => chooseShape(s.id)}>{s.label}</button>)}</div>
        {surfaces.length > 0 && <label className="scroll-3d-light">Surface<select className="at-field" value={surface} onChange={e => { setSurface(e.target.value); setLight(null); }}><option value="best">Best photograph per strip</option>{surfaces.map(s => <option key={s} value={s}>{setLabel(s)}</option>)}<option value="text">Transcription</option></select></label>}
        {surface !== "text" && lights.length > 0 && <label className="scroll-3d-light">{layered ? "Layer" : "Light"}<select className="at-field" value={light ?? ""} onChange={e => setLight(e.target.value || null)}><option value="">Best per strip</option>{lights.map(l => <option key={l} value={l}>{LIGHT_NAMES[l] ?? l}</option>)}</select></label>}
        {media === null && PHOTO_SITE && <a className="at-link scroll-3d-photos" href={`${PHOTO_SITE}#scroll/3d`} target="_blank" rel="noreferrer" title="The photographs of the scroll are on a separate copy of the atlas for approved readers"><Lock size={16} aria-hidden="true"/>Photographs (sign-in)</a>}
      </div>
      <button type="button" className="reader-leave" aria-label="Text view" onClick={onClose}>Text view<ArrowRight size={16} aria-hidden="true"/></button>
    </header>
    <div className="scroll-3d-frame">
      <div className="scroll-3d-stage" ref={host} hidden={failed} tabIndex={0} role="img" onKeyDown={steer} aria-label={`3D model of the Copper Scroll, ${shape < .5 ? "rolled" : shape < 1.5 ? "unrolled" : "cut into strips"}. Select a strip to see its segment and column. The arrow keys turn it.`}/>
      {!(layout && lettered) && !failed && <p className="scroll-3d-status" role="status">Loading the model…</p>}
      {failed ? <p className="scroll-3d-status" role="alert">3D rendering is not available in this browser. The text view still works.</p> : <>
        <div className="reader-controls scroll-3d-camera" role="group" aria-label="Model view">
          <button type="button" aria-label="Zoom out" onClick={() => runtime.current?.zoom(1 / .7)}><Minus size={18} aria-hidden="true"/></button>
          <button type="button" aria-label="Zoom in" onClick={() => runtime.current?.zoom(.7)}><Plus size={18} aria-hidden="true"/></button>
          <button type="button" aria-label="Reset the view" title="Reset the view" onClick={() => runtime.current?.fit()}><RotateCcw size={17} aria-hidden="true"/></button>
        </div>
        <p className="scroll-3d-help"><span>Drag to rotate · Scroll or pinch to zoom</span><span className="scroll-3d-keys">Arrow keys rotate · + and − zoom · 0 resets</span></p>
      </>}
    </div>
    <div className="scroll-3d-foot">
      <div className="scroll-3d-card">
        <div className="scroll-3d-choice">
          <select className="at-field" aria-label="Select a strip" disabled={!layout} value={selected ?? ""} onChange={e => chooseStrip(e.target.value ? +e.target.value : null)}>
            <option value="">Select a strip</option>
            {layout?.strips.map(s => <option key={s.segment} value={s.segment}>Segment {s.segment} · column {colsOf(s)}</option>)}
          </select>
          {strip && <button type="button" className="at-key" onClick={onClose}>Read column {ROMAN[column]}</button>}
        </div>
        <div aria-live="polite">
          {strip ? <>
            {stripFit ? <p>{stripFit.measured ? `At least ${(stripFit.arc * 100).toFixed(1)} cm along the surface, measured across the left, centre and right frames` : `About ${(stripFit.arc * 100).toFixed(1)} cm along the surface, modelled: this strip has one frame only`} · {(stripFit.chord * 100).toFixed(1)} cm wide as photographed · {(stripFit.height * 100).toFixed(1)} cm high by the scale in the frame</p>
              : <p>Width {((strip.u1 - strip.u0) * 100).toFixed(1)} cm · {strip.measured ? "measured on a 1988 photograph (strip height = 30 cm), then scaled with all strips to a 2.4 m sheet" : layout?.strips.some(s => s.measured) ? "assumed: the mean of the photographed strips" : "assumed: an equal share of a 2.4 m sheet"}</p>}
            {shownFront && <p>Front: {setLabel(shownFront.set)} · {LIGHT_NAMES[shownFront.light ?? ""] ?? shownFront.light} · <a href={`${base}${shownFront.full}`} target="_blank" rel="noreferrer">full frame <ExternalLink size={14} aria-hidden="true"/></a></p>}
            {shownBack && <p>Back: {setLabel(shownBack.set)} verso, mirrored · <a href={`${base}${shownBack.full}`} target="_blank" rel="noreferrer">full frame <ExternalLink size={14} aria-hidden="true"/></a></p>}
          </> : failed ? null : shape === 0 ? <p>The text is on the inside. Choose Unrolled to see it.</p> : <p>{shape === 2 && "Cut into 23 strips. "}The strips of column {ROMAN[column]} are lit.{surface === "text" && " Light letters are restored or supplied by the edition."}</p>}
        </div>
      </div>
      <details className="at-group scroll-3d-notes"><summary>What is drawn, and what is assumed</summary>
        <p>The sheet is about 2.4 m long and 30 cm high, in 23 strips cut in Manchester in 1955–56. The modern Hebrew type follows M. G. Abegg Jr.’s transcription, except for two words each at IX 12, IX 15, X 17 and XII 8 and one at XII 3, which follow Puech, one at XI 15, which ends in ן as on the metal, and two at X 8, where a name is left unread and the spring follows an alternative that Puech lists. Letters that the edition restores or supplies are drawn light, letters struck out are left out, damaged letters look like clear ones, and numerals are in modern figures. Type size and line length are not to scale, so some strips show no text. The copper texture is simulated wherever photographs are unavailable.</p>
        <p>The columns follow the segment map in the radiograph captions of Brizemeure, Lacoudre and Puech 2006 (plates CCCXXXIII–CCCLVI), which give XI = 19–20 and XII = 21–23. A segment shared by two columns is split at its middle.</p>
        {modelFit && <p>Registered model: each strip is unrolled along its surface from the left, centre and right frames of the 1988 photographs. Its length is a lower limit, and the sheet is drawn at the sum of these lengths, not at 2.4 m. Cut into strips, each strip takes the curve found from the same frames; strips with one frame have a modelled arc. The layers of a strip lie on one grid. The facsimile, the Allegro prints, Milik’s hand copy and the radiographs were fitted automatically and can be off by part of a line; Milik’s column I and several radiographs did not fit and are left out.</p>}
        <p>{modelFit ? "Backs show the USC verso photograph, mirrored, where one exists." : images.length ? "Strip widths are measured on the 1988 photographs, with the strip height taken as 30 cm, and scaled together to 2.4 m because the photographs show the strips curved. The strip outlines are cut out of the photographs automatically; backs show the USC verso photograph, mirrored, where one exists." : "Strip widths are assumed."} The roll is one illustrative roll with the inscribed face inside; the scroll was found as two rolls, and the joins of its three sheets are not drawn.</p>
        {!images.length && (PHOTO_SITE ? <p>The photographs, facsimile and plates are available to approved readers on the <a href={`${PHOTO_SITE}#scroll/3d`} target="_blank" rel="noreferrer">photo version of the atlas</a>, which needs a sign-in.</p> : <p>The photographs are not published here.</p>)}
      </details>
    </div>
    {gallery.length > 0 || scope === "all" ? <section className="scroll-3d-gallery" aria-label="Images of the scroll">
      <div className="scroll-3d-gallery-head">
        <h3>{scope === "all" ? "All images" : strip ? `Images of segment ${strip.segment} (col. ${colsOf(strip)})` : `Images of column ${ROMAN[column]}`}</h3>
        <div className="at-set" role="group" aria-label="Which images"><button type="button" aria-pressed={scope === "here"} onClick={() => { setScope("here"); setViewing(null); }}>{strip ? "This strip" : "This column"}</button><button type="button" aria-pressed={scope === "all"} onClick={() => { setScope("all"); setViewing(null); }}>Whole scroll</button></div>
      </div>
      <div className="at-tabs scroll-3d-tabs" role="tablist">{gallery.map(g => <button key={g.set.id} role="tab" type="button" aria-selected={activeTab?.set.id === g.set.id} onClick={() => { setTab(g.set.id); setViewing(null); }}>{g.set.label} <span>{g.items.length}</span></button>)}</div>
      {activeTab && <p className="scroll-3d-credit">{activeTab.set.credit}</p>}
      <ul className="scroll-3d-thumbs">{list.map((i, n) => <li key={i.id}><button type="button" onClick={() => setViewing(n)} title={i.title}><img src={`${base}${i.thumb}`} alt={`${i.title}${describe(i) ? ` (${describe(i)})` : ""}`} loading="lazy" width={Math.round(130 * Math.min(1.6, i.w / i.h))} height={130} /><span>{describe(i) || i.title}</span></button></li>)}</ul>
    </section> : null}
    {current && typeof document !== "undefined" && createPortal(<div className="scroll-3d-viewer" ref={viewer} role="dialog" aria-modal="true" aria-label={current.title} onClick={e => { if (e.target === e.currentTarget) setViewing(null); }}>
      <figure>
        <img src={`${base}${current.full}`} alt={current.title} />
        <figcaption><strong>{current.title}</strong><span>{setLabel(current.set)}{describe(current) ? ` · ${describe(current)}` : ""} · {current.w}&nbsp;×&nbsp;{current.h}&nbsp;px</span><span><a href={`${base}${current.full}`} target="_blank" rel="noreferrer">Open full size <ExternalLink size={14} aria-hidden="true"/></a>{current.link && <> · <a href={current.link} target="_blank" rel="noreferrer">Source record <ExternalLink size={14} aria-hidden="true"/></a></>}</span></figcaption>
      </figure>
      <button type="button" className="scroll-3d-viewer-close" aria-label="Close" onClick={() => setViewing(null)}><X size={18} /></button>
      <button type="button" className="scroll-3d-viewer-prev" aria-label="Previous image" aria-disabled={viewing === 0} onClick={() => setViewing(v => v == null ? v : Math.max(0, v - 1))}><ChevronLeft size={22} /></button>
      <button type="button" className="scroll-3d-viewer-next" aria-label="Next image" aria-disabled={viewing === list.length - 1} onClick={() => setViewing(v => v == null ? v : Math.min(list.length - 1, v + 1))}><ChevronRight size={22} /></button>
    </div>, document.body)}
  </div>;
}

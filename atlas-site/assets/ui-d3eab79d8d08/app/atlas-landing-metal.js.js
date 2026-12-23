/* atlas-landing-metal.js */
import letters from "/CopperScroll/atlas-site/assets/ui-d3eab79d8d08/app/atlas-letters.json.js";
export const LETTERS = '500 52px Atlas, "Frank Ruhl Libre", "Times New Roman", serif';
export const SCRIPTS = "אΚ";
const TRACE = 2;
const GROOVE = 8.8;
const CRACK = 2.6;
const BAND = 96;
const widest = Math.max(...letters.map((c) => c.box[2] - c.box[0]));
export function layout(lines, viewport) {
  const phone = viewport.phone ?? (viewport.width < 700 && viewport.width < viewport.height * 1.15);
  const W = phone ? 410 : Math.round(Math.min(1120, Math.max(700, 520 * viewport.width / viewport.height)));
  const scale = viewport.width / W, H = viewport.height / scale;
  const margin = (phone ? 52 : viewport.height <= 480 ? 100 : 70) / scale;
  const right = W - (phone ? 14 : 52), limit = right - (phone ? margin : Math.max(74, margin));
  const k = limit / widest;
  const first = (viewport.roll || 0) / scale;
  const gap = phone ? 22 : 44;
  const targets = [], columns = [], strokes = [], holes = [], cracks2 = [];
  let top = first + (phone ? 12 : 18), edge = -W;
  const bare = (l, t, r, b) => holes.push({ points: [l, t, r, t, r, b, l, b], low: t, high: b });
  for (const source of letters) {
    const x1 = source.box[2];
    const across = (x) => right - (x1 - x) * k;
    const down = (y) => top + y * k;
    columns.push({ column: source.column, y: top });
    const of = /* @__PURE__ */ new Map();
    for (const { line, words: words2 } of source.lines) {
      const shown = lines.find((l2) => l2.column === source.column && l2.line === line).words;
      words2.forEach(([l2, r2, yl, yr, readable], i) => {
        if (!readable) return;
        const t2 = {
          index: targets.length,
          shown: shown[i],
          column: source.column,
          line,
          left: across(l2),
          right: across(r2),
          y: down((yr + yl) / 2),
          yl: down(yl),
          yr: down(yr)
        };
        of.set(line + " " + i, t2.index);
        targets.push(t2);
      });
    }
    for (const [line, word, p] of source.strokes) {
      const points = new Float32Array(p.length);
      let low = 1e9, high = -1e9;
      for (let i = 0; i < p.length; i += 2) {
        points[i] = across(p[i] / TRACE);
        const y = points[i + 1] = down(p[i + 1] / TRACE);
        low = Math.min(low, y);
        high = Math.max(high, y);
      }
      strokes.push({ points, low, high, force: [0.84, 0.95, 1.06, 1.17][(p[0] * 7 + p[1] * 13) % 4], word: of.get(line + " " + word) ?? -1 });
    }
    for (const p of source.holes) {
      const points = p.map((v, i) => i % 2 ? down(v / TRACE) : across(v / TRACE));
      const ys = points.filter((_, i) => i % 2);
      holes.push({ points, low: Math.min(...ys), high: Math.max(...ys) });
    }
    for (const p of source.cracks) {
      const points = p.map((v, i) => i % 2 ? down(v / TRACE) : across(v / TRACE));
      const ys = points.filter((_, i) => i % 2);
      cracks2.push({ points, low: Math.min(...ys), high: Math.max(...ys) });
    }
    const [w, h] = source.size, l = across(4), r = across(w - 4), t = down(4), b = down(h - 4);
    bare(-W, edge - 2, 2 * W, t);
    bare(-W, t - 2, l, b + 2);
    bare(r, t - 2, 2 * W, b + 2);
    edge = b;
    top = b + gap;
  }
  const length = Math.max(H, top + (phone ? 40 : 10));
  bare(-W, edge - 2, 2 * W, length + W);
  strokes.sort((a, b) => a.low - b.low);
  return {
    W,
    H,
    targets,
    columns,
    strokes,
    holes,
    cracks: cracks2,
    right,
    limit,
    first,
    phone,
    k,
    band: BAND,
    pitch: 113 * k,
    reach: 46 * k,
    stroke: GROOVE * k,
    crack: CRACK * k,
    length
  };
}
function path(pen, points) {
  pen.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) pen.lineTo(points[i], points[i + 1]);
  if (points.length === 2 || points.length === 4 && points[0] === points[2] && points[1] === points[3]) pen.lineTo(points[0] + 0.01, points[1]);
}
export function inscribe(pen, view, from, to, width = view.stroke) {
  pen.lineCap = pen.lineJoin = "round";
  for (const force of [0.84, 0.95, 1.06, 1.17]) {
    pen.lineWidth = width * force;
    pen.beginPath();
    for (const s of view.strokes) if (s.force === force && s.high > from - width && s.low < to + width) path(pen, s.points);
    pen.stroke();
  }
}
export function gaps(pen, view, from, to) {
  for (const h of view.holes) if (h.high > from && h.low < to) {
    pen.beginPath();
    path(pen, h.points);
    pen.closePath();
    pen.fill();
  }
}
export function cracks(pen, view, from, to) {
  pen.lineCap = pen.lineJoin = "round";
  pen.lineWidth = view.crack;
  pen.beginPath();
  for (const c of view.cracks) if (c.high > from && c.low < to) path(pen, c.points);
  pen.stroke();
}
export function words(pen, view, start, end, width) {
  pen.lineCap = pen.lineJoin = "round";
  pen.lineWidth = width;
  pen.beginPath();
  for (const s of view.strokes) if (s.word >= start && s.word <= end) path(pen, s.points);
  pen.stroke();
}
export function patches(pen, view, start, end, grow = 0) {
  const h = view.reach + grow;
  pen.beginPath();
  for (let i = start; i <= end; i++) {
    const t = view.targets[i];
    pen.moveTo(t.left - grow, t.yl - h);
    pen.lineTo(t.right + grow, t.yr - h);
    pen.lineTo(t.right + grow, t.yr + h);
    pen.lineTo(t.left - grow, t.yl + h);
    pen.closePath();
  }
  pen.fill();
}
export const lineAt = (t, x) => t.yl + (t.yr - t.yl) * Math.min(1, Math.max(0, (x - t.left) / (t.right - t.left || 1)));

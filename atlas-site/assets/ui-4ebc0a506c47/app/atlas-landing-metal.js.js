/* atlas-landing-metal.js */
import letters from "/CopperScroll/atlas-site/assets/ui-4ebc0a506c47/app/atlas-letters.json.js";
export const LETTERS = '500 52px Atlas, "Frank Ruhl Libre", "Times New Roman", serif';
export const SCRIPTS = "אΚ";
const TRACE = 2;
const GROOVE = 8.8;
const CRACK = 2.6;
const DOTS = 4.7;
const EDGE = 2.1;
const BAND = 96;
const widest = Math.max(...letters.map((c) => c.box[2] - c.box[0]));
export const missing = new Map(letters.flatMap(({ column, missing: missing2 }) => missing2.map(([line, word, places]) => [[column, line, word].join(" "), places])));
export function layout(lines, viewport) {
  const phone = viewport.phone ?? (viewport.width < 700 && viewport.width < viewport.height * 1.15);
  const W = phone ? 410 : Math.round(Math.min(1120, Math.max(700, 520 * viewport.width / viewport.height)));
  const scale = viewport.width / W, H = viewport.height / scale;
  const margin = (phone ? 52 : viewport.height <= 480 ? 100 : 70) / scale;
  const right = W - (phone ? 14 : 52), limit = right - (phone ? margin : Math.max(74, margin));
  const k = limit / widest;
  const first = (viewport.roll || 0) / scale;
  const gap = 62 * k;
  const targets = [], columns = [], strokes = [], apart = [], lost = [], filled = [], holes = [], cracks2 = [];
  let top = first + (phone ? 34 : 46);
  for (const source of letters) {
    const [, y0, x1, y1] = source.box;
    const across = (x) => right - (x1 - x) * k;
    const down = (y) => top + (y - y0) * k;
    columns.push({ column: source.column, y: top });
    const of = /* @__PURE__ */ new Map();
    for (const { line, words: words2 } of source.lines) {
      const { labels } = lines.find((l) => l.column === source.column && l.line === line);
      words2.forEach(([l, r, yl, yr], i) => {
        const t = {
          index: targets.length,
          shown: labels[i],
          column: source.column,
          line,
          left: across(l),
          right: across(r),
          y: down((yr + yl) / 2),
          yl: down(yl),
          yr: down(yr),
          ink: []
        };
        of.set(line + " " + i, t.index);
        targets.push(t);
      });
    }
    const place = (p) => {
      const points = new Float32Array(p.length);
      let low = 1e9, high = -1e9;
      for (let i = 0; i < p.length; i += 2) {
        points[i] = across(p[i] / TRACE);
        const y = points[i + 1] = down(p[i + 1] / TRACE);
        low = Math.min(low, y);
        high = Math.max(high, y);
      }
      return { points, low, high };
    };
    let whose = "";
    const collect = (letters2, id, stroke) => {
      if (id === whose) letters2[letters2.length - 1].push(stroke);
      else letters2.push([stroke]);
      whose = id;
    };
    for (const [line, word_, p, letter] of source.strokes) {
      const { points, low, high } = place(p);
      const word = of.get(line + " " + word_) ?? -1;
      if (word >= 0) targets[word].ink.push(points);
      else {
        const x = points[0], beside = targets.filter((t) => t.column === source.column && t.line === line);
        const gap2 = (t) => Math.max(0, t.left - x, x - t.right);
        beside.sort((a, b) => gap2(a) - gap2(b))[0]?.ink.push(points);
      }
      const stroke = { points, low, high, force: [0.84, 0.95, 1.06, 1.17][(p[0] * 7 + p[1] * 13) % 4], word };
      strokes.push(stroke);
      collect(apart, [line, word_, letter].join(" "), stroke);
    }
    for (const [line, word_, p, letter] of source.lost) {
      const mark = place(p), word = of.get(line + " " + word_);
      targets[word].ink.push(mark.points);
      const stroke = { ...mark, force: 1, word };
      lost.push(stroke);
      collect(filled, ["lost", line, word_, letter].join(" "), stroke);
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
    for (const t of targets) if (t.column === source.column) {
      const xs = t.ink.flatMap((p) => [...p].filter((_, i) => i % 2 === 0));
      t.from = Math.min(t.left, ...xs);
      t.to = Math.max(t.right, ...xs);
      const ys = t.ink.flatMap((p) => [...p].filter((_, i) => i % 2));
      t.low = Math.min(t.y, ...ys);
      t.high = Math.max(t.y, ...ys);
    }
    top = down(y1) + gap;
  }
  const length = Math.max(H, top + (phone ? 250 : 50));
  strokes.sort((a, b) => a.low - b.low);
  return {
    W,
    H,
    targets,
    columns,
    strokes,
    apart,
    lost,
    filled,
    marks: [...strokes, ...lost],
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
    edge: Math.max(1, EDGE * k),
    dots: Math.max(phone ? 1.55 : 1.9, DOTS * k),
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
export function inside(pen, view, from, to, act) {
  for (const h of view.holes) if (h.high > from && h.low < to) {
    pen.save();
    pen.beginPath();
    path(pen, h.points);
    pen.clip();
    act();
    pen.restore();
  }
}
export function cracks(pen, view, from, to) {
  pen.lineCap = pen.lineJoin = "round";
  pen.lineWidth = view.crack;
  pen.beginPath();
  for (const c of view.cracks) if (c.high > from && c.low < to) path(pen, c.points);
  pen.stroke();
}
export function ghosts(pen, view, from, to, start = 0, end = Infinity, width = view.dots) {
  pen.lineCap = pen.lineJoin = "round";
  pen.lineWidth = width;
  pen.setLineDash([0.01, view.dots * 1.9]);
  pen.beginPath();
  for (const s of view.lost) if (s.high > from - width && s.low < to + width && s.word >= start && s.word <= end) path(pen, s.points);
  pen.stroke();
  pen.setLineDash([]);
}
export function words(pen, view, start, end, width, marks = view.strokes) {
  pen.lineCap = pen.lineJoin = "round";
  pen.lineWidth = width;
  pen.beginPath();
  for (const s of marks) if (s.word >= start && s.word <= end) path(pen, s.points);
  pen.stroke();
}
export function parted(pen, view, start, end, rub, ink, letters2 = view.apart) {
  pen.lineCap = pen.lineJoin = "round";
  for (const letter of letters2) {
    if (!(letter[0].word >= start && letter[0].word <= end)) continue;
    for (const [set, more] of [[rub, 2 * view.edge], [ink, 0]]) {
      set();
      for (const s of letter) {
        pen.lineWidth = view.stroke * s.force + more;
        pen.beginPath();
        path(pen, s.points);
        pen.stroke();
      }
    }
  }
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
export function reach(word, x, y, view) {
  const half = view.pitch * 0.3, dy = Math.abs(y - lineAt(word, x));
  let near = Math.hypot(Math.max(0, word.left - x, x - word.right), Math.max(0, dy - half)) + view.stroke + dy * 0.1;
  for (const p of word.ink) for (let i = 0; i < p.length; i += 2) {
    const j = Math.min(i + 2, p.length - 2), dx = p[j] - p[i], dz = p[j + 1] - p[i + 1];
    const t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
    near = Math.min(near, Math.hypot(x - p[i] - t * dx, y - p[i + 1] - t * dz));
  }
  return near;
}
export const lineAt = (t, x) => t.yl + (t.yr - t.yl) * Math.min(1, Math.max(0, (x - t.left) / (t.right - t.left || 1)));

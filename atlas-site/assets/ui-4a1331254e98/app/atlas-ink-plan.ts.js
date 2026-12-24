/* atlas-ink-plan.ts */
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as T from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/three.js";
import { decodeRaster, elementPoints } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-traced.ts.js";
import { TRACED_HEIGHTS } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-model-geometry.ts.js";
import { outlineRaster } from "/CopperScroll/atlas-site/assets/ui-4a1331254e98/app/atlas-plan-outlines.ts.js";
import tracedData from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-traced-plans.json.js";
export const TONE = { top: 0, face: 1, plaster: 2, tread: 3, dash: 4, rim: 5 };
const EDGE = 0, FOOT = 1, MARK = 2, SEAM = 3;
export const CUT = 0.62;
const KERB = { height: 0.135, width: 0.39 }, CHANNEL = { side: 0.54, bed: 0.21, lining: 0.135 };
const DASH = { length: 1, gap: 0.62, lift: 0.012 };
export const SET = 0.03;
const plans = tracedData;
const area = (r) => r.reduce((sum, p, i) => {
  const q = r[(i + 1) % r.length];
  return sum + p[0] * q[1] - q[0] * p[1];
}, 0) / 2;
const outward = (r) => area(r) < 0 ? [...r].reverse() : r;
const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const left = (a, b) => {
  const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1;
  return [z / l, -x / l];
};
const shift = (p, n, by) => [p[0] + n[0] * by, p[1] + n[1] * by];
function within([x, z], rings) {
  let hit = false;
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [a, b] = r[i], [c, d] = r[j];
    if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) hit = !hit;
  }
  return hit;
}
function boxOf(r) {
  if (r.box) return r.box;
  const b = r.box = [Infinity, -Infinity, Infinity, -Infinity];
  for (const [x, z] of r) {
    if (x < b[0]) b[0] = x;
    if (x > b[1]) b[1] = x;
    if (z < b[2]) b[2] = z;
    if (z > b[3]) b[3] = z;
  }
  return b;
}
function apart(a, b) {
  const m = boxOf(a), n = boxOf(b);
  return m[0] >= n[1] || n[0] >= m[1] || m[2] >= n[3] || n[2] >= m[3];
}
function clear([ax, az], [bx, bz], r) {
  const n = boxOf(r);
  return ax <= n[0] && bx <= n[0] || ax >= n[1] && bx >= n[1] || az <= n[2] && bz <= n[2] || az >= n[3] && bz >= n[3];
}
function spans(a, b, all) {
  const rings = all.filter((r) => !clear(a, b, r));
  if (!rings.length) return [];
  const cuts = [0, 1], out = [], x = b[0] - a[0], z = b[1] - a[1];
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const p = r[j], u = r[i][0] - p[0], v = r[i][1] - p[1], d = x * v - z * u;
    if (Math.abs(d) < 1e-12) continue;
    const t = ((p[0] - a[0]) * v - (p[1] - a[1]) * u) / d, s = ((p[0] - a[0]) * z - (p[1] - a[1]) * x) / d;
    if (t > 0 && t < 1 && s >= 0 && s <= 1) cuts.push(t);
  }
  cuts.sort((m, n) => m - n);
  for (let i = 1; i < cuts.length; i++) {
    const from = cuts[i - 1], to = cuts[i];
    if (to - from < 1e-5 || !within(along(a, b, (from + to) / 2), rings)) continue;
    const last = out[out.length - 1];
    if (last && from - last[1] < 1e-5) last[1] = to;
    else out.push([from, to]);
  }
  return out;
}
function rest(taken) {
  const out = [];
  let at = 0;
  for (const [from, to] of [...taken].sort((m, n) => m[0] - n[0])) {
    if (from - at > 1e-5) out.push([at, from]);
    at = Math.max(at, to);
  }
  if (1 - at > 1e-5) out.push([at, 1]);
  return out;
}
function half(piece, p, q, inner) {
  const n = left(p, q), depth = (m) => ((m[0] - p[0]) * n[0] + (m[1] - p[1]) * n[1]) * (inner ? -1 : 1), out = [];
  piece.forEach((a, i) => {
    const b = piece[(i + 1) % piece.length], s = depth(a), t = depth(b);
    if (s >= -1e-9) out.push(a);
    if (s > 1e-9 && t < -1e-9 || s < -1e-9 && t > 1e-9) out.push(along(a, b, s / (s - t)));
  });
  return out.length > 2 && Math.abs(area(out)) > 1e-7 ? out : [];
}
const common = (piece, by) => apart(piece, by) ? [] : by.reduce((r, p, i) => r.length ? half(r, p, by[(i + 1) % by.length], true) : r, piece);
function without(piece, by) {
  if (!common(piece, by).length) return [piece];
  const out = [];
  let inner = piece;
  by.forEach((p, i) => {
    const q = by[(i + 1) % by.length], off = inner.length ? half(inner, p, q, false) : [];
    if (off.length) out.push(off);
    inner = inner.length ? half(inner, p, q, true) : inner;
  });
  return out;
}
function hull(points) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const side = (list) => {
    const out = [];
    for (const p of list) {
      while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return outward([...side(sorted), ...side([...sorted].reverse())]);
}
const grown = (r, by) => r.map((p, i) => {
  const m = left(r[(i + r.length - 1) % r.length], p), n = left(p, r[(i + 1) % r.length]), k = by / Math.max(0.35, 1 + m[0] * n[0] + m[1] * n[1]);
  return [p[0] + (m[0] + n[0]) * k, p[1] + (m[1] + n[1]) * k];
});
export function triangles(rings) {
  let n = 0;
  const moved = rings.map((r) => r.map(([x, z]) => {
    n++;
    return new T.Vector2(x + Math.sin(n * 12.9898) * 1e-5, z + Math.sin(n * 78.233) * 1e-5);
  })), all = moved.flat();
  return T.ShapeUtils.triangulateShape(moved[0], moved.slice(1)).map(([i, j, k]) => {
    const a = all[i], b = all[j], c = all[k];
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0 ? [i, k, j] : [i, j, k];
  });
}
export function fill(rings) {
  const all = rings.flat();
  return triangles(rings).map((t) => t.map((i) => all[i]));
}
const joints = (pieces) => pieces.flatMap((r, i) => r.flatMap((p, k) => {
  const q = r[(k + 1) % r.length], n = left(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]), end = 4e-3 / l;
  return pieces.slice(i + 1).flatMap((o) => spans(shift(p, n, 2e-3), shift(q, n, 2e-3), [o])).filter(([s, t]) => t - s > 4 * end).map(([s, t]) => {
    const a = along(p, q, s + end), b = along(p, q, t - end);
    return [shift(a, n, 1e-3), shift(b, n, 1e-3), shift(b, n, -1e-3), shift(a, n, -1e-3)];
  });
}));
const REACH = 0.3;
function fitted(ring, rims, sense) {
  const near = rims.filter((r) => !apart(ring, grown(r, REACH)));
  if (!near.length) return ring;
  const alike = (m, n) => (m[0] * n[0] + m[1] * n[1]) * sense > 0.8, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const beside = (a, o, n) => {
    let best;
    for (const rim of near) rim.forEach((p, edge) => {
      const q = rim[(edge + 1) % rim.length], m = left(p, q), l = far(p, q), off = Math.abs((a[0] - p[0]) * m[0] + (a[1] - p[1]) * m[1]);
      if (off > (best ? best.off : REACH) || !alike(n, m)) return;
      const on = (v) => ((v[0] - p[0]) * (q[0] - p[0]) + (v[1] - p[1]) * (q[1] - p[1])) / l, s = on(a), t = on(o), past = Math.min(l, 2.5);
      if (s > -past && s < l + past && Math.min(Math.max(s, t), l) - Math.max(Math.min(s, t), 0) > 0.15) best = { rim, edge, off, at: far(a, p) < 0.15 || Math.abs(s) < 0.15 ? p : Math.abs(s - l) < 0.15 ? q : along(p, q, s / l) };
    });
    return best;
  };
  const corners = (at, m, n) => {
    if (!m || !n || m.rim !== n.rim) return [];
    const { rim } = m, all = rim.length, count = ((n.edge - m.edge) * sense + all) % all;
    if (!count || count > 3) return [];
    const list = Array.from({ length: count }, (_, k) => rim[(sense > 0 ? m.edge + 1 + k : m.edge - k + all) % all]);
    return count === 1 || list.every((p) => far(p, at) < 0.7) ? list : [];
  };
  const met = ring.map((a, i) => {
    const z = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length];
    return [beside(a, z, left(z, a)), beside(a, b, left(a, b))];
  }), out = [];
  ring.forEach((a, i) => {
    const [m, n] = met[i], [u, v] = met[(i + 1) % ring.length], b = ring[(i + 1) % ring.length];
    const own = corners(a, m, n);
    if (own.length) out.push(...own);
    else out.push((m && (!n || m.off < n.off) ? m.at : n?.at) ?? a);
    if (sense > 0) return;
    const passed = [], after = left(a, b), length = far(a, b), turned = length < 1 && !n && !u ? corners(a, m, v) : [];
    turned.forEach((p) => passed.push([0, p]));
    for (const rim of near) rim.forEach((p, k) => {
      if (!alike(after, left(p, rim[(k + 1) % rim.length])) && !alike(after, left(rim[(k + rim.length - 1) % rim.length], p))) return;
      const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / length;
      if (t > 0 && t < length && Math.abs((p[0] - a[0]) * after[0] + (p[1] - a[1]) * after[1]) < REACH) passed.push([t, p]);
    });
    out.push(...passed.sort((s, t) => s[0] - t[0]).map((s) => s[1]));
  });
  if (sense > 0) return out;
  for (let i = 0; i < out.length && out.length > 2; ) {
    const a = out[(i + out.length - 1) % out.length], b = out[i], c = out[(i + 1) % out.length], x = b[0] - a[0], z = b[1] - a[1], u = c[0] - b[0], v = c[1] - b[1];
    if (Math.hypot(x, z) < 1e-6 || Math.abs(x * v - z * u) < 1e-7 && x * u + z * v <= 0) {
      out.splice(i, 1);
      i = Math.max(0, i - 2);
    } else i++;
  }
  return out;
}
function shared(a, b, p, q) {
  const n = left(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), off = (m) => Math.abs((m[0] - a[0]) * n[0] + (m[1] - a[1]) * n[1]), at = (m) => ((m[0] - a[0]) * (b[0] - a[0]) + (m[1] - a[1]) * (b[1] - a[1])) / (l * l);
  if (off(p) > 1e-6 || off(q) > 1e-6) return null;
  const s = Math.max(0, Math.min(at(p), at(q))), t = Math.min(1, Math.max(at(p), at(q)));
  return t - s > 1e-6 ? [s, t] : null;
}
const round = (at, r, n = 56) => Array.from({ length: n }, (_, i) => [at[0] + Math.cos(i * 2 * Math.PI / n) * r, at[1] + Math.sin(i * 2 * Math.PI / n) * r]);
class Solid {
  constructor(id) {
    __publicField(this, "id", id);
    __publicField(this, "position", []);
    __publicField(this, "normal", []);
    __publicField(this, "tone", []);
    __publicField(this, "solid", true);
  }
  triangle(p, n, tone) {
    this.position.push(...p);
    this.normal.push(...n, ...n, ...n);
    this.tone.push(tone, tone, tone);
  }
  // An upright face over a→b, seen from the left of its course.
  side(a, b, low, high, tone = TONE.face) {
    const [x, z] = left(a, b), n = [x, 0, z];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-4 || high - low < 1e-4) return;
    this.triangle([a[0], low, a[1], a[0], high, a[1], b[0], high, b[1]], n, tone);
    this.triangle([a[0], low, a[1], b[0], high, b[1], b[0], low, b[1]], n, tone);
  }
  // The same between two heights whose courses differ: a wall that leans.
  lean(a, b, low, c, d, high, tone) {
    const n = new T.Vector3(c[0] - a[0], high - low, c[1] - a[1]).cross(new T.Vector3(b[0] - a[0], 0, b[1] - a[1])).normalize().toArray();
    this.triangle([a[0], low, a[1], c[0], high, c[1], d[0], high, d[1]], n, tone);
    this.triangle([a[0], low, a[1], d[0], high, d[1], b[0], low, b[1]], n, tone);
  }
  // Level pieces, seen from above or, where something bridges a pool, from below.
  level(pieces, y, tone, below = false) {
    for (const r of pieces) for (let i = 2; i < r.length; i++) {
      const m = r[below ? i - 1 : i], n = r[below ? i : i - 1];
      this.triangle([r[0][0], y, r[0][1], m[0], y, m[1], n[0], y, n[1]], [0, below ? -1 : 1, 0], tone);
    }
  }
}
function band(course, h, lining = 0) {
  const pieces = [], edges = [], last = course.length - 1;
  for (let i = 0; i < last; i++) {
    const a = course[i], b = course[i + 1], n = left(a, b), l = [shift(a, n, h), shift(b, n, h)], r = [shift(b, n, -h), shift(a, n, -h)];
    pieces.push([l[0], l[1], r[0], r[1]]);
    edges.push({ a: l[0], b: l[1] }, { a: r[0], b: r[1] });
    if (i === last - 1 && lining) {
      edges.push({ a: l[1], b: shift(b, n, h - lining) }, { a: shift(b, n, h - lining), b: shift(b, n, lining - h), cap: true }, { a: shift(b, n, lining - h), b: r[0] });
    }
    if (!i && lining) {
      edges.push({ a: r[1], b: shift(a, n, lining - h) }, { a: shift(a, n, lining - h), b: shift(a, n, h - lining), cap: true }, { a: shift(a, n, h - lining), b: l[0] });
    }
    if (!i) continue;
    const m = left(course[i - 1], a), bend = Math.atan2(m[0] * n[1] - m[1] * n[0], m[0] * n[0] + m[1] * n[1]), side = bend > 0 ? 1 : -1, steps = Math.abs(bend) > 1.2 ? 2 : 1, k = h / Math.cos(bend / 2 / steps);
    if (Math.abs(bend) < 1e-3) continue;
    const start = Math.atan2(m[1], m[0]), tip = Array.from({ length: steps }, (_, s) => {
      const at = start + bend * (s + 0.5) / steps;
      return [a[0] + Math.cos(at) * k * side, a[1] + Math.sin(at) * k * side];
    });
    const corner = [shift(a, m, h * side), ...tip, shift(a, n, h * side)];
    if (side < 0) corner.reverse();
    pieces.push(outward([a, ...corner]));
    for (let s = 1; s < corner.length; s++) edges.push({ a: corner[s - 1], b: corner[s] });
  }
  return { pieces, edges };
}
function dashes(course, width) {
  const out = [];
  let run = [course[0]];
  const lay = (r) => {
    const far = [0];
    for (let i = 1; i < r.length; i++) far.push(far[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]));
    const total = far[far.length - 1], n = Math.max(1, Math.round((total + DASH.gap) / (DASH.length + DASH.gap))), k = total / (n * DASH.length + (n - 1) * DASH.gap);
    const at = (d) => {
      let i = 1;
      while (i < r.length - 1 && far[i] < d) i++;
      return along(r[i - 1], r[i], (d - far[i - 1]) / (far[i] - far[i - 1] || 1));
    };
    for (let i = 0; i < n; i++) {
      const from = i * (DASH.length + DASH.gap) * k, to = from + DASH.length * k, part = [at(from), ...r.filter((_, j) => far[j] > from + 0.05 && far[j] < to - 0.05), at(to)];
      const normals = part.map((p, j) => {
        const m = j ? left(part[j - 1], p) : null, q = j < part.length - 1 ? left(p, part[j + 1]) : null, u = m ?? q, v = q ?? m, s = 1 + u[0] * v[0] + u[1] * v[1];
        return [(u[0] + v[0]) / s, (u[1] + v[1]) / s];
      });
      out.push(outward([...part.map((p, j) => shift(p, normals[j], width / 2)), ...part.map((p, j) => shift(p, normals[j], -width / 2)).reverse()]));
    }
  };
  for (let i = 1; i < course.length; i++) {
    run.push(course[i]);
    if (i === course.length - 1) break;
    const m = left(course[i - 1], course[i]), n = left(course[i], course[i + 1]);
    if (m[0] * n[0] + m[1] * n[1] < 0.94) {
      lay(run);
      run = [course[i]];
    }
  }
  lay(run);
  return out;
}
export function drawPlan(planId, layer, fall) {
  const source = plans[planId];
  if (!source) throw Error(`${planId} has no traced plan to draw`);
  const view = source.layers.find((l) => l.id === layer) ?? source.layers.find((l) => l.id === "remains") ?? source.layers[0];
  if (view.kind !== "observed" || source.focus || source.frame.ground != null) throw Error(`${planId}: this view has no drawn style`);
  const shown = source.elements.filter((e) => e.layers.includes(view.id) && e.kind !== "cliff-edge"), points = shown.flatMap(elementPoints), xs = points.map((p) => p[0]), zs = points.map((p) => p[1]);
  const centre = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2], c = ([x, z]) => [x - centre[0], z - centre[1]];
  const lines = [], casters = [], masonry = [], parts = /* @__PURE__ */ new Map(), pools = [];
  let straightened = 0, walls = 0;
  const part = (id) => {
    let p = parts.get(id);
    if (!p) parts.set(id, p = new Solid(id));
    return p;
  };
  const line = (a, b, y, weight, lies, pitch, face = CUT, top = y) => {
    if (Math.hypot(b[0] - a[0], b[1] - a[1], top - y) > 1e-3) lines.push(a[0], y, a[1], b[0], top, b[1], weight, lies, pitch, face);
  };
  const loop = (r, y, weight, lies, pitch) => r.forEach((p, i) => line(p, r[(i + 1) % r.length], y, weight, lies, pitch));
  const pointsOf = (e) => (e.geometry.type === "polygon" || e.geometry.type === "polyline" ? e.geometry.points : []).map(c);
  const of = (...kinds) => shown.filter((e) => kinds.includes(e.kind));
  const basins = of("pool", "cistern").map((e) => {
    const g = e.geometry, rim = g.type === "point" ? round(c(g.at), g.radius ?? 1) : g.type === "polygon" ? outward(pointsOf(e)) : null;
    if (!rim) throw Error(`${e.id} cannot be drawn`);
    pools.push(rim);
    return {
      id: e.id,
      rim,
      bounded: e.lineStyle === "filled",
      kerb: grown(rim, KERB.width),
      floor: g.type === "point" ? round(c(g.at), (g.radius ?? 1) * 0.78) : rim,
      depth: e.height?.value ?? TRACED_HEIGHTS.depth,
      zone: hull([...rim, ...rim.map(([x, z]) => [x - fall[0] * CUT, z - fall[1] * CUT])]),
      walled: rim.map(() => [])
    };
  });
  const beside = (r, room) => basins.filter((b) => b.bounded && within([0, 1].map((k) => b.rim.reduce((sum, p) => sum + p[k] / b.rim.length, 0)), [r]) === room).map((b) => b.rim);
  const drop = (pieces) => basins.reduce((d, b) => b.depth + 0.1 > d && pieces.some((r) => common(r, b.zone).length) ? b.depth + 0.1 : d, 0.1);
  const channels = of("channel").map((e) => {
    if (e.geometry.type !== "polyline") throw Error(`${e.id} cannot be drawn`);
    return { id: e.id, course: pointsOf(e), h: (e.geometry.width ?? 0.4) / 2 };
  });
  const distance = (p, course) => Math.min(...course.slice(1).map((b, i) => {
    const a = course[i], x = b[0] - a[0], z = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * z) / (x * x + z * z)));
    return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - z * t);
  }));
  for (const k of channels) for (const end of [0, 1]) {
    const course = k.course, tip = end ? course[course.length - 1] : course[0], before = end ? course[course.length - 2] : course[1], n = left(before, tip);
    for (const other of channels) if (other !== k) {
      const d = distance(tip, other.course);
      if (d > other.h + CHANNEL.lining + 0.05 || d < other.h) continue;
      for (let by = 0.05; by <= 0.6; by += 0.05) {
        const p = [tip[0] - n[1] * by, tip[1] + n[0] * by];
        if (distance(p, other.course) < other.h - 0.02) {
          if (end) course[course.length - 1] = p;
          else course[0] = p;
          break;
        }
      }
    }
  }
  const bands = channels.map((k) => ({ ...k, outer: band(k.course, k.h + CHANNEL.lining, CHANNEL.lining), inner: band(k.course, k.h) })), beds = bands.flatMap((b) => b.inner.pieces), bodies = bands.flatMap((b) => b.outer.pieces);
  const less = (pieces, by) => pieces.flatMap((p) => {
    let kept = [p];
    for (const r of by) if (!apart(p, r)) kept = kept.flatMap((k) => without(k, r));
    return kept;
  });
  const slim = (r) => grown(r, -2e-3), slimBeds = beds.map(slim), slimBodies = bodies.map(slim);
  const open = (e, pieces) => {
    const taken = [];
    for (const r of pieces) if (!clear(e.a, e.b, r)) taken.push(...spans(e.a, e.b, [r]));
    return rest(taken).map(([s, t]) => [along(e.a, e.b, s), along(e.a, e.b, t)]);
  };
  bands.forEach((b, index) => {
    const solid = part(b.id), earlier = bands.slice(0, index);
    solid.level(less(b.inner.pieces, earlier.flatMap((k) => k.inner.pieces)), CHANNEL.bed, TONE.plaster);
    const sides = less(b.outer.pieces, beds);
    solid.level(less(sides, earlier.flatMap((k) => k.outer.pieces)), CHANNEL.side, TONE.top);
    for (const r of [...sides, ...joints(sides)]) casters.push({ rings: [r], low: 0, high: CHANNEL.side, drop: drop([r]) });
    for (const { rim } of basins) if (b.outer.pieces.some((r) => !apart(r, rim))) for (const t of fill([rim])) solid.level(b.outer.pieces.map((r) => common(r, t)).filter((r) => r.length), 0, TONE.face, true);
    for (const e of b.outer.edges) for (const [p, q] of open(e, slimBodies)) {
      const high = e.cap ? CHANNEL.bed : CHANNEL.side;
      solid.side(p, q, 0, high);
      line(p, q, 0, 0.8, FOOT, 0.8, high);
    }
    for (const e of b.inner.edges) for (const [p, q] of open(e, slimBeds)) {
      solid.side(q, p, CHANNEL.bed, CHANNEL.side);
      line(q, p, CHANNEL.bed, 0.6, FOOT, 0.5, CHANNEL.side - CHANNEL.bed);
    }
  });
  for (const e of of("wall")) {
    const g = e.geometry, solid = part(e.id);
    if (g.type === "raster") {
      const { walls: found, moved } = outlineRaster(decodeRaster(g), g.cols, g.rows);
      straightened = Math.max(straightened, moved * g.cell);
      walls += found.length;
      for (const w of found) {
        const rings = [w.outer, ...w.holes].map((r, i) => {
          const ring = r.map(([x, y]) => c([g.origin[0] + x * g.cell, g.origin[1] + y * g.cell]));
          return fitted(ring, beside(ring, i > 0), -1);
        }).filter((r) => r.length > 2), top = fill(rings), edges = [];
        masonry.push(rings);
        casters.push({ rings, low: 0, high: CUT, drop: drop(top) });
        for (const r of rings) {
          const edge = [];
          edges.push(edge);
          r.forEach((p, i) => {
            const q = r[(i + 1) % r.length], taken = [];
            for (const b of basins) if (!clear(p, q, b.kerb)) b.rim.forEach((m, k) => {
              const n = b.rim[(k + 1) % b.rim.length], at = shared(m, n, p, q), own = at && shared(p, q, m, n);
              if (!at || !own) return;
              b.walled[k].push(at);
              taken.push(own);
              const u = along(p, q, own[0]), v = along(p, q, own[1]);
              solid.side(u, v, 0, CUT);
              line(u, v, 0, 0.8, SEAM, 1.3);
            });
            for (const b of basins) for (const [m, n] of rest(taken)) for (const [i2, j] of spans(along(p, q, m), along(p, q, n), [b.rim])) {
              const s = m + (n - m) * i2, t = m + (n - m) * j, u = along(p, q, s), v = along(p, q, t);
              solid.side(u, v, -b.depth, CUT);
              line(u, v, -b.depth, 0.6, FOOT, 1);
              taken.push([s, t]);
            }
            const free = rest(taken);
            for (const [s, t] of free) {
              const m = along(p, q, s), n = along(p, q, t);
              solid.side(m, n, 0, CUT);
              line(m, n, 0, 1, FOOT, 1.3);
            }
            for (const b of slimBeds) for (const [s, t] of spans(p, q, [b])) line(along(p, q, s), along(p, q, t), CHANNEL.bed, 0.8, FOOT, 1.3, CUT - CHANNEL.bed);
            edge.push(p, ...[...taken, ...free].map((s) => s[0]).sort((s, t) => s - t).filter((s) => s > 1e-5).map((s) => along(p, q, s)));
          });
        }
        solid.level(fill(edges), CUT, TONE.top);
      }
    } else if (e.lineStyle === "dashed" && g.type === "polyline") {
      solid.solid = false;
      for (const r of dashes(pointsOf(e), g.width ?? 0.6)) {
        solid.level(fill([r]), DASH.lift, TONE.dash);
        loop(r, DASH.lift, 0.75, MARK, 0.6);
      }
    } else throw Error(`${e.id} cannot be drawn`);
  }
  for (const { id, rim, kerb, floor, depth, walled } of basins) {
    const solid = part(id), stones = [];
    rim.forEach((a, i) => {
      const j = (i + 1) % rim.length, b = rim[j], n = left(a, b);
      if (floor === rim) {
        solid.side(b, a, -depth, 0, TONE.plaster);
        line(a, a, -depth, 0.55, EDGE, 1.2, 0, 0);
      } else solid.lean(floor[j], floor[i], -depth, b, a, 0, TONE.plaster);
      const sunny = n[0] * fall[0] + n[1] * fall[1] < 0, back = (p, by) => [p[0] - fall[0] * by, p[1] - fall[1] * by];
      if (sunny) casters.push({ rings: [grown(outward([back(a, SET), back(b, SET), back(b, depth + 1), back(a, depth + 1)]), 1e-3)], low: SET - 0.03, high: SET - 4e-3, drop: depth + 0.1 });
      for (const [s0, t0] of rest(walled[i])) for (const [k, l] of rest(masonry.flatMap((w) => spans(along(a, b, s0), along(a, b, t0), w)))) {
        const s = s0 + (t0 - s0) * k, t = s0 + (t0 - s0) * l;
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) * (t - s) < 0.35 && floor === rim) continue;
        const p = along(a, b, s), q = along(a, b, t), u = s ? shift(p, n, KERB.width) : kerb[i], v = t < 1 ? shift(q, n, KERB.width) : kerb[j], stone = outward([p, q, v, u]);
        solid.side(u, v, 0, KERB.height);
        solid.side(q, p, 0, KERB.height, TONE.plaster);
        if (s) solid.side(p, u, 0, KERB.height);
        if (t < 1) solid.side(v, q, 0, KERB.height);
        solid.level([stone], KERB.height, TONE.rim);
        line(p, q, KERB.height, 0.85, EDGE, 1.6);
        line(u, v, 0, 0.6, FOOT, 1, KERB.height);
        stones.push(stone);
        const by = grown(stone, 0.01);
        for (const w of masonry) if (!apart(w[0], by)) for (const r of w) r.forEach((m, x) => {
          const o = r[(x + 1) % r.length];
          for (const [f, g] of spans(m, o, [by])) line(along(m, o, f), along(m, o, g), KERB.height, 0.8, FOOT, 1.3, CUT - KERB.height);
        });
      }
    });
    for (const r of [...stones, ...joints(stones)]) casters.push({ rings: [r], low: 0, high: KERB.height, drop: drop([r]) });
    solid.level(fill([floor]), -depth, TONE.plaster);
    [...floor].reverse().forEach((p, i, r) => line(p, r[(i + 1) % r.length], -depth, 0.6, FOOT, 1));
  }
  for (const e of of("steps")) {
    const ring = fitted(outward(pointsOf(e)), pools, 1), solid = part(e.id), count = e.steps?.count ?? 0;
    if (ring.length !== 4 || count < 1) throw Error(`${e.id} cannot be drawn`);
    const way = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[e.steps?.down ?? "n"], facing = ring.map((p2, i) => {
      const n = left(p2, ring[(i + 1) % 4]);
      return n[0] * way[0] + n[1] * way[1];
    }), k = facing.indexOf(Math.max(...facing));
    const [a, b, q, p] = [0, 1, 2, 3].map((i) => ring[(k + i) % 4]), middle = along(along(a, b, 0.5), along(p, q, 0.5), 0.5), basin = basins.find((b2) => within(middle, [b2.rim]));
    if (!basin) {
      solid.solid = false;
      solid.level(fill([ring]), DASH.lift, TONE.plaster);
      loop(ring, DASH.lift, 0.8, MARK, 0.8);
      for (let i = 1; i < count; i++) line(along(a, p, i / count), along(b, q, i / count), DASH.lift, 0.7, MARK, 0.6);
      continue;
    }
    const rise = basin.depth / count;
    for (let i = 0; i < count; i++) {
      const y = -basin.depth + (i + 1) * rise, step = [along(a, p, i / count), along(b, q, i / count), along(b, q, (i + 1) / count), along(a, p, (i + 1) / count)];
      solid.level([step], y, TONE.tread);
      solid.side(step[0], step[1], y - rise, y);
      solid.side(step[1], step[2], -basin.depth, y);
      solid.side(step[3], step[0], -basin.depth, y);
      if (i === count - 1) solid.side(step[2], step[3], -basin.depth, y);
      line(step[0], step[1], y, 0.7, EDGE, Math.hypot(step[3][0] - step[0][0], step[3][1] - step[0][1]));
      casters.push({ rings: [step], low: Math.max(-basin.depth, y - rise * 1.02), high: y - 2e-3, drop: Math.min(basin.depth + 0.1, rise * 2.2 - y) });
    }
  }
  for (const e of of("platform")) {
    const r = pointsOf(e);
    if (e.geometry.type === "polygon") {
      const solid = part(e.id);
      solid.solid = false;
      solid.level(fill([outward(r)]), DASH.lift, TONE.plaster);
      loop(outward(r), DASH.lift, 0.85, MARK, 1);
    } else for (let i = 1; i < r.length; i++) line(r[i - 1], r[i], DASH.lift, 1, MARK, 1.3);
  }
  const known = ["pool", "cistern", "channel", "wall", "steps", "platform"], unknown = shown.find((e) => !known.includes(e.kind));
  if (unknown) throw Error(`${unknown.id} cannot be drawn`);
  return { parts: [...parts.values()].filter((p) => p.position.length), lines, casters, pools, centre, straightened, walls };
}

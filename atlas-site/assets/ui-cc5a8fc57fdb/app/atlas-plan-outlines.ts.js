/* atlas-plan-outlines.ts */
const LINE_COST = 1.6;
const NEAR = 0.76;
const FAR = 1;
const SMALL = 10;
const NECK = 0.3;
export function outlineRaster(mask, cols, rows) {
  const { edges, shared } = traceEdges(mask, cols, rows);
  const all = edges.map((points) => ({ points, room: new Float64Array(points.length).fill(FAR), area: area(points), exact: points.length < SMALL, from: -1, ring: [], off: [] }));
  for (let pass = 0, changed = all.map((_, i) => i); changed.length && pass < 50; pass++) {
    for (const i of changed) {
      straighten(all[i], shared);
      ease(all[i]);
    }
    const wrong = [...crossings(all.map((e) => e.ring)), ...all.flatMap((e, i) => e.off.filter((o) => o[2] > FAR + 1e-6).map((o) => [i, o[0], o[1]]))], room = Math.max(0, 0.8 - pass * 0.2);
    changed = [...new Set(wrong.map((w) => w[0]))];
    for (const [i, x, y] of wrong) {
      const e = all[i];
      e.points.forEach((p, k) => {
        if (Math.hypot(p[0] - x, p[1] - y) < 3) e.room[k] = Math.min(e.room[k], room);
      });
      if (room < 0.5) e.arc = null;
      if (pass > 5) e.exact = true;
    }
  }
  const outer = all.filter((e) => e.area > 0), walls = outer.map((e) => ({ outer: e.ring, holes: [] }));
  for (const e of all) if (e.area < 0) {
    const [a, b] = e.points, x = (a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.25, y = (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.25;
    let home = -1;
    outer.forEach((o, i) => {
      if ((home < 0 || o.area < outer[home].area) && inside(x, y, o.points)) home = i;
    });
    if (home >= 0) walls[home].holes.push(e.ring);
  }
  return { walls, moved: Math.max(0, ...all.flatMap((e) => e.off.map((o) => o[2]))) };
}
const STEP = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export function traceEdges(mask, cols, rows) {
  const wide = cols + 1, sides = new Uint8Array(wide * (rows + 1)), used = new Uint8Array(sides.length), edges = [], shared = /* @__PURE__ */ new Set();
  for (let r = 0, n = 0; r < rows; r++) for (let c = 0; c < cols; c++, n++) if (mask[n]) {
    const v = r * wide + c;
    if (!r || !mask[n - cols]) sides[v] |= 1;
    if (c === cols - 1 || !mask[n + 1]) sides[v + 1] |= 2;
    if (r === rows - 1 || !mask[n + cols]) sides[v + wide + 1] |= 4;
    if (!c || !mask[n - 1]) sides[v + wide] |= 8;
  }
  for (let n = 0; n < sides.length; n++) for (let first = 0; first < 4; first++) if (sides[n] & ~used[n] & 1 << first) {
    const edge = [];
    let v = n, d = first;
    do {
      const p = [v % wide, Math.floor(v / wide)];
      edge.push(p);
      used[v] |= 1 << d;
      if (sides[v] & sides[v] - 1) shared.add(p);
      v += STEP[d][0] + STEP[d][1] * wide;
      d = sides[v] & 1 << (d + 3 & 3) ? d + 3 & 3 : sides[v] & 1 << d ? d : d + 1 & 3;
    } while (!(used[v] & 1 << d));
    edges.push(edge);
  }
  return { edges, shared };
}
const cross = (ax, ay, bx, by) => ax * by - ay * bx;
const area = (p) => {
  let s = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += cross(p[j][0], p[j][1], p[i][0], p[i][1]);
  return s / 2;
};
const turnAt = (p, i) => {
  const n = p.length, a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
  return cross(b[0] - a[0], b[1] - a[1], c[0] - b[0], c[1] - b[1]);
};
function inside(x, y, p) {
  let odd = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) odd = !odd;
  return odd;
}
function straighten(e, shared) {
  const { points: edge, room } = e, n = edge.length;
  if (e.exact) {
    e.ring = edge.flatMap((p, i) => turnAt(edge, i) === 0 ? [] : shared.has(p) ? cutCorner(p, edge[(i + n - 1) % n], edge[(i + 1) % n]) : [p]);
    return;
  }
  let again = e.from >= 0;
  if (!again) {
    let mx = 0, my = 0, most = -1;
    for (const p of edge) {
      mx += p[0] / n;
      my += p[1] / n;
    }
    edge.forEach((p, i) => {
      const d = (p[0] - mx) * (p[0] - mx) + (p[1] - my) * (p[1] - my);
      if (d > most && turnAt(edge, i) !== 0) {
        most = d;
        e.from = i;
      }
    });
  }
  for (; ; again = true) {
    const from = e.arc ? (e.arc.from + e.arc.count) % n : e.from, end = n - (e.arc?.count ?? 0), turned = (a) => Array.from(a, (_, i) => a[(i + from) % n]);
    const ring = turned(edge), keep = turned(room), sums = sumsOf(ring), cut = end ? cutEdge(ring, keep, sums, end) : [];
    const lines = cut.map((a, i) => {
      const b = cut[i + 1] ?? end, l = fit(ring, sums, a, b), by = shift(ring, keep, l, a, b) ?? 0;
      l.x -= l.dy * by;
      l.y += l.dx * by;
      return l;
    });
    if (e.arc === void 0) {
      const sharp = lines.map((l, i) => {
        const k = lines[(i || lines.length) - 1];
        return Math.abs(cross(k.dx, k.dy, l.dx, l.dy)) * Math.min(k.length, l.length, 4);
      }), best = sharp.indexOf(Math.max(...sharp));
      if (!again && sharp[0] < Math.min(2, sharp[best])) {
        e.from = (from + cut[best]) % n;
        continue;
      }
      e.arc = roundWall(ring, cut, lines);
      if (e.arc) {
        e.arc.from = (e.arc.from + from) % n;
        continue;
      }
    }
    squareUp(lines, !e.arc);
    e.ring = meet(ring, cut, lines, shared, e.arc ?? null, end);
    return;
  }
}
const cutCorner = (p, a, b) => [a, b].map((q) => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [p[0] + (q[0] - p[0]) / d * NECK, p[1] + (q[1] - p[1]) / d * NECK];
});
function sumsOf(ring) {
  const n = ring.length, make = () => new Float64Array(n + 1), s = { x: make(), y: make(), xx: make(), xy: make(), yy: make() }, [ox, oy] = ring[0];
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], x = (a[0] + b[0]) / 2 - ox, y = (a[1] + b[1]) / 2 - oy;
    s.x[i + 1] = s.x[i] + x;
    s.y[i + 1] = s.y[i] + y;
    s.xx[i + 1] = s.xx[i] + x * x;
    s.xy[i + 1] = s.xy[i] + x * y;
    s.yy[i + 1] = s.yy[i] + y * y;
  }
  return s;
}
function strain(s, a, b) {
  const n = b - a, mx = (s.x[b] - s.x[a]) / n, my = (s.y[b] - s.y[a]) / n, xx = s.xx[b] - s.xx[a] - n * mx * mx, xy = s.xy[b] - s.xy[a] - n * mx * my, yy = s.yy[b] - s.yy[a] - n * my * my;
  return Math.max(0, (xx + yy) / 2 - Math.sqrt((xx - yy) * (xx - yy) / 4 + xy * xy));
}
function fit(ring, s, a, b) {
  const n = b - a, mx = (s.x[b] - s.x[a]) / n, my = (s.y[b] - s.y[a]) / n, xx = s.xx[b] - s.xx[a] - n * mx * mx, xy = s.xy[b] - s.xy[a] - n * mx * my, yy = s.yy[b] - s.yy[a] - n * my * my;
  const p = ring[a], q = ring[b % ring.length], length = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  let dx = (q[0] - p[0]) / length, dy = (q[1] - p[1]) / length;
  if (Math.hypot(xx - yy, xy) > 1e-9) {
    const t = Math.atan2(2 * xy, xx - yy) / 2, ux = Math.cos(t), uy = Math.sin(t), way = ux * dx + uy * dy < 0 ? -1 : 1;
    dx = ux * way;
    dy = uy * way;
  }
  return { x: mx + ring[0][0], y: my + ring[0][1], dx, dy, length };
}
function shift(ring, room, l, a, b) {
  const limit = NEAR + (FAR - NEAR) * Math.min(1, Math.max(0, (b - a - 12) / 28));
  let low = -Infinity, high = Infinity;
  for (let i = a; i <= b; i++) {
    const p = ring[i % ring.length], d = cross(l.dx, l.dy, p[0] - l.x, p[1] - l.y), near = i === a || i === b ? FAR : Math.min(limit, room[i]);
    if (d - near > low) low = d - near;
    if (d + near < high) high = d + near;
    if (low > high) return null;
  }
  return Math.max(low, Math.min(high, 0));
}
function cutEdge(ring, room, s, end) {
  const at = [0];
  for (let i = 1; i < end; i++) if (turnAt(ring, i) !== 0) at.push(i);
  at.push(end);
  const best = new Float64Array(at.length), back = new Int32Array(at.length), total = new Float64Array(at.length);
  for (let j = 1; j < at.length; j++) {
    let first = j;
    for (let i = j - 1; i >= 0; i--) {
      const n = at[j] - at[i], e = strain(s, at[i], at[j]);
      if (e > n * FAR * FAR) break;
      total[i] = best[i] + LINE_COST + e;
      first = i;
    }
    for (let tries = j - first; tries > 0; tries--) {
      let k = first;
      for (let i = first + 1; i < j; i++) if (total[i] < total[k]) k = i;
      if (k === j - 1 || shift(ring, room, fit(ring, s, at[k], at[j]), at[k], at[j]) !== null) {
        best[j] = total[k];
        back[j] = k;
        break;
      }
      total[k] = Infinity;
    }
  }
  const cut = [];
  for (let j = at.length - 1; j > 0; j = back[j]) cut.unshift(at[back[j]]);
  return cut;
}
function squareUp(lines, closed) {
  const n = lines.length, done = /* @__PURE__ */ new Set(), order = lines.map((_, i) => i).sort((a, b) => lines[b].length - lines[a].length);
  for (const i of order) {
    const l = lines[i], room = Math.min(0.45, 1.1 / Math.max(l.length, 1));
    let turn = room;
    for (const step of [-1, 1, -2, 2]) {
      const at = (i + step + 2 * n) % n, o = lines[at];
      if (!done.has(at) || !closed && (i + step < 0 || i + step >= n)) continue;
      const [ux, uy] = step % 2 ? [-o.dy, o.dx] : [o.dx, o.dy], along = l.dx * ux + l.dy * uy, a = Math.asin(Math.max(-1, Math.min(1, cross(l.dx, l.dy, ux, uy) * Math.sign(along || 1))));
      if (Math.abs(along) > 0.8 && Math.abs(a) < Math.abs(turn)) turn = a;
    }
    if (turn !== room) {
      const c = Math.cos(turn), s = Math.sin(turn);
      [l.dx, l.dy] = [l.dx * c - l.dy * s, l.dx * s + l.dy * c];
    }
    done.add(i);
  }
}
function roundWall(ring, cut, lines) {
  const n = lines.length, m = ring.length, turn = lines.map((l, i) => {
    const o = lines[(i + 1) % n];
    return Math.atan2(cross(l.dx, l.dy, o.dx, o.dy), l.dx * o.dx + l.dy * o.dy);
  });
  let found = null;
  for (let first = 0; first < n; first++) for (const way of [1, -1]) {
    let count = 1, sum = 0;
    while (count < n) {
      const t = turn[(first + count - 1) % n] * way;
      if (t < 0.12 || t > 1.2) break;
      sum += t;
      count++;
    }
    if (sum < 4) continue;
    const from = cut[first], size = (cut[(first + count) % n] - from + m - 1) % m + 1, at = (i) => ring[(i % m + m) % m];
    let mx = 0, my = 0;
    for (let i = 0; i <= size; i++) {
      mx += at(from + i)[0] / (size + 1);
      my += at(from + i)[1] / (size + 1);
    }
    let uu = 0, uv = 0, vv = 0, ux = 0, vx = 0;
    for (let i = 0; i <= size; i++) {
      const u = at(from + i)[0] - mx, v = at(from + i)[1] - my, w = u * u + v * v;
      uu += u * u;
      uv += u * v;
      vv += v * v;
      ux += u * w;
      vx += v * w;
    }
    const det = 2 * (uu * vv - uv * uv);
    if (Math.abs(det) < 1e-6) continue;
    const cx = (ux * vv - vx * uv) / det, cy = (vx * uu - ux * uv) / det, r = Math.sqrt(cx * cx + cy * cy + (uu + vv) / (size + 1)), x = mx + cx, y = my + cy;
    const on = (i) => {
      const p = at(i);
      return Math.abs(Math.sqrt((p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y)) - r) <= FAR;
    };
    let a = from, b = from + size;
    for (let i = a; i <= b; i++) if (!on(i)) {
      a = Infinity;
      break;
    }
    if (a > b || r < 2.5) continue;
    while (b - a < m && on(b + 1)) b++;
    while (b - a < m && on(a - 1)) a--;
    if (b - a > (found?.count ?? 0)) found = { x, y, r, way, from: (a + m) % m, count: Math.min(m, b - a) };
  }
  return found;
}
function meet(ring, cut, lines, shared, arc, end) {
  const on = (l, p) => {
    const t = (p[0] - l.x) * l.dx + (p[1] - l.y) * l.dy;
    return [l.x + l.dx * t, l.y + l.dy * t];
  }, apart2 = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]) > 0.3;
  const n = lines.length, out = [];
  lines.forEach((l, i) => {
    const p = ring[cut[i]], b = on(l, p);
    if (arc && !i) {
      out.push(b);
      return;
    }
    const k = lines[(i || n) - 1], s = cross(k.dx, k.dy, l.dx, l.dy), a = on(k, p);
    if (Math.abs(s) > 0.2) {
      const t = cross(l.x - k.x, l.y - k.y, l.dx, l.dy) / s, x = [k.x + k.dx * t, k.y + k.dy * t], off = Math.hypot(x[0] - p[0], x[1] - p[1]);
      if (shared.has(p) && off < NECK) {
        out.push(...cutCorner(x, [x[0] - k.dx, x[1] - k.dy], [x[0] + l.dx, x[1] + l.dy]));
        return;
      }
      if (off <= 1.6) {
        const pull = Math.min(1, FAR / (off || 1));
        out.push([p[0] + (x[0] - p[0]) * pull, p[1] + (x[1] - p[1]) * pull]);
        return;
      }
    }
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5) out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    else out.push(a, b);
  });
  if (arc) {
    const turn = (q) => Math.atan2(q[1] - arc.y, q[0] - arc.x), from = turn(ring[end % ring.length]), whole = !n;
    let sweep = 2 * Math.PI;
    if (!whole) {
      sweep = (turn(ring[0]) - from) * arc.way;
      while (sweep <= 0) sweep += 2 * Math.PI;
      out.push(on(lines[n - 1], ring[end]));
    }
    const parts = Math.ceil(sweep / (2 * Math.acos(1 - 0.03 / arc.r)));
    for (let k = 0; k < parts + (whole ? 0 : 1); k++) {
      const t = from + arc.way * sweep * k / parts;
      out.push([arc.x + arc.r * Math.cos(t), arc.y + arc.r * Math.sin(t)]);
    }
    return out.filter((p, i) => whole || i !== 0 && i !== out.length - parts - 2 || apart2(p, out[(i + out.length + (i ? 1 : -1)) % out.length]));
  }
  return out;
}
function ease(e) {
  for (let k = 0; k < 4; k++) {
    e.off = apart(e.points, e.ring);
    const far = e.off.filter((o) => o[2] > FAR);
    if (!far.length || e.exact) return;
    for (const [x, y, d, corner] of far) {
      let best = -1, least = 2.4;
      e.ring.forEach((p2, i) => {
        const w2 = Math.hypot(p2[0] - x, p2[1] - y);
        if (w2 < least) {
          least = w2;
          best = i;
        }
      });
      if (best < 0) continue;
      const p = e.ring[best];
      let to = [x, y];
      if (corner) {
        let near = Infinity;
        for (const q of e.points) {
          const w2 = Math.hypot(q[0] - x, q[1] - y);
          if (w2 < near) {
            near = w2;
            to = q;
          }
        }
      }
      const w = Math.hypot(to[0] - p[0], to[1] - p[1]) || 1, by = Math.min(1, (d - FAR + 0.03) * 1.3 / w);
      e.ring[best] = [p[0] + (to[0] - p[0]) * by, p[1] + (to[1] - p[1]) * by];
    }
  }
  e.off = apart(e.points, e.ring);
}
const distance = (p, a, b) => {
  const x = b[0] - a[0], y = b[1] - a[1], u = p[0] - a[0], v = p[1] - a[1], t = Math.max(0, Math.min(1, (u * x + v * y) / (x * x + y * y || 1))), dx = u - x * t, dy = v - y * t;
  return Math.sqrt(dx * dx + dy * dy);
};
function apart(edge, ring) {
  const off = [], n = ring.length, note = (p, d, line) => {
    if (d > 0.9 || d > (off[0]?.[2] ?? 0)) off.unshift([p[0], p[1], d, line]);
  };
  let last = 0;
  for (const p of edge) {
    let d = Infinity, best = last;
    for (let k = -1; k < n && (k < 3 || d > 0.9); k++) {
      const i = (last + k + n) % n, e = distance(p, ring[i], ring[(i + 1) % n]);
      if (e < d) {
        d = e;
        best = i;
      }
    }
    last = best;
    note(p, d, false);
  }
  last = 0;
  for (let i = 0; i < n; i++) for (const x of [ring[i], [(ring[i][0] + ring[(i + 1) % n][0]) / 2, (ring[i][1] + ring[(i + 1) % n][1]) / 2]]) {
    let d = Infinity, best = last;
    for (let k = 0; k < edge.length; ) {
      const j = (last + k) % edge.length, e = distance(x, edge[j], edge[(j + 1) % edge.length]);
      if (e < d) {
        d = e;
        best = j;
      }
      k += Math.max(1, Math.floor(e - d));
    }
    last = best;
    note(x, d, true);
  }
  return off;
}
function crossings(rings) {
  const sides = [], met = [];
  rings.forEach((r, ring) => r.forEach((a, at) => {
    const b = r[(at + 1) % r.length];
    sides.push({ ring, at, count: r.length, a, b, left: Math.min(a[0], b[0]), right: Math.max(a[0], b[0]) });
  }));
  sides.sort((p, q) => p.left - q.left);
  for (let i = 0; i < sides.length; i++) for (let j = i + 1; j < sides.length && sides[j].left <= sides[i].right; j++) {
    const p = sides[i], q = sides[j];
    if (p.ring === q.ring && ((p.at + 1) % p.count === q.at || (q.at + 1) % q.count === p.at)) continue;
    if (Math.max(p.a[1], p.b[1]) < Math.min(q.a[1], q.b[1]) || Math.max(q.a[1], q.b[1]) < Math.min(p.a[1], p.b[1])) continue;
    const side = (a, b, c) => cross(b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]), u = side(p.a, p.b, q.a), v = side(p.a, p.b, q.b);
    if (u * v > 0 || side(q.a, q.b, p.a) * side(q.a, q.b, p.b) > 0) continue;
    const t = u === v ? 0.5 : u / (u - v), x = q.a[0] + (q.b[0] - q.a[0]) * t, y = q.a[1] + (q.b[1] - q.a[1]) * t;
    met.push([p.ring, x, y], [q.ring, x, y]);
  }
  return met;
}

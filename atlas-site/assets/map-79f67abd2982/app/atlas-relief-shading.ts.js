// North at row zero. Work only inside this modern elevation patch. The map
// image and the 3D soil share a 2400 m frame, including transparent margins.
export const span = 2400,
  size = 640;
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
export function shadeGround({
  size: n,
  extent,
  elevations: h
}) {
  const pixels = new Uint8ClampedArray(size * size * 4);
  const step = extent / (n - 1),
    edge = extent < 1000 ? 95 : 145;
  const light = new Float32Array(n * n),
    slope = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i;
    const w = i ? 1 : 0,
      e = i < n - 1 ? 1 : 0,
      a = j ? 1 : 0,
      b = j < n - 1 ? 1 : 0;
    const dx = (h[k + e] - h[k - w]) / ((e + w) * step),
      dz = (h[k + b * n] - h[k - a * n]) / ((a + b) * step);
    const q = dx * dx + dz * dz;
    light[k] = (.64 * dx + .46 * dz + .615) / Math.sqrt(1 + q);
    slope[k] = Math.sqrt(q);
  }
  const interpolate = (values, k, u, v) => (1 - v) * ((1 - u) * values[k] + u * values[k + 1]) + v * ((1 - u) * values[k + n] + u * values[k + n + 1]);
  for (let y = 0, p = 0; y < size; y++) for (let x = 0; x < size; x++, p += 4) {
    const east = ((x + .5) / size - .5) * span,
      south = ((y + .5) / size - .5) * span;
    const inside = extent / 2 - Math.max(Math.abs(east), Math.abs(south));
    if (inside <= 0) continue;
    const col = (east + extent / 2) / step,
      row = (south + extent / 2) / step;
    const i = Math.floor(col),
      j = Math.floor(row),
      k = j * n + i,
      u = col - i,
      v = row - j;
    const z = interpolate(h, k, u, v);
    const sun = Math.max(-.81, Math.min(.48, (interpolate(light, k, u, v) - .592) * 1.52));
    const hills = smooth((z + 410) / 535),
      upland = smooth((z - 100) / 800),
      low = smooth((-z - 403) / 25);
    const contour = Math.round(z / 20),
      width = Math.min(4.2, .55 * step * interpolate(slope, k, u, v));
    const ink = width > .01 ? Math.max(0, 1 - Math.abs(z - contour * 20) / width) * (contour % 5 === 0 ? 32 : 18) * .66 : 0;
    pixels[p] = 238 - 21 * hills - 37 * upland + 98 * sun - 130 * low - ink;
    pixels[p + 1] = 214 - 38 * hills - 9 * upland + 91 * sun - 57 * low - ink;
    pixels[p + 2] = 172 - 46 * hills - 3 * upland + 73 * sun - 13 * low - ink;
    pixels[p + 3] = 255 * smooth(inside / edge);
  }
  return pixels;
}

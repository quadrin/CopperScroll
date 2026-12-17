// Modern shaded relief for close zooms. Each output tile samples the same
// pixel-centred Terrarium grid. Two extra samples on each side let cubic
// interpolation and the slope calculation cross source tile edges.
export const side = 512,
  demLevel = 13,
  border = 2;
const limit = v => Math.max(0, Math.min(1, v));
const smooth = v => {
  const t = limit(v);
  return t * t * (3 - 2 * t);
};

// Cubic B-spline value and first derivative in source-sample units.
function curve(a, b, c, d, t) {
  return (a + 4 * b + c + t * (3 * (c - a) + t * (3 * (a - 2 * b + c) + t * (d - a + 3 * (b - c))))) / 6;
}
function tangent(a, b, c, d, t) {
  return (c - a) * .5 + t * (a - 2 * b + c + t * .5 * (d - a + 3 * (b - c)));
}

// Coordinate-stable mineral grain. It affects only reflected light, never
// heights, contour positions, markers, measured geometry or the walk mesh.
function grain(x, y) {
  let k = Math.imul(x, 0x9e3779b1) ^ Math.imul(y, 0x5f356495);
  k = Math.imul(k ^ k >>> 16, 0x7feb352d);
  k = Math.imul(k ^ k >>> 15, 0x846ca68b);
  return ((k ^ k >>> 16) >>> 0) / 4294967296 - .5;
}
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = smooth(x - i),
    v = smooth(y - j);
  return (1 - v) * ((1 - u) * grain(i, j) + u * grain(i + 1, j)) + v * ((1 - u) * grain(i, j + 1) + u * grain(i + 1, j + 1));
}

// Light a non-repeating, mottled texture independently of the elevation
// field. A one-pixel apron keeps the lighting continuous across tiles.
function material(x0, y0, step) {
  const n = side + 2,
    field = new Float32Array(n * n);
  const freq = .55 / step;
  for (let y = -1, k = 0; y <= side; y++) for (let x = -1; x <= side; x++, k++) {
    const u = (x0 + x + .5) * step,
      v = (y0 + y + .5) * step;
    const a = noise(4 * u - 2 * v, 2 * u + 4 * v);
    const b = noise(17 * u + 7 * v - 1.2 * a, 17 * v - 7 * u + .7 * a);
    const c = noise(freq * (u * .64 + v * .78), freq * (v * .64 - u * .78));
    field[k] = Math.min(.39, Math.abs(a + .33 * b)) + .42 * Math.abs(b + .28 * c) + .24 * c;
  }
  return field;
}
export function drawRelief(tileX, tileY, z, dem, density) {
  const span = side / 2 ** (z - demLevel),
    n = span + 2 * border,
    step = span / side;
  // Source grid and output pitch are both locally scaled Web Mercator.
  const pitch = 40075016.686 / (side * 2 ** demLevel * Math.cosh(Math.PI * (1 - 2 * (tileY + .5) / 2 ** z)));
  const heights = new Float32Array(n * side),
    slopes = new Float32Array(n * side);
  const rock = material(tileX * side, tileY * side, step);
  const close = smooth((z - 19) / 3);
  const pixels = new Uint8ClampedArray(side * side * 4);
  for (let row = 0; row < n; row++) for (let x = 0; x < side; x++) {
    const u = (x + .5) * step - .5,
      ix = Math.floor(u),
      t = u - ix,
      k = row * n + ix + border - 1;
    const a = dem[k],
      b = dem[k + 1],
      c = dem[k + 2],
      d = dem[k + 3];
    heights[row * side + x] = curve(a, b, c, d, t);
    slopes[row * side + x] = tangent(a, b, c, d, t);
  }
  for (let y = 0, p = 0; y < side; y++) {
    const v = (y + .5) * step - .5,
      iy = Math.floor(v),
      t = v - iy;
    const wy = tileY * side + y;
    for (let x = 0, k = (iy + border - 1) * side; x < side; x++, k++, p += 4) {
      const b = k + side,
        c = b + side,
        d = c + side;
      const height = curve(heights[k], heights[b], heights[c], heights[d], t);
      const dx = curve(slopes[k], slopes[b], slopes[c], slopes[d], t) / pitch;
      const dy = tangent(heights[k], heights[b], heights[c], heights[d], t) / pitch;
      const slope = Math.sqrt(dx * dx + dy * dy);
      const sun = (.72 * dx + .57 * dy + .23) / Math.sqrt(1 + slope * slope);
      const light = Math.tanh(3.5 * (sun - .23));
      const wx = tileX * side + x;
      const u = (wx + .5) * step,
        v = (wy + .5) * step;
      const deposit = noise(u * .63 - v * .41, v * .63 + u * .41);
      const i = (y + 1) * (side + 2) + x + 1;
      const h = rock[i],
        diff = h - rock[i - side - 3],
        glow = rock[i + side + 3] - h;
      const strength = limit(slope * 1.5 + deposit * .93 + .27);
      const texture = grain(wx, wy) * (15 + close * 12) + deposit * 13 + (diff * 1.5 + glow * .8 + Math.min(0, diff) * .4 + (h - .31) * .46) * (15 + 57 * strength + close * 22) * Math.min(1, .63 / (step * 17) + .07);
      const upland = smooth((height + 350) / 880);
      // Smoothly antialias a five-metre contour at its local screen width.
      // Suppress closely packed minor lines on steep, distant slopes.
      const line = Math.round(height / 5),
        major = line % 5 === 0;
      const rise = slope * pitch * step;
      const dist = (height - line * 5) / Math.max(.00001, rise);
      const visible = limit(slope * 180) * (major ? 1 : smooth((8 - rise * density * 9) / 6));
      const width = density * (major ? 1.6 : 1.02);
      const ink = visible * ((major ? 88 : 64) * limit(.5 + .5 * width - Math.abs(dist)) - 24 * limit(1 - Math.abs(dist - .7 * width - .5)));
      const tone = texture - ink;
      pixels[p] = 221 + Math.min(light * 49, light * 110) - upland * 29 + tone;
      pixels[p + 1] = 194 + Math.min(light * 60, light * 96) - upland * 20 + tone;
      pixels[p + 2] = 150 + Math.min(light * 71, light * 65) - upland * 12 + tone * .92;
      pixels[p + 3] = 255;
    }
  }
  return pixels;
}

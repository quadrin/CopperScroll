import { border, demLevel, drawRelief, side } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-drawn-relief.ts.js";

// Decode elevation samples, not a basemap photograph. Only retain a small
// working set in this worker. Pan and zoom share pending requests.
const sources = new Map();
async function decode(key) {
  const response = await fetch("https://tiles.mapterhorn.com/" + key + ".webp", {
    signal: AbortSignal.timeout(6500)
  });
  if (!response.ok) throw Error("Missing elevation");
  const bitmap = await createImageBitmap(await response.blob(), {
    colorSpaceConversion: "none"
  });
  const ctx = new OffscreenCanvas(side, side).getContext("2d");
  try {
    if (!ctx || bitmap.width !== side || bitmap.height !== side) throw Error("Unexpected elevation grid");
    ctx.drawImage(bitmap, 0, 0);
    const bytes = ctx.getImageData(0, 0, side, side).data;
    const heights = new Float32Array(side * side);
    for (let i = 0; i < heights.length; i++) heights[i] = bytes[4 * i] * 256 + bytes[4 * i + 1] + bytes[4 * i + 2] / 256 - 32768;
    return heights;
  } finally {
    bitmap.close();
  }
}
function elevations(x, y) {
  const key = demLevel + "/" + x + "/" + y;
  let entry = sources.get(key);
  if (!entry) {
    if (sources.size >= 12) sources.delete(sources.keys().next().value);
    entry = decode(key);
    sources.set(key, entry);
    // Parent fallback requests use the same elevation tile on failure.
    entry.catch(() => setTimeout(() => {
      if (sources.get(key) === entry) sources.delete(key);
    }, 4000));
  }
  return entry;
}
async function grid(x, y, z) {
  const width = side / 2 ** (z - demLevel),
    n = width + 2 * border;
  const x0 = x * width - border,
    y0 = y * width - border;
  const data = new Float32Array(n * n),
    tasks = [];
  for (let r = Math.floor(y0 / side); r * side < y0 + n; r++) for (let c = Math.floor(x0 / side); c * side < x0 + n; c++) {
    const left = c * side - x0,
      top = r * side - y0;
    tasks.push(elevations(c, r).then(src => {
      for (let y = Math.max(0, top); y < Math.min(n, top + side); y++) {
        const start = (y - top) * side - left,
          x = Math.max(0, left);
        data.set(src.subarray(start + x, start + Math.min(n, left + side)), y * n + x);
      }
    }));
  }
  await Promise.all(tasks);
  return data;
}
const pending = new Set();
const output = new OffscreenCanvas(side, side);
const context = output.getContext("2d");
self.onmessage = async ({
  data: {
    id,
    x,
    y,
    z,
    density,
    cancel
  }
}) => {
  if (cancel) {
    pending.delete(id);
    return;
  }
  pending.add(id);
  try {
    const samples = await grid(x, y, z);
    // Yield to cancellations when several display tiles share a response.
    await new Promise(resolve => setTimeout(resolve, 0));
    if (!pending.has(id)) return;
    if (!context) throw Error("Canvas unavailable");
    const pixels = drawRelief(x, y, z, samples, density);
    context.putImageData(new ImageData(pixels, side, side), 0, 0);
    const image = output.transferToImageBitmap();
    self.postMessage({
      id,
      image
    }, {
      transfer: [image]
    });
  } catch {
    self.postMessage({
      id
    });
  } finally {
    pending.delete(id);
  }
};

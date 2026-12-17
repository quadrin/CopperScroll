import { terrainOnlyStyle, terrainFallback } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-terrain-style.ts.js';

// Import the renderer and request the style in parallel. A navigation can
// start both before React has mounted the canvas. Never fetch on hover.
function startMap() {
  const abort = new AbortController();
  const style = fetch("https://tiles.openfreemap.org/styles/liberty", {
    signal: AbortSignal.any([abort.signal, AbortSignal.timeout(12000)])
  }).then(async response => {
    if (!response.ok) throw Error("Basemap unavailable");
    return {
      style: terrainOnlyStyle(await response.json()),
      fallback: false
    };
  }).catch(() => ({
    style: structuredClone(terrainFallback),
    fallback: true
  }));
  const result = Promise.all([import("/CopperScroll/atlas-site/assets/maplibre-gl-CCHJmEuA.js"), style]);
  return {
    abort,
    result
  };
}
let pending;
export function warmAtlasMap() {
  if (pending) return;
  const task = pending = startMap();
  // A link can be interrupted before the map mounts. Limit the lifetime of
  // unclaimed warmups, and leave a fresh attempt possible on network errors.
  task.result.catch(() => {
    if (pending === task) pending = undefined;
  });
  setTimeout(() => {
    if (pending === task) {
      pending = undefined;
      task.abort.abort();
    }
  }, 15000);
}
export function openAtlasMap(signal) {
  const task = pending !== null && pending !== void 0 ? pending : startMap();
  pending = undefined;
  signal.addEventListener("abort", () => task.abort.abort(), {
    once: true
  });
  return task.result;
}

// Configure the shared worker pool before ANY map is constructed. Vite's hashed
// module directory does not contain MapLibre's default relative worker module.
export function configureAtlasMapWorkers(lib) {
  var _import$meta$env$BASE;
  const base = (_import$meta$env$BASE = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : '/';
  lib.setWorkerUrl(base + 'maplibre/maplibre-gl-worker.mjs');
  lib.setWorkerCount(2);
}

/* atlas-map-runtime.ts */
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { terrainOnlyStyle, terrainFallback } from "/CopperScroll/atlas-site/assets/ui-86a1b93b10f2/app/atlas-terrain-style.ts.js";
import { paintLand } from "/CopperScroll/atlas-site/assets/ui-86a1b93b10f2/app/atlas-land.ts.js";
function startMap() {
  const abort = new AbortController(), late = setTimeout(() => abort.abort(), 12e3);
  const style = fetch("https://tiles.openfreemap.org/styles/liberty", { signal: abort.signal }).then(async (response) => {
    if (!response.ok) throw Error("Basemap unavailable");
    return { style: paintLand(terrainOnlyStyle(await response.json())), fallback: false };
  }).catch(() => ({ style: structuredClone(terrainFallback), fallback: true })).finally(() => clearTimeout(late));
  const result = Promise.all([import("/CopperScroll/atlas-site/assets/maplibre-gl-CCHJmEuA.js"), style]);
  return { abort, result };
}
let pending;
export function warmAtlasMap() {
  if (pending) return;
  const task = pending = startMap();
  task.result.catch(() => {
    if (pending === task) pending = void 0;
  });
  setTimeout(() => {
    if (pending === task) {
      pending = void 0;
      task.abort.abort();
    }
  }, 15e3);
}
export function openAtlasMap(signal) {
  const task = pending ?? startMap();
  pending = void 0;
  signal.addEventListener("abort", () => task.abort.abort(), { once: true });
  return task.result;
}
export function configureAtlasMapWorkers(lib) {
  const base = define_import_meta_env_default.BASE_URL ?? "/";
  lib.setWorkerUrl(base + "maplibre/maplibre-gl-worker.mjs");
  lib.setWorkerCount(2);
}

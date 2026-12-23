/* atlas-relief.ts */
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { shadeGround, size, span } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-relief-shading.ts.js";
import approved from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-public-models.json.js";
import { sitePlans } from "/CopperScroll/atlas-site/assets/ui-015003f93ea2/app/atlas-explorer-model.ts.js";
const plans = new Set(Object.values(approved).flat());
const patches = /* @__PURE__ */ new Map();
for (const plan of sitePlans) {
  if (!plans.has(plan.id)) continue;
  for (const id of plan.placeIds) patches.set(id, plan.terrain === "wide" || patches.get(id) === true);
}
const loaded = /* @__PURE__ */ new Map();
const surfaces = /* @__PURE__ */ new Map();
async function readTerrain(id) {
  if (!patches.has(id)) return null;
  if (!patches.get(id)) {
    const { default: small } = await import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-model-terrain.json.js");
    return small[id] ?? null;
  }
  const response = await fetch((define_import_meta_env_default.BASE_URL ?? "/") + "terrain/" + id + ".json");
  if (!response.ok) return null;
  const { place, lat, lon, size: size2, extent, centreElevation, data } = await response.json();
  if (place !== id || !Number.isInteger(size2) || size2 < 2 || !Number.isFinite(centreElevation) || !Number.isFinite(extent) || extent <= 0 || extent > span) return null;
  const raw = atob(data);
  if (raw.length !== 2 * size2 * size2) return null;
  const elevations = new Array(size2 * size2);
  for (let i = 0; i < elevations.length; i++) {
    const value = raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8;
    elevations[i] = centreElevation + (value << 16 >> 16) / 10;
  }
  return { lat, lon, anchorPrecision: "wide patch", extent, size: size2, elevations, centreElevation };
}
export function loadTerrainPatch(id) {
  const existing = loaded.get(id);
  if (existing) return existing;
  const task = readTerrain(id).catch(() => null).then((value) => {
    if (!value) setTimeout(() => {
      if (loaded.get(id) === task) loaded.delete(id);
    }, 4e3);
    return value;
  });
  loaded.set(id, task);
  return task;
}
async function paint(terrain) {
  let worker;
  try {
    const painter = new Worker(new URL("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-relief-worker.ts.js", import.meta.url), { type: "module" });
    worker = painter;
    return await new Promise((resolve, reject) => {
      painter.onmessage = (event) => resolve(event.data);
      painter.onerror = (event) => {
        event.preventDefault();
        reject();
      };
      painter.onmessageerror = reject;
      painter.postMessage(terrain);
    });
  } catch {
    return shadeGround(terrain);
  } finally {
    worker?.terminate();
  }
}
export function surfacePatch(place) {
  const id = place.id;
  const existing = surfaces.get(id);
  if (existing) return existing;
  const task = loadTerrainPatch(id).then(async (terrain) => {
    if (!terrain || terrain.lat !== place.lat || terrain.lon !== place.lon) return null;
    return { id, size, extent: terrain.extent, pixels: await paint(terrain) };
  }).catch(() => null).then((result) => {
    if (!result) surfaces.delete(id);
    return result;
  });
  surfaces.set(id, task);
  return task;
}
export function installSiteRelief(map, places, Mercator) {
  const shows = 12.4;
  const canvas = map.getContainer(), attached = /* @__PURE__ */ new Set();
  let disposed = false;
  function insertBefore(id) {
    if (canvas.dataset.modelPlace !== id) return "map-ground-detail";
    return map.getStyle().layers.find((l) => l.type === "symbol" || l.id.startsWith("atlas-research-") || l.id === "precision-fill")?.id;
  }
  const opacity = () => ["interpolate", ["linear"], ["zoom"], shows, 0, 14.4, 1, 15.5, 1, 16.7, canvas.dataset.drawing === "on" ? 0.65 : 1];
  async function update() {
    const jobs = [];
    if (disposed || map.getZoom() < 11 || canvas.dataset.basemap === "satellite" || canvas.getAttribute("aria-hidden") === "true") return;
    const area = map.getBounds();
    for (const place of places) {
      const id = place.id, lat = place.lat, lon = place.lon;
      if (lat == null || lon == null || !patches.has(id) || attached.has(id)) continue;
      if (map.getZoom() < shows && canvas.dataset.modelPlace !== id) continue;
      const origin = Mercator.fromLngLat([lon, lat]), half = span / 2 * origin.meterInMercatorCoordinateUnits();
      const nw = new Mercator(origin.x - half, origin.y - half).toLngLat();
      const se = new Mercator(origin.x + half, origin.y + half).toLngLat();
      if (area.getEast() < nw.lng || area.getWest() > se.lng || area.getNorth() < se.lat || area.getSouth() > nw.lat) continue;
      attached.add(id);
      jobs.push(surfacePatch(place).then((patch) => {
        if (disposed) return;
        if (!patch) {
          attached.delete(id);
          return;
        }
        const image = document.createElement("canvas");
        image.width = image.height = patch.size;
        const ctx = image.getContext("2d");
        if (!ctx) {
          attached.delete(id);
          return;
        }
        const data = ctx.createImageData(patch.size, patch.size);
        data.data.set(patch.pixels);
        ctx.putImageData(data, 0, 0);
        const middle = patch.size / 2, reach = middle * patch.extent / span;
        const melt = ctx.createRadialGradient(middle, middle, reach * 0.42, middle, middle, reach);
        for (const [at, alpha] of [[0, 1], [0.25, 0.84], [0.5, 0.5], [0.75, 0.16], [1, 0]]) melt.addColorStop(at, `rgba(0,0,0,${alpha})`);
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = melt;
        ctx.fillRect(0, 0, patch.size, patch.size);
        const name = "site-relief-" + id;
        map.addSource(name, {
          type: "canvas",
          canvas: image,
          animate: false,
          coordinates: [[nw.lng, nw.lat], [se.lng, nw.lat], [se.lng, se.lat], [nw.lng, se.lat]]
        });
        map.addLayer({
          id: name,
          type: "raster",
          source: name,
          minzoom: 11,
          layout: { visibility: canvas.dataset.basemap === "satellite" ? "none" : "visible" },
          paint: { "raster-fade-duration": 0, "raster-opacity": opacity() }
        }, insertBefore(id));
      }).catch(() => {
        attached.delete(id);
      }));
    }
    await Promise.all(jobs);
  }
  const observer = new MutationObserver((changes) => {
    if (disposed) return;
    if (changes.some((c) => c.attributeName === "data-drawing")) {
      for (const id of attached) if (map.getLayer("site-relief-" + id)) map.setPaintProperty("site-relief-" + id, "raster-opacity", opacity());
    }
    for (const change of changes) {
      if (change.attributeName !== "data-model-place") continue;
      for (const id of [change.oldValue, canvas.dataset.modelPlace]) {
        if (id && map.getLayer("site-relief-" + id)) map.moveLayer("site-relief-" + id, insertBefore(id));
      }
    }
    void update();
  });
  observer.observe(canvas, { attributeOldValue: true, attributeFilter: ["aria-hidden", "data-basemap", "data-model-place", "data-drawing"] });
  let ahead = false;
  const passing = () => {
    if (ahead || map.getZoom() < shows) return;
    ahead = true;
    void update();
  };
  const settled = () => {
    ahead = false;
    void update();
  };
  map.on("zoom", passing);
  map.on("moveend", settled);
  map.once("remove", () => {
    disposed = true;
    observer.disconnect();
    map.off("zoom", passing);
    map.off("moveend", settled);
  });
  return update();
}

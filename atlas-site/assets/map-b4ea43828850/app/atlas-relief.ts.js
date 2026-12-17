import { shadeGround, size, span } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-relief-shading.ts.js";
import approved from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-public-models.json.js";
import { sitePlans } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-explorer-model.ts.js";
const plans = new Set(Object.values(approved).flat());
// Different plans can share an anchor. A compact plan must not downgrade
// the map or the other plans to its small grid through catalogue ordering.
const patches = new Map();
for (const plan of sitePlans) {
  if (!plans.has(plan.id)) continue;
  for (const id of plan.placeIds) patches.set(id, plan.terrain === "wide" || patches.get(id) === true);
}
const loaded = new Map();
const surfaces = new Map();

// The same approved height samples drive both the plan and the map. Keep
// the small embedded grids out of the initial module graph. Never import
// the 3D renderer just to display terrain.
async function readTerrain(id) {
  var _import$meta$env$BASE;
  if (!patches.has(id)) return null;
  if (!patches.get(id)) {
    var _id;
    const {
      default: small
    } = await import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-model-terrain.json.js");
    return (_id = small[id]) !== null && _id !== void 0 ? _id : null;
  }
  const response = await fetch(((_import$meta$env$BASE = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/") + "terrain/" + id + ".json");
  if (!response.ok) return null;
  const {
    place,
    lat,
    lon,
    size,
    extent,
    centreElevation,
    data
  } = await response.json();
  if (place !== id || !Number.isInteger(size) || size < 2 || !Number.isFinite(centreElevation) || !Number.isFinite(extent) || extent <= 0 || extent > span) return null;
  const raw = atob(data);
  if (raw.length !== 2 * size * size) return null;
  const elevations = new Array(size * size);
  for (let i = 0; i < elevations.length; i++) {
    const value = raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8;
    elevations[i] = centreElevation + (value << 16 >> 16) / 10;
  }
  return {
    lat,
    lon,
    anchorPrecision: "wide patch",
    extent,
    size,
    elevations,
    centreElevation
  };
}
export function loadTerrainPatch(id) {
  const existing = loaded.get(id);
  if (existing) return existing;
  const task = readTerrain(id).catch(() => null).then(value => {
    // MapLibre can signal moveend again when the first layout settles.
    // Do not immediately repeat a failed request on every such event.
    if (!value) setTimeout(() => {
      if (loaded.get(id) === task) loaded.delete(id);
    }, 4000);
    return value;
  });
  loaded.set(id, task);
  return task;
}
async function paint(terrain) {
  // One job per visited footprint, with no worker network or canvas APIs.
  // Keep a synchronous fallback for browsers that block module workers.
  let worker;
  try {
    const painter = new Worker(new URL("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-relief-worker.ts.js", import.meta.url), {
      type: "module"
    });
    worker = painter;
    return await new Promise((resolve, reject) => {
      painter.onmessage = event => resolve(event.data);
      painter.onerror = event => {
        event.preventDefault();
        reject();
      };
      painter.onmessageerror = reject;
      painter.postMessage(terrain);
    });
  } catch {
    return shadeGround(terrain);
  } finally {
    var _worker;
    (_worker = worker) === null || _worker === void 0 || _worker.terminate();
  }
}
export function surfacePatch(place) {
  const id = place.id;
  const existing = surfaces.get(id);
  if (existing) return existing;
  const task = loadTerrainPatch(id).then(async terrain => {
    if (!terrain || terrain.lat !== place.lat || terrain.lon !== place.lon) return null;
    return {
      id,
      size,
      pixels: await paint(terrain)
    };
  }).catch(() => null).then(result => {
    if (!result) surfaces.delete(id);
    return result;
  });
  surfaces.set(id, task);
  return task;
}

// The local patches add detail only near the approved locations. Online
// terrain supplies the regional map and the independent pitch/elevation mode.
export function installSiteRelief(map, places, Mercator) {
  const canvas = map.getContainer(),
    attached = new Set();
  let disposed = false;
  // The selected model's soil matches its local relief. Only that patch
  // belongs above modern imagery. All others stay below as offline relief.
  function insertBefore(id) {
    var _map$getStyle$layers$;
    if (canvas.dataset.modelPlace !== id) return "map-ground-detail";
    return (_map$getStyle$layers$ = map.getStyle().layers.find(l => l.type === "symbol" || l.id.startsWith("atlas-research-") || l.id === "precision-fill")) === null || _map$getStyle$layers$ === void 0 ? void 0 : _map$getStyle$layers$.id;
  }
  // Let contour lines show softly around a model. Keep the full local
  // shading when aerial imagery is selected or the online grid fails.
  const opacity = () => ["interpolate", ["linear"], ["zoom"], 11, 0, 14, 1, 15.5, 1, 16.7, canvas.dataset.drawing === "on" ? .65 : 1];
  async function update() {
    const jobs = [];
    if (disposed || map.getZoom() < 11 || canvas.dataset.basemap === "satellite" || canvas.getAttribute("aria-hidden") === "true") return;
    const area = map.getBounds();
    for (const place of places) {
      const id = place.id,
        lat = place.lat,
        lon = place.lon;
      if (lat == null || lon == null || !patches.has(id) || attached.has(id)) continue;
      // Match the source grids and the model's projected metre frame.
      const origin = Mercator.fromLngLat([lon, lat]),
        half = span / 2 * origin.meterInMercatorCoordinateUnits();
      const nw = new Mercator(origin.x - half, origin.y - half).toLngLat();
      const se = new Mercator(origin.x + half, origin.y + half).toLngLat();
      if (area.getEast() < nw.lng || area.getWest() > se.lng || area.getNorth() < se.lat || area.getSouth() > nw.lat) continue;
      attached.add(id);
      jobs.push(surfacePatch(place).then(patch => {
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
          layout: {
            visibility: canvas.dataset.basemap === "satellite" ? "none" : "visible"
          },
          paint: {
            "raster-fade-duration": 0,
            "raster-opacity": opacity()
          }
        }, insertBefore(id));
      }).catch(() => {
        attached.delete(id);
      }));
    }
    await Promise.all(jobs);
  }
  const observer = new MutationObserver(changes => {
    if (disposed) return;
    if (changes.some(c => c.attributeName === "data-drawing")) {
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
  observer.observe(canvas, {
    attributeOldValue: true,
    attributeFilter: ["aria-hidden", "data-basemap", "data-model-place", "data-drawing"]
  });
  map.on("moveend", update);
  map.once("remove", () => {
    disposed = true;
    observer.disconnect();
    map.off("moveend", update);
  });
  return update();
}

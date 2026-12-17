import type { RasterLayerSpecification, RasterSourceSpecification } from "maplibre-gl";

const service = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer";
const fineTiles = service + "/tile/19/";
type Coverage = { location: { top: number, left: number, width: number, height: number }, data: number[] };
const availability = new Map<string, Promise<Coverage | null>>();

// The provider can return a gray "not available" image with HTTP 200.
// Share one small coverage lookup across neighbouring level-19 tiles.
// A failed lookup should fall back to level 18 and be retried on a later visit.
async function available(row: number, col: number) {
  const size = 16;
  const key = [row - row % size, col - col % size, size, size].join("/");
  let lookup = availability.get(key);
  if (!lookup) {
    lookup = fetch(service + "/tilemap/19/" + key + "?f=json", { signal: AbortSignal.timeout(2500) })
      .then(async response => {
        if (!response.ok) return null;
        const grid: Coverage = await response.json();
        return grid?.location && Array.isArray(grid.data) ? grid : null;
      }).catch(() => null);
    if (availability.size >= 32) availability.delete(availability.keys().next().value!);
    availability.set(key, lookup);
  }
  const grid = await lookup;
  if (!grid) {
    if (availability.get(key) === lookup) availability.delete(key);
    return false;
  }
  const {top, left, width, height} = grid.location;
  const x = col - left, y = row - top;
  return x >= 0 && x < width && y >= 0 && y < height && grid.data[y * width + x] === 1;
}

// Keep ordinary tiles on MapLibre's native path. Report absent fine tiles
// as 404 so the renderer uses their georeferenced parent, even on first load.
export function imageryRequest(url: string) {
  return { url: url.startsWith(fineTiles) ? "atlas-fine://tile/" + url.slice(fineTiles.length) : url };
}

export function registerImagery(lib: Pick<typeof import("maplibre-gl"), "addProtocol">) {
  lib.addProtocol("atlas-fine", async ({url}, {signal}) => {
    const parts = /^atlas-fine:\/\/tile\/(\d+)\/(\d+)$/.exec(url);
    if (parts && await available(+parts[1], +parts[2])) {
      try {
        const response = await fetch(fineTiles + parts[1] + "/" + parts[2], {signal});
        if (response.ok) return { data: await response.arrayBuffer() };
      } catch (error) {
        if (signal.aborted) throw error;
      }
    }
    throw Object.assign(new Error("Use parent imagery"), {status: 404});
  });
}

export const imagerySource: RasterSourceSpecification = {
  type: "raster",
  tiles: [service + "/tile/{z}/{y}/{x}"],
  tileSize: 256,
  maxzoom: 19,
  attribution: 'Imagery © <a href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9" target="_blank" rel="noreferrer">Esri</a>, Maxar, Earthstar Geographics, and the GIS User Community',
};

// Map retains its shaded overview. At close scales blend in modern ground
// detail from the existing imagery source, beneath labels and research layers.
export const groundDetail: RasterLayerSpecification = {
  id: "map-ground-detail",
  source: "satellite",
  type: "raster",
  minzoom: 15.5,
  paint: {
    "raster-opacity": ["interpolate", ["linear"], ["zoom"], 15.5, 0, 16.2, .48, 17.25, .84, 18, .88],
    "raster-saturation": -.36,
    "raster-contrast": .15,
    "raster-brightness-min": .035,
    "raster-brightness-max": .97,
    "raster-fade-duration": 240,
  },
};

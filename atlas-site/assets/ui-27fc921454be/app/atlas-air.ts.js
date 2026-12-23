/* atlas-air.ts */
export const AIR_WINDOW = "(min-width: 900px) and (min-height: 560px)";
export const AIR_ZOOM = 12.2;
export const SKY = { "sky-color": "#8fb4c4", "horizon-color": "#f8e6cf", "fog-color": "#e9dcc8", "sky-horizon-blend": 0.75, "horizon-fog-blend": 0.6, "fog-ground-blend": 0.55 };
const areas = [
  { id: "jerusalem", name: "Jerusalem", regions: ["jerusalem"], centre: [35.225, 31.777], reach: [0.042, 0.045], label: [35.2, 31.777] },
  { id: "jericho", name: "Jericho & Qumran", regions: ["jericho", "qumran"], centre: [35.43, 31.825], reach: [0.07, 0.125], label: [35.43, 31.825] }
];
export function areaOf(place) {
  return place?.lat == null ? null : areas.find((area) => area.regions.includes(place.region ?? ""))?.id ?? null;
}
export function lookFromAir(map, padding, duration) {
  const zoom = 11.05 + Math.log2(map.getContainer().clientWidth / 1440);
  const pose = { center: [35.385, 31.8], zoom: Math.max(10.3, Math.min(11.7, zoom)), pitch: 77, bearing: -88, elevation: 0 };
  map.setPadding(padding);
  if (duration) map.easeTo({ ...pose, duration, essential: false });
  else map.jumpTo(pose);
}
export function drawAreas(map, chosen, entry, go) {
  let gone = false;
  const names = [];
  const data = { type: "FeatureCollection", features: areas.map(({ id, centre: [x, y], reach: [rx, ry] }) => ({
    type: "Feature",
    properties: { chosen: id === chosen },
    geometry: { type: "Polygon", coordinates: [Array.from({ length: 97 }, (_, i) => {
      const a = i % 96 / 48 * Math.PI;
      return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
    })] }
  })) };
  const source = map.getSource("air");
  if (source) source.setData(data);
  else {
    map.addSource("air", { type: "geojson", data });
    map.addLayer({ id: "air-patch", type: "fill", source: "air", paint: { "fill-color": ["case", ["get", "chosen"], "#c9713a", "#7e9e76"], "fill-opacity": ["interpolate", ["linear"], ["zoom"], 11.6, ["case", ["get", "chosen"], 0.3, 0.5], AIR_ZOOM, 0] } });
    map.addLayer({ id: "air-edge", type: "line", source: "air", paint: { "line-color": ["case", ["get", "chosen"], "#8a4018", "#1f4c41"], "line-width": 2.4, "line-dasharray": [3, 2], "line-opacity": ["interpolate", ["linear"], ["zoom"], 11.6, 1, AIR_ZOOM, 0] } });
  }
  void import("/CopperScroll/atlas-site/assets/maplibre-gl-CCHJmEuA.js").then(({ Marker }) => {
    if (gone) return;
    const name = (element, text, at) => {
      element.classList.add("air-name");
      element.append(text);
      names.push(new Marker({ element, opacityWhenCovered: "1" }).setLngLat([...at]).addTo(map));
    };
    for (const area of areas) {
      const key = document.createElement("button");
      key.type = "button";
      key.dataset.chosen = String(area.id === chosen);
      key.setAttribute("aria-label", `Go down to ${area.name}${area.id === chosen ? `, where entry ${entry} is placed` : ""}`);
      key.addEventListener("click", () => go(area.id));
      name(key, area.name, area.label);
    }
    const sea = document.createElement("div");
    sea.className = "water";
    name(sea, "Dead Sea", [35.52, 31.71]);
  });
  return () => {
    gone = true;
    for (const marker of names) marker.remove();
    for (const id of ["air-edge", "air-patch"]) if (map.getLayer(id)) map.removeLayer(id);
    if (map.getSource("air")) map.removeSource("air");
  };
}

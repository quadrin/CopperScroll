/* atlas-land.ts */
export const heights = [
  [-440, "#c6c4a3"],
  [-330, "#cdc9a3"],
  [-200, "#d3cda2"],
  [-50, "#dad0a3"],
  [120, "#e0d5a7"],
  [350, "#e7dbac"],
  [600, "#eee2b9"],
  [850, "#f5ead0"],
  [1200, "#fbf4e4"]
];
const FAR = 11.6, NEAR = 14.2;
const fade = (far, near) => ["interpolate", ["linear"], ["zoom"], FAR, far, NEAR, near];
export function landLayers(source) {
  return [
    { id: "land", type: "color-relief", source, paint: {
      "color-relief-opacity": fade(1, 0.12),
      "color-relief-color": ["interpolate", ["linear"], ["elevation"], ...heights.flat()]
    } },
    { id: "relief", type: "hillshade", source, paint: {
      "hillshade-exaggeration": ["interpolate", ["linear"], ["zoom"], 7, 0.5, 9, 0.72, 12, 0.86, 14, 0.8],
      // North-west light, held to the land when the map is turned.
      "hillshade-illumination-direction": 315,
      "hillshade-illumination-anchor": "map",
      "hillshade-shadow-color": fade("#4d4468", "#604128"),
      "hillshade-highlight-color": "#fff3da",
      "hillshade-accent-color": fade("#7c6c7c", "#b28e60")
    } }
  ];
}
export function paintLand(style) {
  for (const layer of style.layers) {
    const source = "source-layer" in layer ? layer["source-layer"] ?? "" : "";
    if (layer.type === "fill") {
      const water = /water/i.test(layer.id);
      layer.paint = { ...layer.paint, "fill-opacity": water ? 1 : 0, ...water && { "fill-color": "#68a3b5" } };
    }
    if (layer.type === "line" && /water/i.test(layer.id)) layer.paint = { ...layer.paint, "line-color": "#3f7484" };
    if (layer.type !== "symbol") continue;
    layer.paint = { ...layer.paint, "icon-opacity": 0 };
    if (source === "place") {
      const known = [
        "all",
        ["in", ["get", "class"], ["literal", ["city", "town"]]],
        ["any", ["<=", ["get", "rank"], 8], ["==", ["get", "name:en"], "Jericho"]]
      ];
      layer.filter = layer.filter ? ["all", layer.filter, known] : known;
    }
    if (source === "mountain_peak") layer.layout = { ...layer.layout, visibility: "none" };
    if (source === "water_name") {
      layer.paint = { ...layer.paint, "text-color": "#0d3644", "text-halo-width": 0 };
      layer.layout = {
        ...layer.layout,
        "symbol-placement": "point",
        "text-rotation-alignment": "viewport",
        "text-field": ["coalesce", ["get", "name:en"], ["get", "name_en"], ""]
      };
    }
  }
  return style;
}

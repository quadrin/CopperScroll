import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

// The land seen from far off, in the manner of Eduard Imhof: cool and hazy in
// the hollows, warm and clear on the heights, with violet shade. Blue is kept
// for water. The desert by the Dead Sea is dry, so there is no leaf green.
// Metres above the sea: the Dead Sea shore lies near -430, the ridge near 1,000.
export const heights: [number, string][] = [
  [-440, "#c6c4a3"], [-330, "#cdc9a3"], [-200, "#d3cda2"], [-50, "#dad0a3"], [120, "#e0d5a7"],
  [350, "#e7dbac"], [600, "#eee2b9"], [850, "#f5ead0"], [1200, "#fbf4e4"],
];
// Close to the ground the tan of the drawing takes over.
const FAR = 11.6, NEAR = 14.2;
const fade = (far: string | number, near: string | number) => ["interpolate", ["linear"], ["zoom"], FAR, far, NEAR, near];

/** Two layers over one grid of heights. They need no data of their own. */
export function landLayers(source: string): LayerSpecification[] {
  return [
    { id: "land", type: "color-relief", source, paint: {
      "color-relief-opacity": fade(1, .12),
      "color-relief-color": ["interpolate", ["linear"], ["elevation"], ...heights.flat()],
    } },
    { id: "relief", type: "hillshade", source, paint: {
      "hillshade-exaggeration": ["interpolate", ["linear"], ["zoom"], 7, .5, 9, .72, 12, .86, 14, .8],
      // North-west light, held to the land when the map is turned.
      "hillshade-illumination-direction": 315, "hillshade-illumination-anchor": "map",
      "hillshade-shadow-color": fade("#4d4468", "#604128"),
      "hillshade-highlight-color": "#fff3da",
      "hillshade-accent-color": fade("#7c6c7c", "#b28e60"),
    } },
  ] as LayerSpecification[];
}

/** Base map colours that suit the painted land. Of the modern names only the largest cities stay, and Jericho. */
export function paintLand(style: StyleSpecification): StyleSpecification {
  for (const layer of style.layers) {
    const source = "source-layer" in layer ? layer["source-layer"] ?? "" : "";
    if (layer.type === "fill") {
      const water = /water/i.test(layer.id);
      layer.paint = { ...layer.paint, "fill-opacity": water ? 1 : 0, ...(water && { "fill-color": "#68a3b5" }) };
    }
    if (layer.type === "line" && /water/i.test(layer.id)) layer.paint = { ...layer.paint, "line-color": "#3f7484" };
    if (layer.type !== "symbol") continue;
    layer.paint = { ...layer.paint, "icon-opacity": 0 };
    if (source === "place") {
      const known = ["all", ["in", ["get", "class"], ["literal", ["city", "town"]]],
        ["any", ["<=", ["get", "rank"], 8], ["==", ["get", "name:en"], "Jericho"]]];
      layer.filter = (layer.filter ? ["all", layer.filter, known] : known) as typeof layer.filter;
    }
    if (source === "mountain_peak") layer.layout = { ...layer.layout, visibility: "none" };
    if (source === "water_name") {
      layer.paint = { ...layer.paint, "text-color": "#0d3644", "text-halo-width": 0 };
      layer.layout = { ...layer.layout, "symbol-placement": "point", "text-rotation-alignment": "viewport",
        "text-field": ["coalesce", ["get", "name:en"], ["get", "name_en"], ""] } as typeof layer.layout;
    }
  }
  return style;
}

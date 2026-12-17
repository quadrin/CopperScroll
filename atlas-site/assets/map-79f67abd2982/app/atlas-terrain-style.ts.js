// The regional locator shows physical geography. Archaeological geometry comes
// from the curated plans; contemporary urban tiles must not stand in for it.
export function terrainOnlyStyle(input) {
  const style = structuredClone(input);
  style.layers = style.layers.filter(layer => {
    var _layer$sourceLayer, _layer$minzoom;
    const sourceLayer = "source-layer" in layer ? (_layer$sourceLayer = layer["source-layer"]) !== null && _layer$sourceLayer !== void 0 ? _layer$sourceLayer : "" : "";
    if (layer.type === "fill-extrusion") return false;
    if (/building|transportation|landuse|poi|aeroway|aerodrome|road|rail|boundary|housenumber/i.test(sourceLayer + " " + layer.id)) return false;
    if (layer.type === "symbol") return /^(place|water_name|mountain_peak)$/.test(sourceLayer) && !(sourceLayer === "place" && ((_layer$minzoom = layer.minzoom) !== null && _layer$minzoom !== void 0 ? _layer$minzoom : 0) >= 11.5);
    return layer.type === "background" || /water|landcover|hillshade|contour|earth|glacier/i.test(sourceLayer + " " + layer.id);
  });
  for (const layer of style.layers) {
    if (layer.type === "background") layer.paint = {
      ...layer.paint,
      "background-color": "#e6d5b7"
    };
    if (layer.type === "fill") layer.paint = {
      ...layer.paint,
      "fill-color": /water/i.test(layer.id) ? "#8fb9c1" : "#d8c9a5"
    };
    if (layer.type === "line") layer.paint = {
      ...layer.paint,
      "line-color": /water/i.test(layer.id) ? "#518596" : "#a7977a"
    };
    if (layer.type === "symbol") {
      var _layer$sourceLayer2, _layer$maxzoom;
      const place = ((_layer$sourceLayer2 = layer["source-layer"]) !== null && _layer$sourceLayer2 !== void 0 ? _layer$sourceLayer2 : "") === "place";
      if (place) layer.maxzoom = Math.min((_layer$maxzoom = layer.maxzoom) !== null && _layer$maxzoom !== void 0 ? _layer$maxzoom : 24, 11.5);
      layer.paint = {
        ...layer.paint,
        "text-color": "#393e35",
        "text-halo-color": "#fff9eb",
        "text-halo-width": 1.6
      };
      if (place) layer.layout = {
        ...layer.layout,
        "text-field": ["coalesce", ["get", "name:en"], ["get", "name_en"], ["get", "name:latin"], ["get", "name"]]
      };
    }
  }
  return style;
}
export const terrainFallback = {
  version: 8,
  sources: {},
  layers: [{
    id: "terrain-background",
    type: "background",
    paint: {
      "background-color": "#e6d5b7"
    }
  }]
};

"use client";

var _import$meta$env$BASE, _import$meta$env;
import { useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js";
import { ArrowLeftRight, ExternalLink, Layers, LocateFixed, Minus, Plus, RotateCcw } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/icons.js";
import { landscapeLayers, landscapeEpochs, archivePhotographs, satelliteMissions } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-landscape-data.ts.js";
import features from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-landscape-features.json.js";
import roads from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-landscape-roads.json.js";
import caveSurvey from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-landscape-cave-survey.json.js";

import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const repo = "https://github.com/quadrin/CopperScroll/blob/main";
const roadDatasetUrl = "https://doi.org/10.5281/zenodo.17122148";
const roadFieldDescriptionUrl = "https://drive.google.com/file/d/17bLUPLoanwhqj_J6t49f5v7pBNpASC43/view";
const surveyFolder = `${repo}/research/history/devaux1952_cave_points`;
const iaaFolder = `${repo}/research/sources/iaa_gis_2026-10-30/spatial`;
const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";
const sourceCollection = features;
const roadCollection = roads;
// 1952 cave survey (de Vaux, RB 60 pl. XX): survey points, not candidate places.
// The repository's tools/build_cave_survey_layer.py builds the JSON from the digitized CSV.
const surveyCollection = caveSurvey;
const comparisonCollection = {
  type: "FeatureCollection",
  features: caveSurvey.comparisons.flatMap(record => {
    const original = caveSurvey.features.find(feature => feature.properties.point === record.point);
    const properties = {
      point: record.point,
      label: `${record.siglum} · IAA`
    };
    return [{
      type: "Feature",
      properties,
      geometry: {
        type: "Point",
        coordinates: record.coordinates
      }
    }, {
      type: "Feature",
      properties,
      geometry: {
        type: "LineString",
        coordinates: [original.geometry.coordinates, record.coordinates]
      }
    }];
  })
};
const surveyLayerIds = ["survey-ring-95", "survey-ring-1s", "survey-points", "survey-labels", "survey-iaa-links", "survey-iaa-points", "survey-iaa-labels"];
// A ground distance as a circle radius: MapLibre's world is 512 px wide at zoom 0
// and doubles with each zoom level. The scale is taken at 31.75° N, the plate's latitude.
function surveyRadius(metres) {
  const pixelsAtZoom0 = metres / (40075016.686 * Math.cos(31.75 * Math.PI / 180) / 512);
  return ["interpolate", ["exponential", 2], ["zoom"], 0, pixelsAtZoom0, 22, pixelsAtZoom0 * 2 ** 22];
}
// The raster comparison styles carry no glyphs, so each number is drawn once as a small image.
function surveyLabelImage(text, emphasis) {
  const ratio = 2,
    font = `${emphasis ? 700 : 600} ${12 * ratio}px "Trebuchet MS", Arial, sans-serif`;
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return null;
  context.font = font;
  const width = Math.ceil(context.measureText(text).width) + 8 * ratio,
    height = 18 * ratio;
  context.canvas.width = width;
  context.canvas.height = height;
  context.font = font;
  context.textBaseline = "middle";
  context.lineJoin = "round";
  context.lineWidth = 3.5 * ratio;
  context.strokeStyle = "#fbf8ef";
  context.strokeText(text, 4 * ratio, height / 2);
  context.fillStyle = emphasis ? "#7d3c19" : "#22384f";
  context.fillText(text, 4 * ratio, height / 2);
  return context.getImageData(0, 0, width, height);
}
const stateLabel = value => {
  var _visible_2025$built_o;
  return (_visible_2025$built_o = {
    visible_2025: "Visible in 2025 review",
    built_over_2025: "Built over",
    open_not_visible_2025: "Open ground; not visible",
    not_checked: "Not checked"
  }[value]) !== null && _visible_2025$built_o !== void 0 ? _visible_2025$built_o : value.replaceAll("_", " ");
};
const roadDate = value => value === null || value === 0 || value === 9999 ? "Unknown" : `${Math.abs(value)} ${value < 0 ? "BCE" : "CE"}`;
const dateSpan = value => value === null || value === 0 || value === 9999 ? "Unknown" : `${value} ${value === 1 ? "year" : "years"}`;
function RoadRecordCard({
  record,
  onClose
}) {
  return /*#__PURE__*/_jsxs("article", {
    className: "landscape-record landscape-road-record",
    "aria-label": "Selected road source record",
    "aria-live": "polite",
    children: [/*#__PURE__*/_jsx("button", {
      "aria-label": "Close road record",
      onClick: onClose,
      children: "\xD7"
    }), /*#__PURE__*/_jsxs("span", {
      className: "small-caps",
      children: ["Itiner-e road source \xB7 segment ", record.fid]
    }), /*#__PURE__*/_jsx("h3", {
      children: record.Name || "Unnamed road segment"
    }), /*#__PURE__*/_jsx("p", {
      children: record.Type || "Road type unknown"
    }), /*#__PURE__*/_jsxs("dl", {
      className: "landscape-road-fields",
      children: [/*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("dt", {
          children: "Alignment certainty"
        }), /*#__PURE__*/_jsx("dd", {
          children: record.Segment_s || "Unknown"
        })]
      }), /*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("dt", {
          children: "Recorded start date"
        }), /*#__PURE__*/_jsxs("dd", {
          children: [roadDate(record.Lower_Date), /*#__PURE__*/_jsxs("small", {
            children: ["Possible existence before this date: ", dateSpan(record.Low_Date_E)]
          })]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("dt", {
          children: "Recorded end date"
        }), /*#__PURE__*/_jsxs("dd", {
          children: [roadDate(record.Upper_Date), /*#__PURE__*/_jsxs("small", {
            children: ["Possible continued use after this date: ", dateSpan(record.Up_Date_E)]
          })]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("dt", {
          children: "Formalization attribution"
        }), /*#__PURE__*/_jsxs("dd", {
          children: [record.Cons_per_e || "Unknown", /*#__PURE__*/_jsx("small", {
            children: "Source field Cons_per_e records the ruler or magistrate associated with formalizing the road. It does not establish first construction."
          })]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("dt", {
          children: "Itinerary"
        }), /*#__PURE__*/_jsx("dd", {
          children: record.Itinerary || "Unknown"
        })]
      }), /*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("dt", {
          children: "Bibliography"
        }), /*#__PURE__*/_jsx("dd", {
          children: record.Bibliograp || "Not supplied"
        })]
      })]
    }), /*#__PURE__*/_jsx("p", {
      className: "landscape-road-limit",
      children: "Alignment certainty concerns the mapped course. The dates and attribution do not demonstrate use of this segment in the scroll\u2019s period or identify a scroll route. Unknown bounds and spans remain unknown."
    }), /*#__PURE__*/_jsxs("details", {
      className: "landscape-road-raw",
      children: [/*#__PURE__*/_jsx("summary", {
        children: "Original chronology fields"
      }), /*#__PURE__*/_jsx("dl", {
        children: ["Lower_Date", "Low_Date_E", "Upper_Date", "Up_Date_E", "Cons_per_e"].map(key => /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("dt", {
            children: key
          }), /*#__PURE__*/_jsx("dd", {
            children: record[key] === null ? "Missing in extract" : String(record[key])
          })]
        }, key))
      }), /*#__PURE__*/_jsx("p", {
        children: "The source\u2019s 9999 date sentinel is shown as missing. Zero means uncertainty, including in the span fields; it is not a zero-error estimate. Negative dates are BCE."
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "landscape-road-source-links",
      children: [/*#__PURE__*/_jsxs("a", {
        href: roadDatasetUrl,
        target: "_blank",
        rel: "noreferrer",
        children: ["Open source dataset ", /*#__PURE__*/_jsx(ExternalLink, {
          size: 12
        })]
      }), /*#__PURE__*/_jsxs("a", {
        href: roadFieldDescriptionUrl,
        target: "_blank",
        rel: "noreferrer",
        children: ["Verified field definitions ", /*#__PURE__*/_jsx(ExternalLink, {
          size: 12
        })]
      }), /*#__PURE__*/_jsxs("a", {
        href: "https://www.nature.com/articles/s41597-025-06140-z",
        target: "_blank",
        rel: "noreferrer",
        children: ["Dataset paper ", /*#__PURE__*/_jsx(ExternalLink, {
          size: 12
        })]
      })]
    })]
  });
}
export function SurveyPointCard({
  record,
  onClose
}) {
  var _record$cave;
  const comparison = caveSurvey.comparisons.find(item => item.point === record.point);
  const coordinates = caveSurvey.features.find(item => item.properties.point === record.point).geometry.coordinates;
  return /*#__PURE__*/_jsxs("article", {
    className: "landscape-record landscape-survey-record",
    "aria-label": "Selected 1952 survey point",
    "aria-live": "polite",
    children: [/*#__PURE__*/_jsx("button", {
      "aria-label": "Close survey point",
      onClick: onClose,
      children: "\xD7"
    }), /*#__PURE__*/_jsxs("span", {
      className: "small-caps",
      children: ["1952 cave survey \xB7 point ", record.point]
    }), /*#__PURE__*/_jsx("h3", {
      children: (_record$cave = record.cave) !== null && _record$cave !== void 0 ? _record$cave : `Survey point ${record.point}`
    }), /*#__PURE__*/_jsx("p", {
      children: "1952 survey point (de Vaux, RB 60 pl. XX). Estimated digitization and map uncertainty: \xB130 m (1\u03C3); about \xB160 m at 95%. These estimates do not resolve disagreement with another source."
    }), /*#__PURE__*/_jsxs("dl", {
      className: "landscape-road-fields",
      children: [/*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("dt", {
          children: "Printed number"
        }), /*#__PURE__*/_jsxs("dd", {
          children: [record.point, /*#__PURE__*/_jsxs("small", {
            children: ["Label confidence: ", record.label_confidence, ". Dot identification: ", record.dot_confidence, "."]
          })]
        })]
      }), record.point !== 8 && /*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("dt", {
          children: "From point 8 (3Q)"
        }), /*#__PURE__*/_jsxs("dd", {
          children: [record.dist_to_8_m.toLocaleString("en"), " m", /*#__PURE__*/_jsx("small", {
            children: "Map distance; about \xB130 m between nearby points."
          })]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("dt", {
          children: "Palestine grid"
        }), /*#__PURE__*/_jsxs("dd", {
          children: [record.pal_e_km, " E \xB7 ", record.pal_n_km, " N km"]
        })]
      })]
    }), comparison && /*#__PURE__*/_jsxs("section", {
      "aria-label": "Cave coordinate comparison",
      children: [/*#__PURE__*/_jsxs("h4", {
        children: ["Two source positions for ", comparison.siglum]
      }), /*#__PURE__*/_jsxs("p", {
        children: ["The IAA CaveAtlas point lies ", /*#__PURE__*/_jsxs("strong", {
          children: [comparison.offset_m, " m"]
        }), " from this digitized de Vaux point. Both are shown; the offset exceeds the historical map\u2019s estimated uncertainty."]
      }), /*#__PURE__*/_jsxs("dl", {
        className: "landscape-road-fields",
        children: [/*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("dt", {
            children: "De Vaux map \xB7 WGS84"
          }), /*#__PURE__*/_jsxs("dd", {
            children: [coordinates[1], " N, ", coordinates[0], " E"]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("dt", {
            children: "IAA CaveAtlas \xB7 WGS84"
          }), /*#__PURE__*/_jsxs("dd", {
            children: [comparison.coordinates[1], " N, ", comparison.coordinates[0], " E"]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("dt", {
            children: "IAA original grid \xB7 EPSG:2039"
          }), /*#__PURE__*/_jsxs("dd", {
            children: [comparison.itm_e, " E \xB7 ", comparison.itm_n, " N m", /*#__PURE__*/_jsxs("small", {
              children: ["Object ", comparison.iaa_objectid, "; positional accuracy unspecified in the extract."]
            })]
          })]
        })]
      }), /*#__PURE__*/_jsx("p", {
        children: "Identity is matched by the cave siglum. The discrepancy remains unresolved; neither point establishes the exact cave entrance or findspot. Candidate anchors and confidence are unchanged."
      }), /*#__PURE__*/_jsxs("a", {
        href: `${iaaFolder}/README.md`,
        target: "_blank",
        rel: "noreferrer",
        children: ["IAA source comparison and limits ", /*#__PURE__*/_jsx(ExternalLink, {
          size: 12
        })]
      })]
    }), record.djd3 && /*#__PURE__*/_jsxs("p", {
      children: [/*#__PURE__*/_jsxs("strong", {
        children: ["DJD III (1962), site ", record.point, ":"]
      }), " ", record.djd3, record.label_confidence !== "sure" && " This applies only if the printed number is read correctly."]
    }), /*#__PURE__*/_jsx("p", {
      className: "landscape-survey-limit",
      children: "The dot shows where de Vaux\u2019s 1953 map placed this site; the map states no survey method. It is a survey point, not a candidate place for a scroll entry, and it does not locate a cave mouth or find spot."
    }), /*#__PURE__*/_jsxs("div", {
      className: "landscape-road-source-links",
      children: [/*#__PURE__*/_jsxs("a", {
        href: `${surveyFolder}/README.md`,
        target: "_blank",
        rel: "noreferrer",
        children: ["Digitization and error budget ", /*#__PURE__*/_jsx(ExternalLink, {
          size: 12
        })]
      }), /*#__PURE__*/_jsxs("a", {
        href: `${surveyFolder}/devaux1952_cave_points.csv`,
        target: "_blank",
        rel: "noreferrer",
        children: ["Point table ", /*#__PURE__*/_jsx(ExternalLink, {
          size: 12
        })]
      })]
    })]
  });
}
function mapStyle(layer) {
  const source = landscapeLayers[layer];
  return {
    version: 8,
    sources: {
      landscape: {
        type: "raster",
        tiles: [source.tiles],
        tileSize: 256,
        maxzoom: source.maxZoom,
        attribution: source.attribution
      }
    },
    layers: [{
      id: "paper",
      type: "background",
      paint: {
        "background-color": "#eee8d8"
      }
    }, {
      id: "landscape",
      type: "raster",
      source: "landscape",
      paint: {
        "raster-fade-duration": 120
      }
    }]
  };
}
function Comparison({
  place,
  left,
  right,
  showFeatures,
  showRoads,
  showSurvey,
  onRecord,
  onRoad,
  onSurvey
}) {
  const before = useRef(null),
    after = useRef(null),
    frame = useRef(null);
  const maps = useRef([]),
    latest = useRef({
      left,
      right,
      showFeatures,
      showRoads,
      showSurvey,
      place,
      onRecord,
      onRoad,
      onSurvey
    });
  useEffect(() => {
    latest.current = {
      left,
      right,
      showFeatures,
      showRoads,
      showSurvey,
      place,
      onRecord,
      onRoad,
      onSurvey
    };
  }, [left, right, showFeatures, showRoads, showSurvey, place, onRecord, onRoad, onSurvey]);
  const [split, setSplit] = useState(50),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  function fit() {
    const target = latest.current.place;
    for (const map of maps.current) map.jumpTo({
      center: (target === null || target === void 0 ? void 0 : target.lon) != null && target.lat != null ? [target.lon, target.lat] : [35.39, 31.82],
      zoom: (target === null || target === void 0 ? void 0 : target.lat) != null ? 14.3 : 10.3,
      bearing: 0,
      pitch: 0
    });
  }
  useEffect(() => {
    let gone = false,
      locked = false,
      loaded = 0;
    let observer;
    const timeouts = [];
    async function start() {
      try {
        const lib = await import("/CopperScroll/atlas-site/assets/maplibre-gl-CCHJmEuA.js");
        if (gone || !before.current || !after.current) return;
        lib.setWorkerUrl(`${base}maplibre/maplibre-gl-worker.mjs`);
        const p = latest.current.place;
        const center = (p === null || p === void 0 ? void 0 : p.lon) != null && p.lat != null ? [p.lon, p.lat] : [35.39, 31.82];
        const instances = [before.current, after.current].map((container, index) => new lib.Map({
          container,
          style: mapStyle(index === 0 ? latest.current.left : latest.current.right),
          center,
          zoom: (p === null || p === void 0 ? void 0 : p.lat) != null ? 14.3 : 10.3,
          minZoom: 7,
          maxZoom: 18,
          attributionControl: false,
          renderWorldCopies: false,
          keyboard: true
        }));
        maps.current = instances;
        const addContext = map => {
          if (!map.getSource("records")) map.addSource("records", {
            type: "geojson",
            data: sourceCollection
          });
          if (!map.getSource("roads")) map.addSource("roads", {
            type: "geojson",
            data: roadCollection
          });
          if (!map.getLayer("road-certain")) {
            map.addLayer({
              id: "road-certain",
              source: "roads",
              type: "line",
              filter: ["==", ["get", "Segment_s"], "Certain"],
              paint: {
                "line-color": "#725998",
                "line-width": 3
              },
              layout: {
                visibility: latest.current.showRoads ? "visible" : "none"
              }
            });
            map.addLayer({
              id: "road-uncertain",
              source: "roads",
              type: "line",
              filter: ["!=", ["get", "Segment_s"], "Certain"],
              paint: {
                "line-color": "#725998",
                "line-width": 2.5,
                "line-dasharray": [3, 3]
              },
              layout: {
                visibility: latest.current.showRoads ? "visible" : "none"
              }
            });
          }
          if (!map.getLayer("record-points")) map.addLayer({
            id: "record-points",
            source: "records",
            type: "circle",
            paint: {
              "circle-radius": 5,
              "circle-color": ["match", ["get", "state_2025"], "built_over_2025", "#a66037", "visible_2025", "#2e6454", "#77796e"],
              "circle-stroke-color": "#fff",
              "circle-stroke-width": 1.5
            },
            layout: {
              visibility: latest.current.showFeatures ? "visible" : "none"
            }
          });
          if (!map.getSource("cave-survey")) map.addSource("cave-survey", {
            type: "geojson",
            data: surveyCollection
          });
          if (!map.getSource("cave-iaa-comparison")) map.addSource("cave-iaa-comparison", {
            type: "geojson",
            data: comparisonCollection
          });
          for (const {
            properties
          } of caveSurvey.features) {
            const id = `survey-label-${properties.point}`;
            const image = map.hasImage(id) ? null : surveyLabelImage(properties.label, properties.point === 8);
            if (image) map.addImage(id, image, {
              pixelRatio: 2
            });
          }
          for (const record of caveSurvey.comparisons) {
            const id = `survey-iaa-label-${record.point}`;
            const image = map.hasImage(id) ? null : surveyLabelImage(`${record.siglum} · IAA`, false);
            if (image) map.addImage(id, image, {
              pixelRatio: 2
            });
          }
          if (!map.getLayer("survey-points")) {
            const visibility = latest.current.showSurvey ? "visible" : "none";
            map.addLayer({
              id: "survey-ring-95",
              source: "cave-survey",
              type: "circle",
              paint: {
                "circle-radius": surveyRadius(60),
                "circle-color": "#22384f",
                "circle-opacity": .05,
                "circle-stroke-color": "#22384f",
                "circle-stroke-width": .75,
                "circle-stroke-opacity": .25,
                "circle-pitch-alignment": "map"
              },
              layout: {
                visibility
              }
            });
            map.addLayer({
              id: "survey-ring-1s",
              source: "cave-survey",
              type: "circle",
              paint: {
                "circle-radius": surveyRadius(30),
                "circle-opacity": 0,
                "circle-stroke-color": "#22384f",
                "circle-stroke-width": 1,
                "circle-stroke-opacity": .45,
                "circle-pitch-alignment": "map"
              },
              layout: {
                visibility
              }
            });
            map.addLayer({
              id: "survey-points",
              source: "cave-survey",
              type: "circle",
              paint: {
                "circle-radius": ["case", ["==", ["get", "point"], 8], 6, 4.5],
                "circle-color": ["case", ["==", ["get", "point"], 8], "#9a4d21", "#22384f"],
                "circle-stroke-color": "#fff",
                "circle-stroke-width": 1.5
              },
              layout: {
                visibility
              }
            });
            map.addLayer({
              id: "survey-labels",
              source: "cave-survey",
              type: "symbol",
              layout: {
                "icon-image": ["concat", "survey-label-", ["to-string", ["get", "point"]]],
                "icon-anchor": "left",
                "icon-offset": [5, 0],
                "icon-padding": 0,
                "symbol-sort-key": ["case", ["==", ["get", "point"], 8], 0, 1],
                visibility
              }
            });
            map.addLayer({
              id: "survey-iaa-links",
              source: "cave-iaa-comparison",
              type: "line",
              filter: ["==", ["geometry-type"], "LineString"],
              paint: {
                "line-color": "#6d4590",
                "line-width": 2,
                "line-dasharray": [3, 2]
              },
              layout: {
                visibility
              }
            });
            map.addLayer({
              id: "survey-iaa-points",
              source: "cave-iaa-comparison",
              type: "circle",
              filter: ["==", ["geometry-type"], "Point"],
              paint: {
                "circle-radius": 6,
                "circle-color": "#6d4590",
                "circle-stroke-color": "#fff",
                "circle-stroke-width": 2
              },
              layout: {
                visibility
              }
            });
            map.addLayer({
              id: "survey-iaa-labels",
              source: "cave-iaa-comparison",
              type: "symbol",
              filter: ["==", ["geometry-type"], "Point"],
              layout: {
                "icon-image": ["concat", "survey-iaa-label-", ["to-string", ["get", "point"]]],
                "icon-anchor": "left",
                "icon-offset": [5, 0],
                "icon-padding": 0,
                visibility
              }
            });
          }
          const selected = latest.current.place;
          const anchor = {
            type: "FeatureCollection",
            features: (selected === null || selected === void 0 ? void 0 : selected.lat) != null && selected.lon != null ? [{
              type: "Feature",
              geometry: {
                type: "Point",
                coordinates: [selected.lon, selected.lat]
              },
              properties: {}
            }] : []
          };
          if (!map.getSource("anchor")) map.addSource("anchor", {
            type: "geojson",
            data: anchor
          });
          if (!map.getLayer("anchor-point")) map.addLayer({
            id: "anchor-point",
            source: "anchor",
            type: "circle",
            paint: {
              "circle-radius": 8,
              "circle-color": "#e4be78",
              "circle-stroke-color": "#192e2d",
              "circle-stroke-width": 2
            }
          });
        };
        instances.forEach((map, index) => {
          map.addControl(new lib.AttributionControl({
            compact: true
          }), index === 0 ? "bottom-left" : "bottom-right");
          map.addControl(new lib.ScaleControl({
            maxWidth: 100,
            unit: "metric"
          }), "bottom-left");
          map.on("load", () => {
            if (gone) return;
            addContext(map);
            loaded++;
            if (loaded === 2) setReady(true);
          });
          map.on("style.load", () => {
            if (!gone) addContext(map);
          });
          map.on("move", () => {
            if (locked || gone) return;
            locked = true;
            const other = instances[1 - index];
            other.jumpTo({
              center: map.getCenter(),
              zoom: map.getZoom(),
              bearing: map.getBearing(),
              pitch: map.getPitch()
            });
            locked = false;
          });
          map.on("click", event => {
            var _hits$;
            if (!latest.current.showRoads) return;
            const pointLayers = ["record-points", "survey-points", "survey-iaa-points"].filter(id => !!map.getLayer(id));
            if (pointLayers.length && map.queryRenderedFeatures(event.point, {
              layers: pointLayers
            }).length) return;
            const layers = ["road-certain", "road-uncertain"].filter(id => !!map.getLayer(id));
            if (!layers.length) return;
            const hits = map.queryRenderedFeatures([[event.point.x - 5, event.point.y - 5], [event.point.x + 5, event.point.y + 5]], {
              layers
            });
            const fid = Number((_hits$ = hits[0]) === null || _hits$ === void 0 || (_hits$ = _hits$.properties) === null || _hits$ === void 0 ? void 0 : _hits$.fid);
            const row = roads.features.find(feature => feature.properties.fid === fid);
            if (row) latest.current.onRoad(row.properties);
          });
          map.on("click", "record-points", event => {
            var _event$features, _row$properties;
            const id = (_event$features = event.features) === null || _event$features === void 0 || (_event$features = _event$features[0]) === null || _event$features === void 0 || (_event$features = _event$features.properties) === null || _event$features === void 0 ? void 0 : _event$features.item_id;
            const row = features.features.find(f => f.properties.item_id === id);
            latest.current.onRecord((_row$properties = row === null || row === void 0 ? void 0 : row.properties) !== null && _row$properties !== void 0 ? _row$properties : null);
          });
          map.on("mouseenter", "record-points", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "record-points", () => {
            map.getCanvas().style.cursor = "";
          });
          map.on("click", "survey-points", event => {
            var _event$features2, _row$properties2;
            const point = Number((_event$features2 = event.features) === null || _event$features2 === void 0 || (_event$features2 = _event$features2[0]) === null || _event$features2 === void 0 || (_event$features2 = _event$features2.properties) === null || _event$features2 === void 0 ? void 0 : _event$features2.point);
            const row = caveSurvey.features.find(f => f.properties.point === point);
            latest.current.onSurvey((_row$properties2 = row === null || row === void 0 ? void 0 : row.properties) !== null && _row$properties2 !== void 0 ? _row$properties2 : null);
          });
          map.on("mouseenter", "survey-points", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "survey-points", () => {
            map.getCanvas().style.cursor = "";
          });
          map.on("click", "survey-iaa-points", event => {
            var _event$features3, _row$properties3;
            const point = Number((_event$features3 = event.features) === null || _event$features3 === void 0 || (_event$features3 = _event$features3[0]) === null || _event$features3 === void 0 || (_event$features3 = _event$features3.properties) === null || _event$features3 === void 0 ? void 0 : _event$features3.point);
            const row = caveSurvey.features.find(f => f.properties.point === point);
            latest.current.onSurvey((_row$properties3 = row === null || row === void 0 ? void 0 : row.properties) !== null && _row$properties3 !== void 0 ? _row$properties3 : null);
          });
          map.on("mouseenter", "survey-iaa-points", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "survey-iaa-points", () => {
            map.getCanvas().style.cursor = "";
          });
          for (const id of ["road-certain", "road-uncertain"]) {
            map.on("mouseenter", id, () => {
              map.getCanvas().style.cursor = "pointer";
            });
            map.on("mouseleave", id, () => {
              map.getCanvas().style.cursor = "";
            });
          }
          map.on("error", () => {
            if (!gone) setError("Some map tiles could not load. The source photographs and catalogue remain available.");
          });
          timeouts.push(setTimeout(() => {
            if (!gone && !map.loaded()) setError("Map tiles are taking longer than expected. Try reloading the comparison or open a source photograph.");
          }, 15000));
        });
        observer = new ResizeObserver(() => instances.forEach(map => map.resize()));
        if (frame.current) observer.observe(frame.current);
      } catch {
        if (!gone) setError("The comparison map could not open in this browser. Source photographs remain available.");
      }
    }
    void start();
    return () => {
      var _observer;
      gone = true;
      (_observer = observer) === null || _observer === void 0 || _observer.disconnect();
      timeouts.forEach(clearTimeout);
      maps.current.forEach(map => map.remove());
      maps.current = [];
    };
  }, [retry]);
  useEffect(() => {
    if (ready) {
      var _maps$current$, _maps$current$2;
      (_maps$current$ = maps.current[0]) === null || _maps$current$ === void 0 || _maps$current$.setStyle(mapStyle(left));
      (_maps$current$2 = maps.current[1]) === null || _maps$current$2 === void 0 || _maps$current$2.setStyle(mapStyle(right));
    }
  }, [left, right, ready]);
  useEffect(() => {
    if (!ready) return;
    fit();
    for (const map of maps.current) {
      const source = map.getSource("anchor");
      source === null || source === void 0 || source.setData({
        type: "FeatureCollection",
        features: (place === null || place === void 0 ? void 0 : place.lat) != null && place.lon != null ? [{
          type: "Feature",
          geometry: {
            type: "Point",
            coordinates: [place.lon, place.lat]
          },
          properties: {}
        }] : []
      });
    }
  }, [place === null || place === void 0 ? void 0 : place.id, place === null || place === void 0 ? void 0 : place.lat, place === null || place === void 0 ? void 0 : place.lon, ready]);
  useEffect(() => {
    for (const map of maps.current) {
      if (map.getLayer("record-points")) map.setLayoutProperty("record-points", "visibility", showFeatures ? "visible" : "none");
      for (const id of ["road-certain", "road-uncertain"]) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", showRoads ? "visible" : "none");
      for (const id of surveyLayerIds) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", showSurvey ? "visible" : "none");
    }
  }, [showFeatures, showRoads, showSurvey, ready]);
  return /*#__PURE__*/_jsxs("div", {
    className: "landscape-comparison",
    ref: frame,
    children: [/*#__PURE__*/_jsx("div", {
      className: "landscape-map",
      ref: before,
      "aria-label": `Earlier map: ${landscapeLayers[left].label}`
    }), /*#__PURE__*/_jsx("div", {
      className: "landscape-map landscape-after",
      ref: after,
      style: {
        clipPath: `inset(0 0 0 ${split}%)`
      },
      "aria-label": `Comparison map: ${landscapeLayers[right].label}`
    }), /*#__PURE__*/_jsx("div", {
      className: "landscape-map-label before",
      children: landscapeLayers[left].short
    }), /*#__PURE__*/_jsx("div", {
      className: "landscape-map-label after",
      children: landscapeLayers[right].short
    }), /*#__PURE__*/_jsx("div", {
      className: "landscape-divider",
      style: {
        left: `${split}%`
      },
      "aria-hidden": "true",
      children: /*#__PURE__*/_jsx("span", {
        children: /*#__PURE__*/_jsx(ArrowLeftRight, {
          size: 17
        })
      })
    }), /*#__PURE__*/_jsxs("div", {
      className: "landscape-swipe",
      children: [/*#__PURE__*/_jsxs("label", {
        htmlFor: "landscape-divider",
        children: ["Reveal earlier map ", /*#__PURE__*/_jsxs("span", {
          children: [split, "%"]
        })]
      }), /*#__PURE__*/_jsx("input", {
        id: "landscape-divider",
        type: "range",
        min: 5,
        max: 95,
        value: split,
        onChange: event => setSplit(+event.target.value)
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "landscape-map-tools",
      children: [/*#__PURE__*/_jsx("button", {
        "aria-label": "Zoom comparison in",
        onClick: () => {
          var _maps$current$3;
          return (_maps$current$3 = maps.current[0]) === null || _maps$current$3 === void 0 ? void 0 : _maps$current$3.zoomIn();
        },
        children: /*#__PURE__*/_jsx(Plus, {
          size: 17
        })
      }), /*#__PURE__*/_jsx("button", {
        "aria-label": "Zoom comparison out",
        onClick: () => {
          var _maps$current$4;
          return (_maps$current$4 = maps.current[0]) === null || _maps$current$4 === void 0 ? void 0 : _maps$current$4.zoomOut();
        },
        children: /*#__PURE__*/_jsx(Minus, {
          size: 17
        })
      }), /*#__PURE__*/_jsx("button", {
        "aria-label": "Return to selected place",
        onClick: fit,
        children: /*#__PURE__*/_jsx(LocateFixed, {
          size: 17
        })
      })]
    }), (!ready || error) && /*#__PURE__*/_jsxs("div", {
      className: "landscape-map-status",
      role: "status",
      children: [error || "Loading historical maps…", error && /*#__PURE__*/_jsxs("button", {
        onClick: () => {
          setReady(false);
          setError("");
          setRetry(n => n + 1);
        },
        children: [/*#__PURE__*/_jsx(RotateCcw, {
          size: 13
        }), "Reload maps"]
      })]
    }), /*#__PURE__*/_jsx("span", {
      className: "landscape-anchor-note",
      children: "Gold dot: approximate site anchor"
    })]
  });
}
export default function AtlasLandscape({
  entry,
  place,
  onDossier
}) {
  var _ref, _photoList$find, _place$shortName;
  const [tab, setTab] = useState("comparison"),
    [epoch, setEpoch] = useState("1940s");
  const [left, setLeft] = useState("mandate"),
    [right, setRight] = useState("modern");
  const [showFeatures, setShowFeatures] = useState(false),
    [showRoads, setShowRoads] = useState(false),
    [showSurvey, setShowSurvey] = useState(false);
  const [record, setRecord] = useState(null);
  const [roadRecord, setRoadRecord] = useState(null);
  const [surveyRecord, setSurveyRecord] = useState(null);
  const [photoId, setPhotoId] = useState(null),
    [zoom, setZoom] = useState(1),
    [imageFailed, setImageFailed] = useState(false);
  const [selectionPlaceId, setSelectionPlaceId] = useState(place === null || place === void 0 ? void 0 : place.id);
  const photoList = archivePhotographs.filter(photo => epoch !== "1918" && epoch !== "1967" || photo.year === epoch);
  const photo = (_ref = (_photoList$find = photoList.find(photo => photo.id === photoId)) !== null && _photoList$find !== void 0 ? _photoList$find : photoList.find(photo => {
    var _place$id;
    return photo.placeIds.includes((_place$id = place === null || place === void 0 ? void 0 : place.id) !== null && _place$id !== void 0 ? _place$id : "");
  })) !== null && _ref !== void 0 ? _ref : photoList[0];
  const localRecords = features.features.filter(feature => feature.properties.place_id === (place === null || place === void 0 ? void 0 : place.id));
  const [displayedPhotoId, setDisplayedPhotoId] = useState(photo === null || photo === void 0 ? void 0 : photo.id);
  if (selectionPlaceId !== (place === null || place === void 0 ? void 0 : place.id)) {
    setSelectionPlaceId(place === null || place === void 0 ? void 0 : place.id);
    setPhotoId(null);
    setZoom(1);
    setImageFailed(false);
    setRecord(null);
    setRoadRecord(null);
    setSurveyRecord(null);
  }
  if (displayedPhotoId !== (photo === null || photo === void 0 ? void 0 : photo.id)) {
    setDisplayedPhotoId(photo === null || photo === void 0 ? void 0 : photo.id);
    setZoom(1);
    setImageFailed(false);
  }
  function chooseMapRecord(next) {
    setRecord(next);
    setRoadRecord(null);
    setSurveyRecord(null);
  }
  function chooseRoadRecord(next) {
    setRoadRecord(next);
    setRecord(null);
    setSurveyRecord(null);
  }
  function chooseSurveyRecord(next) {
    setSurveyRecord(next);
    setRecord(null);
    setRoadRecord(null);
  }
  function chooseEpoch(id) {
    setEpoch(id);
    setRecord(null);
    setRoadRecord(null);
    setSurveyRecord(null);
    setPhotoId(null);
    setZoom(1);
    setImageFailed(false);
  }
  function chooseView(id) {
    setTab(id);
    setRecord(null);
    setRoadRecord(null);
    setSurveyRecord(null);
    if (id === "photographs" && epoch !== "1918" && epoch !== "1967") chooseEpoch("1967");
    if (id === "sources" && epoch !== "1974" && epoch !== "1978") chooseEpoch("1974");
  }
  return /*#__PURE__*/_jsxs("div", {
    className: "landscape-view",
    children: [/*#__PURE__*/_jsxs("header", {
      className: "landscape-heading",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "landscape-title",
        children: [/*#__PURE__*/_jsxs("span", {
          className: "small-caps",
          children: ["Landscapes \xB7 Entry ", entry.id]
        }), /*#__PURE__*/_jsx("h2", {
          children: (_place$shortName = place === null || place === void 0 ? void 0 : place.shortName) !== null && _place$shortName !== void 0 ? _place$shortName : "A regional view"
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "landscape-heading-actions",
        children: [/*#__PURE__*/_jsxs("select", {
          "aria-label": "Landscape view",
          value: tab,
          onChange: e => chooseView(e.target.value),
          children: [/*#__PURE__*/_jsx("option", {
            value: "comparison",
            children: "Map comparison"
          }), /*#__PURE__*/_jsx("option", {
            value: "photographs",
            children: "Archive photographs"
          }), /*#__PURE__*/_jsx("option", {
            value: "sources",
            children: "Source library"
          })]
        }), onDossier && /*#__PURE__*/_jsxs("button", {
          className: "landscape-dossier",
          onClick: onDossier,
          children: ["Place dossier ", /*#__PURE__*/_jsx(ExternalLink, {
            size: 13
          })]
        })]
      })]
    }), /*#__PURE__*/_jsx("div", {
      className: "landscape-toolbar",
      children: tab === "comparison" ? /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsxs("div", {
          className: "landscape-selectors",
          children: [/*#__PURE__*/_jsxs("label", {
            children: ["Earlier", /*#__PURE__*/_jsx("select", {
              "aria-label": "Earlier landscape layer",
              value: left,
              onChange: e => {
                setLeft(e.target.value);
                setEpoch(e.target.value === "swp" ? "1880" : e.target.value === "mandate" ? "1940s" : "present");
              },
              children: Object.entries(landscapeLayers).map(([id, layer]) => /*#__PURE__*/_jsx("option", {
                value: id,
                children: layer.label
              }, id))
            })]
          }), /*#__PURE__*/_jsx(ArrowLeftRight, {
            size: 14,
            "aria-hidden": "true"
          }), /*#__PURE__*/_jsxs("label", {
            children: ["Compare with", /*#__PURE__*/_jsx("select", {
              "aria-label": "Comparison landscape layer",
              value: right,
              onChange: e => setRight(e.target.value),
              children: Object.entries(landscapeLayers).map(([id, layer]) => /*#__PURE__*/_jsx("option", {
                value: id,
                children: layer.label
              }, id))
            })]
          })]
        }), /*#__PURE__*/_jsxs("details", {
          className: "landscape-layer-tools",
          onKeyDown: event => {
            if (event.key === "Escape") event.currentTarget.open = false;
          },
          children: [/*#__PURE__*/_jsxs("summary", {
            children: [/*#__PURE__*/_jsx(Layers, {
              size: 14
            }), "Map layers"]
          }), /*#__PURE__*/_jsxs("div", {
            className: "landscape-layer-panel",
            children: [/*#__PURE__*/_jsxs("div", {
              className: "landscape-context-controls",
              children: [!!features.features.length && /*#__PURE__*/_jsxs("label", {
                children: [/*#__PURE__*/_jsx("input", {
                  type: "checkbox",
                  checked: showFeatures,
                  onChange: e => {
                    setShowFeatures(e.target.checked);
                    if (!e.target.checked) setRecord(null);
                  }
                }), "1940s map records"]
              }), /*#__PURE__*/_jsxs("label", {
                children: [/*#__PURE__*/_jsx("input", {
                  type: "checkbox",
                  checked: showRoads,
                  onChange: e => {
                    setShowRoads(e.target.checked);
                    if (!e.target.checked) setRoadRecord(null);
                  }
                }), "Roman road context"]
              }), !!caveSurvey.features.length && /*#__PURE__*/_jsxs("label", {
                children: [/*#__PURE__*/_jsx("input", {
                  type: "checkbox",
                  checked: showSurvey,
                  onChange: e => {
                    setShowSurvey(e.target.checked);
                    if (!e.target.checked) setSurveyRecord(null);
                  }
                }), "1952 cave survey (de Vaux)"]
              }), !caveSurvey.features.length && /*#__PURE__*/_jsx("a", {
                href: base + "inventory.html?entry=" + entry.id,
                children: "1952 survey \xB7 locations withheld"
              })]
            }), showFeatures && /*#__PURE__*/_jsxs("div", {
              className: "landscape-context-note",
              children: [/*#__PURE__*/_jsx("span", {
                className: "landscape-dot visible"
              }), "Visible in 2025 review ", /*#__PURE__*/_jsx("span", {
                className: "landscape-dot built"
              }), "Built over ", /*#__PURE__*/_jsx("span", {
                className: "landscape-dot unknown"
              }), "Other / unknown. Points record map labels or symbols, with positional uncertainty; the map supplies no ancient date."]
            }), showRoads && /*#__PURE__*/_jsxs("div", {
              className: "landscape-context-note",
              children: [/*#__PURE__*/_jsx("span", {
                className: "road-key certain"
              }), "Certain alignment ", /*#__PURE__*/_jsx("span", {
                className: "road-key uncertain"
              }), "Conjectured / hypothetical alignment. Select a road to inspect its dates and sources. Itiner-e supplies Roman-period context; dates vary or are unknown. ", /*#__PURE__*/_jsx("a", {
                href: roadDatasetUrl,
                target: "_blank",
                rel: "noreferrer",
                children: "de Soto et al. 2025 \xB7 CC BY 4.0"
              })]
            }), showSurvey && /*#__PURE__*/_jsxs("div", {
              className: "landscape-context-note",
              children: [/*#__PURE__*/_jsx("span", {
                className: "landscape-dot survey"
              }), "1952 survey point ", /*#__PURE__*/_jsx("span", {
                className: "landscape-dot survey-cave3"
              }), "Point 8: Cave 3 (3Q), where the Copper Scroll was found ", /*#__PURE__*/_jsx("span", {
                className: "survey-ring-key"
              }), "Estimated map uncertainty: \xB130 m (1\u03C3) and \xB160 m (95%). Purple points: IAA positions for 3Q and 1Q, with dashed lines showing unresolved source offsets; IAA positional accuracy is unspecified. The rings describe the historical map estimate, not verified cave-mouth accuracy. The 27 legible numbered sites on de Vaux\u2019s map of the March 1952 cliff survey (RB 60, 1953, pl. XX) remain unchanged. Select either source point to compare coordinates. ", /*#__PURE__*/_jsx("a", {
                href: `${surveyFolder}/README.md`,
                target: "_blank",
                rel: "noreferrer",
                children: "Digitization and error budget"
              })]
            }), /*#__PURE__*/_jsxs("details", {
              className: "landscape-details",
              children: [/*#__PURE__*/_jsx("summary", {
                children: "Source dates and alignment"
              }), /*#__PURE__*/_jsx("p", {
                children: landscapeLayers[left].note
              }), /*#__PURE__*/_jsx("p", {
                children: landscapeLayers[right].note
              }), (place === null || place === void 0 ? void 0 : place.id) === "tell_es_sultan" && /*#__PURE__*/_jsx("p", {
                children: "The existing Tell es-Sultan feature registration failed its positional check (about 49 m). It supplies no tested feature geometry here."
              }), /*#__PURE__*/_jsx("a", {
                href: `${repo}/research/regional/mandate_maps/README.md`,
                target: "_blank",
                rel: "noreferrer",
                children: "Read the map review"
              })]
            }), localRecords.length > 0 && /*#__PURE__*/_jsxs("details", {
              className: "landscape-details",
              children: [/*#__PURE__*/_jsxs("summary", {
                children: ["Map records around ", place === null || place === void 0 ? void 0 : place.shortName]
              }), /*#__PURE__*/_jsx("div", {
                className: "landscape-record-list",
                children: localRecords.map(feature => /*#__PURE__*/_jsxs("button", {
                  onClick: event => {
                    setShowFeatures(true);
                    chooseMapRecord(feature.properties);
                    const tools = event.currentTarget.closest(".landscape-layer-tools");
                    if (tools instanceof HTMLDetailsElement) tools.open = false;
                  },
                  children: [/*#__PURE__*/_jsx("strong", {
                    children: feature.properties.label_as_printed || feature.properties.feature_class
                  }), /*#__PURE__*/_jsxs("small", {
                    children: [feature.properties.feature_class, " \xB7 ", stateLabel(feature.properties.state_2025)]
                  })]
                }, feature.id))
              })]
            })]
          })]
        })]
      }) : /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsxs("label", {
          className: "landscape-date-select",
          children: ["Date", /*#__PURE__*/_jsx("select", {
            "aria-label": "Landscape source date",
            value: epoch,
            onChange: e => chooseEpoch(e.target.value),
            children: landscapeEpochs.filter(item => item.kind === (tab === "photographs" ? "photo" : "source")).map(item => /*#__PURE__*/_jsxs("option", {
              value: item.id,
              children: [item.label, " \xB7 ", item.detail]
            }, item.id))
          })]
        }), tab === "photographs" && photo && /*#__PURE__*/_jsx("select", {
          className: "landscape-photo-select",
          "aria-label": "Archive photograph",
          value: photo.id,
          onChange: e => {
            setPhotoId(e.target.value);
            setZoom(1);
            setImageFailed(false);
          },
          children: photoList.map(item => /*#__PURE__*/_jsx("option", {
            value: item.id,
            children: item.title
          }, item.id))
        })]
      })
    }), /*#__PURE__*/_jsx("div", {
      className: "landscape-body",
      "data-view": tab,
      children: tab === "comparison" ? /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsx(Comparison, {
          place: place,
          left: left,
          right: right,
          showFeatures: showFeatures,
          showRoads: showRoads,
          showSurvey: showSurvey,
          onRecord: chooseMapRecord,
          onRoad: chooseRoadRecord,
          onSurvey: chooseSurveyRecord
        }), (record || roadRecord || surveyRecord) && /*#__PURE__*/_jsxs("div", {
          className: "landscape-inspector",
          children: [record && /*#__PURE__*/_jsxs("article", {
            className: "landscape-record",
            children: [/*#__PURE__*/_jsx("button", {
              "aria-label": "Close map record",
              onClick: () => setRecord(null),
              children: "\xD7"
            }), /*#__PURE__*/_jsxs("span", {
              className: "small-caps",
              children: ["1940s map record \xB7 sheet ", record.sheet]
            }), /*#__PURE__*/_jsx("h3", {
              children: record.label_as_printed || record.feature_class
            }), /*#__PURE__*/_jsxs("p", {
              children: [record.feature_class, " \xB7 ", record.anchor_kind.replaceAll("_", " "), " \xB7 position uncertainty ", record.position_error_m, " m."]
            }), /*#__PURE__*/_jsxs("p", {
              children: [/*#__PURE__*/_jsxs("strong", {
                children: [stateLabel(record.state_2025), "."]
              }), " ", record.state_basis]
            }), /*#__PURE__*/_jsx("p", {
              children: record.notes
            }), /*#__PURE__*/_jsxs("a", {
              href: `${repo}/research/regional/mandate_maps/features.csv`,
              target: "_blank",
              rel: "noreferrer",
              children: ["Open source record ", record.item_id]
            })]
          }), roadRecord && /*#__PURE__*/_jsx(RoadRecordCard, {
            record: roadRecord,
            onClose: () => setRoadRecord(null)
          }), surveyRecord && /*#__PURE__*/_jsx(SurveyPointCard, {
            record: surveyRecord,
            onClose: () => setSurveyRecord(null)
          })]
        })]
      }) : tab === "photographs" && photo ? /*#__PURE__*/_jsx(_Fragment, {
        children: /*#__PURE__*/_jsxs("figure", {
          className: "landscape-archive-photo",
          children: [/*#__PURE__*/_jsx("div", {
            className: "landscape-photo-stage",
            children: imageFailed ? /*#__PURE__*/_jsxs("p", {
              role: "status",
              children: ["This source image could not load. ", /*#__PURE__*/_jsx("a", {
                href: photo.source,
                target: "_blank",
                rel: "noreferrer",
                children: "Open its archive record."
              })]
            }) : /*#__PURE__*/_jsx("img", {
              src: `${base}landscapes/${photo.file}`,
              alt: photo.alt,
              style: {
                width: `${zoom * 100}%`,
                maxWidth: "none"
              },
              onError: () => setImageFailed(true)
            }, photo.id)
          }), /*#__PURE__*/_jsxs("div", {
            className: "landscape-photo-tools",
            children: [/*#__PURE__*/_jsx("span", {
              children: "Unregistered source photograph"
            }), /*#__PURE__*/_jsxs("label", {
              children: ["Image zoom", /*#__PURE__*/_jsx("input", {
                "aria-label": "Archive photograph zoom",
                type: "range",
                min: 1,
                max: 3,
                step: .1,
                value: zoom,
                onChange: e => setZoom(+e.target.value)
              })]
            })]
          }), /*#__PURE__*/_jsxs("figcaption", {
            children: [/*#__PURE__*/_jsx("h3", {
              children: photo.title
            }), /*#__PURE__*/_jsxs("p", {
              children: [photo.date, " \xB7 ", photo.credit]
            }), /*#__PURE__*/_jsx("p", {
              children: photo.limit
            }), /*#__PURE__*/_jsxs("a", {
              href: photo.source,
              target: "_blank",
              rel: "noreferrer",
              children: ["Open full source ", /*#__PURE__*/_jsx(ExternalLink, {
                size: 12
              })]
            })]
          })]
        })
      }) : /*#__PURE__*/_jsxs("div", {
        className: "landscape-source-library",
        children: [/*#__PURE__*/_jsx("h3", {
          children: "A dated source, a stated limit"
        }), /*#__PURE__*/_jsx("p", {
          children: "The archive photographs can be inspected now. Satellite film masters require a controlled crop and registration before they can become aligned map layers."
        }), satelliteMissions.filter(mission => epoch === "1974" ? mission.id !== "hexagon-1978" : epoch !== "1978" || mission.id === "hexagon-1978").map(mission => /*#__PURE__*/_jsxs("article", {
          children: [/*#__PURE__*/_jsx("span", {
            className: "small-caps",
            children: mission.date
          }), /*#__PURE__*/_jsx("h4", {
            children: mission.label
          }), /*#__PURE__*/_jsx("p", {
            children: "Film-scan packages are present in the owner\u2019s library. Preview extraction and ground-control registration are pending; no aligned overlay is published."
          }), /*#__PURE__*/_jsxs("a", {
            href: mission.source,
            target: "_blank",
            rel: "noreferrer",
            children: ["Open source packages ", /*#__PURE__*/_jsx(ExternalLink, {
              size: 12
            })]
          })]
        }, mission.id)), /*#__PURE__*/_jsxs("article", {
          children: [/*#__PURE__*/_jsx("span", {
            className: "small-caps",
            children: "Jericho \xB7 sheet 19-14"
          }), /*#__PURE__*/_jsx("h4", {
            children: "The April 1942 overprint"
          }), /*#__PURE__*/_jsx("p", {
            children: "The full sheet preserves its revision history and legend, including caves, cisterns, cemeteries and water or watch towers. Its symbols do not establish feature dates."
          }), /*#__PURE__*/_jsx("a", {
            href: `${base}landscapes/jericho-1942-full.webp`,
            target: "_blank",
            rel: "noreferrer",
            children: "Inspect the complete sheet"
          }), " \xB7 ", /*#__PURE__*/_jsx("a", {
            href: "https://drive.google.com/file/d/12SiWV0aliWn3eXJAIw4OR8Ciw3d3jhxe/view",
            target: "_blank",
            rel: "noreferrer",
            children: "Full-resolution library copy"
          })]
        }), /*#__PURE__*/_jsxs("article", {
          children: [/*#__PURE__*/_jsx("h4", {
            children: "Terrain context"
          }), /*#__PURE__*/_jsx("p", {
            children: "Copernicus GLO-30 tiles are in the library. Their 30 m grid supports regional relief and drainage context; small pits, apertures and wall corners require finer evidence."
          }), /*#__PURE__*/_jsx("a", {
            href: "https://drive.google.com/drive/folders/1orUC8M9TzL3WCweFrnv3nT8JhPHYYQs9",
            target: "_blank",
            rel: "noreferrer",
            children: "Open terrain sources"
          })]
        })]
      })
    }), /*#__PURE__*/_jsxs("footer", {
      className: "landscape-footer",
      children: ["Entry ", entry.id, " \xB7 ", (place === null || place === void 0 ? void 0 : place.locationStatus) === "withheld" ? "Location withheld · regional comparison." : (place === null || place === void 0 ? void 0 : place.lat) == null ? "Location unresolved · regional comparison." : `Approximate anchor · ${place.precision}.`, " ", /*#__PURE__*/_jsx("a", {
        href: `${repo}/research/assets/plans/historical-landscapes/manifest.json`,
        target: "_blank",
        rel: "noreferrer",
        children: "Image provenance and reuse"
      })]
    })]
  });
}

"use client";

var _import$meta$env$BASE, _import$meta$env;
import { useEffect, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { archiveImagery } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-archive-imagery.ts.js";
import { geographicPlans, geographicResearchFeatures } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-geographic-plans.ts.js";

import sheets from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-survey-sheets.json.js";
import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
const prefix = "atlas-research-";
const photoId = prefix + "photo";
const planId = prefix + "plan";
const featuresId = prefix + "observations";
const featureLayers = ["fill", "line", "circle"].map(type => prefix + type);
const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";
export function registeredPlansAt(site) {
  return geographicPlans.filter(plan => site && plan.siteIds.includes(site));
}
export function researchExtent(points) {
  return [Math.min(...points.map(p => p[0])), Math.min(...points.map(p => p[1])), Math.max(...points.map(p => p[0])), Math.max(...points.map(p => p[1]))];
}
export function fitResearchBounds(map, bounds) {
  if (!map) return;
  const {
    clientWidth: width,
    clientHeight: height
  } = map.getContainer();
  const mobile = width <= 700;
  map.fitBounds([[bounds[0], bounds[1]], [bounds[2], bounds[3]]], {
    padding: {
      left: 32,
      top: Math.min(85, height * .17),
      right: mobile ? 32 : Math.min(width * .42, 402),
      bottom: mobile ? Math.min(height * .49, 300) : 55
    },
    maxZoom: 18.8,
    pitch: 0,
    bearing: 0,
    duration: 0
  });
}
function useRaster(map, id, source, opacity) {
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setError(false);
    if (!map || !source) return;
    const onError = event => {
      if ("sourceId" in event && event.sourceId === id) setError(true);
    };
    const onData = event => {
      if (event.sourceId === id && event.sourceDataType === "content") setError(false);
    };
    map.on("error", onError);
    map.on("sourcedata", onData);
    try {
      map.addSource(id, source);
      // The plan always draws above the aerial, including after an aerial switch.
      const before = id === photoId && map.getLayer(planId) ? planId : "precision-fill";
      map.addLayer({
        id,
        type: "raster",
        source: id,
        paint: {
          "raster-fade-duration": 0
        }
      }, before);
    } catch {
      setError(true);
    }
    return () => {
      map.off("error", onError);
      map.off("sourcedata", onData);
      if (map.getLayer(id)) map.removeLayer(id);
      if (map.getSource(id)) map.removeSource(id);
    };
  }, [map, id, source, attempt]);
  useEffect(() => {
    if (map !== null && map !== void 0 && map.getLayer(id)) map.setPaintProperty(id, "raster-opacity", opacity / 100);
  }, [map, id, source, opacity, attempt]);
  return {
    error,
    retry: () => setAttempt(value => value + 1)
  };
}
const planSources = new Map(geographicPlans.map(plan => [plan.id, {
  type: "image",
  url: base + plan.image,
  coordinates: plan.corners
}]));
function Range({
  name,
  value,
  change
}) {
  return /*#__PURE__*/_jsxs("label", {
    className: "research-opacity",
    children: [name, /*#__PURE__*/_jsxs("output", {
      children: [value, "%"]
    }), /*#__PURE__*/_jsx("input", {
      "aria-label": name,
      type: "range",
      min: "0",
      max: "100",
      value: value,
      onChange: e => change(Number(e.target.value))
    })]
  });
}
export default function ResearchLayers({
  children,
  map,
  visible,
  site,
  plan,
  setPlan,
  open,
  close,
  onSummary
}) {
  const [number, setNumber] = useState("");
  const extent = sheets.find(row => row.number === number);
  useEffect(() => {
    if (!map || !extent) return;
    const id = prefix + "asi-sheet";
    const [w, s, e, n] = extent.bounds;
    map.addSource(id, {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: [[w, s], [w, n], [e, n], [e, s], [w, s]]
        }
      }
    });
    map.addLayer({
      id,
      type: "line",
      source: id,
      paint: {
        "line-color": "#cf6938",
        "line-width": 3,
        "line-dasharray": [3, 2]
      }
    }, "precision-fill");
    return () => {
      if (map.getLayer(id)) map.removeLayer(id);
      if (map.getSource(id)) map.removeSource(id);
    };
  }, [map, extent]);
  const [photo, setPhoto] = useState("");
  const [photoOpacity, setPhotoOpacity] = useState(95);
  const [planOpacity, setPlanOpacity] = useState(70);
  const [observations, setObservations] = useState(false);
  const [record, setRecord] = useState("");
  const image = archiveImagery.find(item => item.id === photo);
  const sheet = geographicPlans.find(item => item.id === plan);
  const local = registeredPlansAt(site);
  const feature = geographicResearchFeatures.features.find(f => f.properties.id === record);
  const photoLayer = useRaster(map, photoId, image === null || image === void 0 ? void 0 : image.source, photoOpacity);
  const sheetLayer = useRaster(map, planId, planSources.get(plan), planOpacity);
  useEffect(() => {
    const labels = [extent && "ASI sheet " + extent.number, image === null || image === void 0 ? void 0 : image.title, sheet === null || sheet === void 0 ? void 0 : sheet.title, observations ? "Research observations" : null].filter(Boolean);
    onSummary(labels.join(" · "));
  }, [image, sheet, observations, extent, onSummary]);
  useEffect(() => {
    if (!map || !observations) return;
    map.addSource(featuresId, {
      type: "geojson",
      data: geographicResearchFeatures
    });
    const before = map.getLayer("image-sites-halo") ? "image-sites-halo" : undefined;
    map.addLayer({
      id: featureLayers[0],
      source: featuresId,
      type: "fill",
      filter: ["==", ["geometry-type"], "Polygon"],
      paint: {
        "fill-color": "#9b451f",
        "fill-opacity": .2
      }
    }, before);
    map.addLayer({
      id: featureLayers[1],
      source: featuresId,
      type: "line",
      filter: ["!=", ["geometry-type"], "Point"],
      paint: {
        "line-color": "#9b451f",
        "line-width": 3,
        "line-dasharray": [3, 1.4]
      }
    }, before);
    map.addLayer({
      id: featureLayers[2],
      source: featuresId,
      type: "circle",
      filter: ["==", ["geometry-type"], "Point"],
      paint: {
        "circle-color": "#9b451f",
        "circle-stroke-color": "#fff",
        "circle-stroke-width": 2,
        "circle-radius": 6
      }
    }, before);
    const clicked = event => {
      var _event$features;
      const id = (_event$features = event.features) === null || _event$features === void 0 || (_event$features = _event$features[0]) === null || _event$features === void 0 || (_event$features = _event$features.properties) === null || _event$features === void 0 ? void 0 : _event$features.id;
      if (typeof id === "string") {
        setRecord(id);
        open();
      }
    };
    for (const layer of featureLayers) map.on("click", layer, clicked);
    return () => {
      for (const layer of featureLayers) {
        map.off("click", layer, clicked);
        if (map.getLayer(layer)) map.removeLayer(layer);
      }
      if (map.getSource(featuresId)) map.removeSource(featuresId);
    };
  }, [map, observations, open]);
  useEffect(() => {
    if (!map) return;
    const canvas = map.getCanvas();
    if (photo || plan) canvas.dataset.archiveOverlay = "on";else delete canvas.dataset.archiveOverlay;
    map.triggerRepaint();
    return () => {
      delete canvas.dataset.archiveOverlay;
    };
  }, [map, photo, plan]);
  if (!visible) return null;
  function choosePlan(id) {
    setPlan(id);
    const item = geographicPlans.find(plan => plan.id === id);
    if (item) fitResearchBounds(map, researchExtent(item.corners));
  }
  return /*#__PURE__*/_jsxs("aside", {
    className: "research-layer-panel map-inline-panel",
    "aria-label": "Map layers",
    children: [/*#__PURE__*/_jsxs("header", {
      children: [/*#__PURE__*/_jsx("strong", {
        children: "Map layers"
      }), /*#__PURE__*/_jsx("button", {
        type: "button",
        onClick: close,
        "aria-label": "Close map layers",
        children: "Close"
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "research-layer-body",
      children: [children, /*#__PURE__*/_jsxs("section", {
        children: [/*#__PURE__*/_jsx("h3", {
          children: "Survey sheets"
        }), /*#__PURE__*/_jsxs("label", {
          children: ["Archaeological Survey of Israel", /*#__PURE__*/_jsxs("select", {
            "aria-label": "ASI sheet extent",
            value: number,
            onChange: event => {
              const value = event.target.value;
              setNumber(value);
              const item = sheets.find(row => row.number === value);
              if (item) fitResearchBounds(map, item.bounds);
            },
            children: [/*#__PURE__*/_jsx("option", {
              value: "",
              children: "No sheet outline"
            }), sheets.map(row => /*#__PURE__*/_jsxs("option", {
              value: row.number,
              children: [row.number, " \xB7 ", row.name]
            }, row.number))]
          })]
        }), extent && /*#__PURE__*/_jsxs("p", {
          children: [extent.method, ". The dashed outline marks the sheet boundary. It does not establish field coverage or identity."]
        }), /*#__PURE__*/_jsx("p", {
          children: "For survey results, open Explore \u2192 Sources."
        })]
      }), /*#__PURE__*/_jsxs("section", {
        children: [/*#__PURE__*/_jsx("h3", {
          children: "Aerial imagery"
        }), /*#__PURE__*/_jsxs("label", {
          children: ["Flight or survey", /*#__PURE__*/_jsxs("select", {
            value: photo,
            onChange: e => {
              const id = e.target.value;
              setPhoto(id);
              const item = archiveImagery.find(x => x.id === id);
              if (item && map) {
                const coverage = item.source.type === "raster" && item.source.bounds || item.bounds;
                const {
                  lng,
                  lat
                } = map.getCenter();
                if (lng < coverage[0] || lng > coverage[2] || lat < coverage[1] || lat > coverage[3] || map.getZoom() < 10) fitResearchBounds(map, item.bounds);
              }
            },
            children: [/*#__PURE__*/_jsx("option", {
              value: "",
              children: "Basemap only"
            }), archiveImagery.map(item => /*#__PURE__*/_jsxs("option", {
              value: item.id,
              children: [item.title, item.title.includes(item.date) ? "" : " · " + item.date]
            }, item.id))]
          })]
        }), image && /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsx("p", {
            children: image.note
          }), /*#__PURE__*/_jsx(Range, {
            name: "Imagery opacity",
            value: photoOpacity,
            change: setPhotoOpacity
          }), /*#__PURE__*/_jsxs("div", {
            className: "research-layer-actions",
            children: [/*#__PURE__*/_jsx("button", {
              onClick: () => fitResearchBounds(map, image.source.type === "raster" && image.source.bounds || image.bounds),
              children: "Fit coverage"
            }), /*#__PURE__*/_jsx("a", {
              href: image.sourceUrl,
              target: "_blank",
              rel: "noreferrer",
              children: image.credit
            })]
          }), photoLayer.error && /*#__PURE__*/_jsxs("p", {
            role: "status",
            children: ["Imagery could not load here. ", /*#__PURE__*/_jsx("button", {
              onClick: photoLayer.retry,
              children: "Retry imagery"
            })]
          })]
        })]
      }), /*#__PURE__*/_jsxs("section", {
        children: [/*#__PURE__*/_jsx("h3", {
          children: "Registered plans"
        }), /*#__PURE__*/_jsxs("label", {
          children: ["Plan overlay", /*#__PURE__*/_jsxs("select", {
            value: plan,
            onChange: e => choosePlan(e.target.value),
            children: [/*#__PURE__*/_jsx("option", {
              value: "",
              children: "No plan overlay"
            }), local.length > 0 && /*#__PURE__*/_jsx("optgroup", {
              label: "Selected site",
              children: local.map(item => /*#__PURE__*/_jsx("option", {
                value: item.id,
                children: item.title
              }, item.id))
            }), /*#__PURE__*/_jsx("optgroup", {
              label: "Other mapped plans",
              children: geographicPlans.filter(item => !local.includes(item)).map(item => /*#__PURE__*/_jsx("option", {
                value: item.id,
                children: item.title
              }, item.id))
            })]
          })]
        }), sheet && /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsx("p", {
            children: sheet.detail
          }), /*#__PURE__*/_jsx(Range, {
            name: "Plan opacity",
            value: planOpacity,
            change: setPlanOpacity
          }), /*#__PURE__*/_jsxs("div", {
            className: "research-layer-actions",
            children: [/*#__PURE__*/_jsx("button", {
              onClick: () => fitResearchBounds(map, researchExtent(sheet.corners)),
              children: "Fit plan"
            }), /*#__PURE__*/_jsx("a", {
              href: sheet.sourceUrl,
              target: "_blank",
              rel: "noreferrer",
              children: sheet.credit
            })]
          }), sheetLayer.error && /*#__PURE__*/_jsxs("p", {
            role: "status",
            children: ["Plan image could not load. ", /*#__PURE__*/_jsx("button", {
              onClick: sheetLayer.retry,
              children: "Retry plan"
            })]
          })]
        })]
      }), /*#__PURE__*/_jsxs("section", {
        hidden: !geographicResearchFeatures.features.length,
        children: [/*#__PURE__*/_jsxs("label", {
          className: "research-layer-check",
          children: [/*#__PURE__*/_jsx("input", {
            type: "checkbox",
            checked: observations,
            onChange: e => setObservations(e.target.checked)
          }), "Mapped research observations"]
        }), observations && /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsxs("label", {
            children: ["Find a feature", /*#__PURE__*/_jsxs("select", {
              value: record,
              onChange: e => {
                const id = e.target.value;
                setRecord(id);
                const item = geographicResearchFeatures.features.find(f => f.properties.id === id);
                if (item) {
                  const g = item.geometry;
                  const coords = g.type === "Point" ? [g.coordinates] : g.type === "Polygon" ? g.coordinates.flat() : g.coordinates;
                  fitResearchBounds(map, researchExtent(coords));
                }
              },
              children: [/*#__PURE__*/_jsx("option", {
                value: "",
                children: "Choose a feature"
              }), geographicResearchFeatures.features.map(f => /*#__PURE__*/_jsx("option", {
                value: f.properties.id,
                children: f.properties.title
              }, f.properties.id))]
            })]
          }), feature && /*#__PURE__*/_jsxs(_Fragment, {
            children: [/*#__PURE__*/_jsx("strong", {
              children: feature.properties.status
            }), /*#__PURE__*/_jsx("p", {
              children: feature.properties.detail
            }), /*#__PURE__*/_jsx("a", {
              href: feature.properties.sourceUrl,
              target: "_blank",
              rel: "noreferrer",
              children: feature.properties.credit
            })]
          })]
        })]
      })]
    })]
  });
}

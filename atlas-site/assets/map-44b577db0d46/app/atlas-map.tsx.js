"use client";

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js";
import { BookOpen, Layers, Map, ChevronLeft, ChevronRight, Maximize, Minus, Mountain, Plus, Satellite, X } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/icons.js";
import { installSiteRelief, loadTerrainPatch, surfacePatch } from "/CopperScroll/atlas-site/assets/map-44b577db0d46/app/atlas-relief.ts.js";
import { allSiteBounds, candidateAreas, candidateBounds } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-geography.ts.js";
import { addDrawing } from "/CopperScroll/atlas-site/assets/map-44b577db0d46/app/atlas-map-drawing.ts.js";
import { groundDetail, imageryRequest, imagerySource, registerImagery } from "/CopperScroll/atlas-site/assets/map-44b577db0d46/app/atlas-imagery.ts.js";
import ResearchLayers, { fitResearchBounds, registeredPlansAt, researchExtent } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-research-layers.tsx.js";
import imageSites from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-image-sites.json.js";
import { modelHash, plansForPlace, sitePlans } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-explorer-model.ts.js";
import SiteReference from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-site-reference.tsx.js";
import { MapVideoReferences, MapSourceReferences } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-map-references.tsx.js";
import WalkReferences from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-walk-references.tsx.js";
import JerichoWalk from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-jericho-walk.tsx.js";
import WalkMeasureCard from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-walk-measure-card.tsx.js";
import WalkTouchControls from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-walk-touch.tsx.js";
import { ancientGround, ancientGroundAssumption, ancientGroundCaption, ancientGroundPads, hasAncientGround } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-ancient-ground.ts.js";


import { groupSites } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-site-groups.ts.js";
import { configureAtlasMapWorkers, openAtlasMap } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-map-runtime.ts.js";


import GroundView from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-ground.tsx.js";
import ScrollView from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-scroll.tsx.js";
import viewOptions from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-view-options.json.js";
import publicModels from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-public-models.json.js";
import SceneView from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-scene.tsx.js";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const LandscapeView = lazy(() => import("/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-landscape.tsx.js"));
const INITIAL = {
  center: [35.367, 31.82],
  zoom: 10.3
};
const emptyCollection = {
  type: "FeatureCollection",
  features: []
};
// Places read on registered HEXAGON and CORONA images (research/sources/hexagon_registration_2026-11-11). A separate overlay: it changes no site pin.

// The regional Terrarium tiles end at z13. Avoid the cascade of missing
// child requests, especially when both hillshading and Terrain are active.
const elevationSource = {
  type: "raster-dem",
  url: "https://tiles.mapterhorn.com/tilejson.json",
  maxzoom: 13
};
const imageSiteLayers = ["image-sites-halo", "image-sites-points", "image-sites-labels"];
export default function AtlasMap(props) {
  var _places$find, _sitePlans$find, _reviewedPlans$entry$2, _ref, _ref2, _plan$layers, _plan$layers2, _props$featureId, _selectedPlace$shortN, _props$inspection, _plan$id3, _walker$current6, _walker$current7, _walker$current8, _walker$current9, _walker$current$stanc, _walker$current0, _walker$current$stanc2, _walker$current1, _walker$current$stanc3, _walker$current10, _import$meta$env$BASE, _props$restoreNonce, _plan$id4, _siteRuntime$current$, _siteRuntime$current5;
  const {
    entry,
    places,
    entries,
    focusId,
    focusNonce,
    visibleIds,
    mode,
    onMode,
    onPlace,
    onEntry,
    mobileView,
    onText
  } = props;
  const offMap = mode === "scroll" || mode === "scene";
  const selectedPlace = (_places$find = places.find(p => p.id === focusId)) !== null && _places$find !== void 0 ? _places$find : null;
  const plan = (_sitePlans$find = sitePlans.find(p => p.id === props.planId)) !== null && _sitePlans$find !== void 0 ? _sitePlans$find : plansForPlace(focusId)[0];
  const reviewedPlans = publicModels;
  const alternatives = plansForPlace(focusId).filter(p => {
    var _reviewedPlans$entry$;
    return p.kind !== "survey-map" && ((_reviewedPlans$entry$ = reviewedPlans[entry.id]) === null || _reviewedPlans$entry$ === void 0 ? void 0 : _reviewedPlans$entry$.includes(p.id));
  });
  const modelAvailable = !!plan && plan.kind !== "survey-map" && (selectedPlace === null || selectedPlace === void 0 ? void 0 : selectedPlace.lat) != null && plan.placeIds.includes(selectedPlace.id) && ((_reviewedPlans$entry$2 = reviewedPlans[entry.id]) === null || _reviewedPlans$entry$2 === void 0 ? void 0 : _reviewedPlans$entry$2.includes(plan.id));
  const siteRepresentation = mode === "site" ? props.representation : undefined;
  const container = useRef(null);
  const mapRef = useRef(null);
  const markers = useRef([]);
  const latest = useRef(props);
  latest.current = props;
  const [ready, setReady] = useState(false);
  const [mapFrame, setMapFrame] = useState("loading");
  // Reading a passage directly need not start WebGL or fetch map tiles.
  // Once opened, retain the map and its camera across Map / Scroll changes.
  const [started, setStarted] = useState(!offMap);
  useEffect(() => {
    if (!offMap) setStarted(true);
  }, [offMap]);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [modernLayerCount, setModernLayerCount] = useState(null);
  const [exaggeration, setExaggeration] = useState(1.5);
  const terrainCameraElevation = useRef(null);
  const [terrainState, setTerrainState] = useState("loading");
  const [mapZoom, setMapZoom] = useState(10.3);
  const [basemap, setBasemap] = useState("map");
  const basemapRef = useRef(basemap);
  basemapRef.current = basemap;
  const [aerial, setAerial] = useState(false);
  const [drawingFailed, setDrawingFailed] = useState(false);
  const [imageSitesOn, setImageSitesOn] = useState(false);
  const imageSitesRef = useRef(imageSitesOn);
  imageSitesRef.current = imageSitesOn;
  const [imageSite, setImageSite] = useState(null);
  const [backgroundUnavailable, setBackgroundUnavailable] = useState(false);
  const [imageryState, setImageryState] = useState("idle");
  const [panel, setPanel] = useState(mode === "site" ? "plan" : null);
  useEffect(() => {
    if (props.inspection) setPanel(null);
  }, [props.inspection]);
  const [activeSheet, setActiveSheet] = useState("");
  const [layerSummary, setLayerSummary] = useState("");
  const openResearchLayers = useCallback(() => setPanel("layers"), []);
  useEffect(() => {
    if (entry.id === "49" && (plan === null || plan === void 0 ? void 0 : plan.id) === "siloam-receiver" && siteRepresentation === "source") setActiveSheet("siloam-pool-excavation");
  }, [entry.id, plan === null || plan === void 0 ? void 0 : plan.id, siteRepresentation]);
  const [siteState, setSiteState] = useState("idle");
  const siteRuntime = useRef(null);
  const walker = useRef(null);
  const [walking, setWalking] = useState(false);
  const [walkPosition, setWalkPosition] = useState([0, 1.7, 0]);
  const [dropMessage, setDropMessage] = useState("");
  // "minecraft" shows the site built in a Minecraft server and read back from its save.
  const [modelStyle, setModelStyle] = useState(() => {
    try {
      return typeof window !== "undefined" && localStorage.getItem("atlas-model-style") === "minecraft" ? "minecraft" : "smooth";
    } catch {
      return "smooth";
    }
  });
  const [siteStyle, setSiteStyle] = useState(null),
    [siteRegistered, setSiteRegistered] = useState(false);
  const rejoinWalk = useRef(false);
  // The site layer is invisible below 15.5. Remember an explicit action
  // during loading, scoped to the selected plan and its geographic anchor.
  const siteKey = (plan === null || plan === void 0 ? void 0 : plan.id) + "@" + focusId;
  const [requested, setRequested] = useState(null);
  const pendingSite = useRef(null);
  const needsSite = modelAvailable && !offMap && (mode === "site" || mapZoom >= 15.5 || walking || requested === siteKey || !!props.featureId);
  useEffect(() => {
    if (needsSite) setRequested(siteKey);
  }, [needsSite, siteKey]);
  useEffect(() => () => {
    pendingSite.current = null;
  }, [siteKey, offMap, modelAvailable]);
  const [poolPlanOpen, setPoolPlanOpen] = useState(false);
  const phaseCamera = useRef(null);
  // Feature signs at eye level, on by default.
  const [signsOn, setSignsOn] = useState(true);
  // The measuring tool at eye level (atlas-walk-measure.ts), off by default. Points belong to the plan they were picked on.
  const [measureOn, setMeasureOn] = useState(false),
    [measurement, setMeasurement] = useState({
      plan: null,
      points: []
    }),
    [siteUnits, setSiteUnits] = useState(null);
  const measureState = useRef({
    on: false,
    plan: null,
    points: []
  });
  // Stable getters for the photo viewpoints in the reference panel (atlas-photo-view.tsx).
  const [walkTools] = useState(() => ({
    walker: () => walker.current,
    site: () => siteRuntime.current,
    container: () => {
      var _mapRef$current$getCo, _mapRef$current;
      return (_mapRef$current$getCo = (_mapRef$current = mapRef.current) === null || _mapRef$current === void 0 ? void 0 : _mapRef$current.getContainer()) !== null && _mapRef$current$getCo !== void 0 ? _mapRef$current$getCo : null;
    }
  }));
  // "ancient" draws a plan in its mapped setting without today's mapped features (atlas-ancient-ground.ts).
  const [groundView, setGroundView] = useState("today"),
    [ancientApplied, setAncientApplied] = useState(false);
  const groundChoice = hasAncientGround(plan === null || plan === void 0 ? void 0 : plan.id),
    ancient = groundChoice && (!viewOptions.modernContext || groundView === "ancient");
  // Remains or a published reconstruction phase, chosen per traced plan.
  const [layerChoice, setLayerChoice] = useState({});
  const planLayer = (_ref = (_ref2 = plan && layerChoice[plan.id]) !== null && _ref2 !== void 0 ? _ref2 : plan === null || plan === void 0 || (_plan$layers = plan.layers) === null || _plan$layers === void 0 || (_plan$layers = _plan$layers[0]) === null || _plan$layers === void 0 ? void 0 : _plan$layers.id) !== null && _ref !== void 0 ? _ref : "remains",
    layerInfo = plan === null || plan === void 0 || (_plan$layers2 = plan.layers) === null || _plan$layers2 === void 0 ? void 0 : _plan$layers2.find(l => l.id === planLayer);
  const [localFeature, setLocalFeature] = useState((_props$featureId = props.featureId) !== null && _props$featureId !== void 0 ? _props$featureId : null);
  const [planViewport, setPlanViewport] = useState({
    x: 0,
    y: 0,
    zoom: 1
  });
  const restoring = useRef(false);
  const siloamCamera = useRef(null);
  const viewingSiloamSource = entry.id === "49" && (plan === null || plan === void 0 ? void 0 : plan.id) === "siloam-receiver" && siteRepresentation === "source";
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !viewingSiloamSource || !map) return;
    if (props.restoreCamera) map.jumpTo(props.restoreCamera);else if (siloamCamera.current) map.jumpTo(siloamCamera.current);else {
      const sheet = registeredPlansAt("jer_siloam").find(p => p.id === "siloam-pool-excavation");
      if (sheet) fitResearchBounds(map, researchExtent(sheet.corners));
    }
    const remember = () => {
      const c = map.getCenter();
      siloamCamera.current = {
        center: [c.lng, c.lat],
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch()
      };
    };
    remember();
    map.on("moveend", remember);
    return () => {
      map.off("moveend", remember);
    };
  }, [ready, viewingSiloamSource]);
  const reduced = useRef(false);
  function syncTerrainCamera(map) {
    var _terrain$exaggeration;
    const terrain = map.getTerrain();
    if (!terrain || map.getCanvas().dataset.walkPosition) return;
    const factor = (_terrain$exaggeration = terrain.exaggeration) !== null && _terrain$exaggeration !== void 0 ? _terrain$exaggeration : 1,
      sample = map.queryTerrainElevation(map.getCenter());
    if (sample != null && sample !== 0) terrainCameraElevation.current = sample / factor;
    if (terrainCameraElevation.current == null) return;
    const elevation = terrainCameraElevation.current * factor;
    if (Math.abs(map.getCenterElevation() - elevation) > .02) map.setCenterElevation(elevation);
  }
  useEffect(() => {
    var _props$featureId2;
    setLocalFeature((_props$featureId2 = props.featureId) !== null && _props$featureId2 !== void 0 ? _props$featureId2 : null);
  }, [props.featureId, focusId]);
  useEffect(() => {
    setPlanViewport({
      x: 0,
      y: 0,
      zoom: 1
    });
  }, [plan === null || plan === void 0 ? void 0 : plan.id]);
  useEffect(() => {
    if (mode === "site") setPanel(siteRepresentation === "model" || siteRepresentation === "walk" ? null : "plan");else if (mode === "ground") setPanel("photos");else if (mode === "dossier") setPanel("sources");else if (mode === "landscape") setPanel("history");else setPanel(previous => previous === "layers" && (mode === "2d" || mode === "3d") ? previous : null);
  }, [mode, siteRepresentation, props.restoreNonce, focusId, plan, modelAvailable]);
  useEffect(() => {
    var _walker$current;
    phaseCamera.current = null;
    setPoolPlanOpen(false);
    (_walker$current = walker.current) === null || _walker$current === void 0 || _walker$current.stop();
    walker.current = null;
    setWalking(false);
  }, [focusId, plan === null || plan === void 0 ? void 0 : plan.id]);
  useEffect(() => () => {
    var _walker$current2;
    (_walker$current2 = walker.current) === null || _walker$current2 === void 0 || _walker$current2.stop();
    walker.current = null;
  }, []);
  useEffect(() => {
    if (!started) return;
    let gone = false;
    let observer;
    let timeout;
    setReady(false);
    setMapFrame("loading");
    setTerrainState("loading");
    setError("");
    setBackgroundUnavailable(false);
    setImageryState("idle");
    setDrawingFailed(false);
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const abort = new AbortController();
    async function start() {
      try {
        const [lib, {
          style,
          fallback
        }] = await openAtlasMap(abort.signal);
        if (gone || !container.current) return;
        configureAtlasMapWorkers(lib);
        registerImagery(lib);
        setBackgroundUnavailable(fallback);
        const map = new lib.Map({
          container: container.current,
          style,
          ...INITIAL,
          transformRequest: imageryRequest,
          canvasContextAttributes: {
            antialias: true
          },
          maxZoom: 22,
          minZoom: 6,
          maxPitch: 85,
          attributionControl: false,
          renderWorldCopies: false
        });
        mapRef.current = map;
        map.addControl(new lib.AttributionControl({
          compact: true,
          customAttribution: "Modern relief · Mapterhorn"
        }), "bottom-right");
        map.addControl(new lib.ScaleControl({
          maxWidth: 100,
          unit: "metric"
        }), "bottom-left");
        map.on("moveend", event => {
          var _latest$current$onCam, _latest$current;
          syncTerrainCamera(map);
          const p = map.getCenter();
          setMapZoom(map.getZoom());
          if (!map.getCanvas().dataset.walkPosition) (_latest$current$onCam = (_latest$current = latest.current).onCamera) === null || _latest$current$onCam === void 0 || _latest$current$onCam.call(_latest$current, {
            center: [p.lng, p.lat],
            zoom: map.getZoom(),
            bearing: map.getBearing(),
            pitch: map.getPitch()
          });
          // Camera restoration and panel padding must not undo an explicit site choice.
          if (event.originalEvent && map.getZoom() >= 16 && !walker.current && !map.getCanvas().dataset.archiveOverlay) {
            const distance = place => place.lat == null || place.lon == null ? Infinity : Math.hypot((place.lon - p.lng) * Math.cos(p.lat * Math.PI / 180), place.lat - p.lat) * 111320;
            const focused = places.find(place => place.id === latest.current.focusId);
            if (!focused || distance(focused) > 250) {
              const nearby = places.filter(place => plansForPlace(place.id).some(plan => plan.kind !== "survey-map")).sort((a, b) => distance(a) - distance(b))[0];
              if (nearby && distance(nearby) < 150 && nearby.id !== latest.current.focusId) latest.current.onPlace(nearby.id);
            }
          }
        });
        map.on("error", e => {
          if (gone) return;
          const source = e.sourceId;
          if (source === "terrain" || source === "hillshade") setTerrainState("unavailable");
          if (source === "atlas-drawing") setDrawingFailed(true);
          if (source === "satellite") setImageryState("unavailable");
          if (source && !source.startsWith("atlas-research-") && source !== "terrain" && source !== "hillshade" && source !== "satellite" && source !== "atlas-drawing" && source !== "precision") setBackgroundUnavailable(true);
        });
        timeout = setTimeout(() => {
          if (!gone) {
            setMapFrame("unavailable");
            setError("Map tiles are taking longer than expected. The place register remains available.");
          }
        }, 20000);
        // Source failures must not prevent the gazetteer and zoom controls loading.
        map.on("style.load", () => {
          var _map$getStyle$layers$, _map$getStyle$layers$2;
          if (gone) return;
          setError("");
          const firstLayer = (_map$getStyle$layers$ = map.getStyle().layers.find(l => l.type !== "background")) === null || _map$getStyle$layers$ === void 0 ? void 0 : _map$getStyle$layers$.id;
          map.addSource("satellite", imagerySource);
          map.addLayer({
            id: "satellite-imagery",
            type: "raster",
            source: "satellite",
            layout: {
              visibility: basemapRef.current === "satellite" ? "visible" : "none"
            },
            paint: {
              "raster-fade-duration": 200
            }
          }, firstLayer);
          map.addSource("hillshade", elevationSource);
          const firstSymbol = (_map$getStyle$layers$2 = map.getStyle().layers.find(l => l.type === "symbol")) === null || _map$getStyle$layers$2 === void 0 ? void 0 : _map$getStyle$layers$2.id;
          map.addLayer({
            id: "relief",
            type: "hillshade",
            source: "hillshade",
            paint: {
              "hillshade-exaggeration": .68,
              "hillshade-shadow-color": "#604128",
              "hillshade-highlight-color": "#fff7dd",
              "hillshade-accent-color": "#b28e60"
            }
          }, firstSymbol);
          map.addLayer({
            ...groundDetail,
            layout: {
              visibility: basemapRef.current === "map" && aerial ? "visible" : "none"
            }
          }, firstSymbol);
          addDrawing(lib, map, basemapRef.current === "map" && !aerial, firstSymbol);
          // Modern water outlines must remain readable over the drawing.
          for (const layer of style.layers) {
            var _layer$sourceLayer;
            if ((layer.type === "fill" || layer.type === "line") && /^water(way)?$/.test((_layer$sourceLayer = layer["source-layer"]) !== null && _layer$sourceLayer !== void 0 ? _layer$sourceLayer : "")) map.moveLayer(layer.id, firstSymbol);
          }
          map.addSource("precision", {
            type: "geojson",
            data: emptyCollection
          });
          map.addLayer({
            id: "precision-fill",
            type: "fill",
            source: "precision",
            paint: {
              "fill-color": ["case", ["get", "selected"], "#bf6339", "#567e67"],
              "fill-opacity": ["interpolate", ["linear"], ["zoom"], 10, .22, 15, .045, 18, .015]
            }
          });
          map.addLayer({
            id: "precision-halo",
            type: "line",
            source: "precision",
            filter: ["==", ["get", "selected"], true],
            paint: {
              "line-color": "#ffffff",
              "line-width": 7,
              "line-opacity": .8
            }
          });
          map.addLayer({
            id: "precision-line",
            type: "line",
            source: "precision",
            paint: {
              "line-color": ["case", ["get", "selected"], "#984923", "#3d5e4d"],
              "line-opacity": .95,
              "line-width": ["case", ["get", "selected"], 2.5, 1.5],
              "line-dasharray": [3, 2]
            }
          });
          map.addSource("image-sites", {
            type: "geojson",
            data: imageSites
          });
          const imageSitesVisibility = imageSitesRef.current ? "visible" : "none";
          map.addLayer({
            id: "image-sites-halo",
            type: "circle",
            source: "image-sites",
            layout: {
              visibility: imageSitesVisibility
            },
            paint: {
              "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 5, 14, 9],
              "circle-color": "#ffffff",
              "circle-opacity": .9
            }
          });
          map.addLayer({
            id: "image-sites-points",
            type: "circle",
            source: "image-sites",
            layout: {
              visibility: imageSitesVisibility
            },
            paint: {
              "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 3, 14, 6],
              "circle-color": ["match", ["get", "group"], "checked", "#1f6f54", "probable", "#b7791f", "seen", "#5b6f8c", "#8a8f98"],
              "circle-stroke-color": "#1d2b24",
              "circle-stroke-width": 1
            }
          });
          // Names show at close zoom only, and only when the basemap style has glyphs (the terrain fallback has none).
          if (map.getStyle().glyphs) map.addLayer({
            id: "image-sites-labels",
            type: "symbol",
            source: "image-sites",
            minzoom: 11.5,
            layout: {
              visibility: imageSitesVisibility,
              "text-field": ["get", "name"],
              "text-font": ["Noto Sans Regular"],
              "text-size": 11,
              "text-anchor": "top",
              "text-offset": [0, 0.8],
              "text-max-width": 9,
              "text-optional": true
            },
            paint: {
              "text-color": "#1d2b24",
              "text-halo-color": "#fffcf5",
              "text-halo-width": 1.5
            }
          });
          map.on("click", "image-sites-points", event => {
            var _event$features, _p$source, _p$image, _p$note, _p$altNames;
            const p = (_event$features = event.features) === null || _event$features === void 0 || (_event$features = _event$features[0]) === null || _event$features === void 0 ? void 0 : _event$features.properties;
            if (p) setImageSite({
              name: String(p.name),
              status: String(p.status),
              group: String(p.group),
              kind: String(p.kind),
              errorM: typeof p.errorM === "number" ? p.errorM : null,
              source: String((_p$source = p.source) !== null && _p$source !== void 0 ? _p$source : ""),
              image: String((_p$image = p.image) !== null && _p$image !== void 0 ? _p$image : ""),
              note: String((_p$note = p.note) !== null && _p$note !== void 0 ? _p$note : ""),
              altNames: String((_p$altNames = p.altNames) !== null && _p$altNames !== void 0 ? _p$altNames : "")
            });
          });
          map.on("mouseenter", "image-sites-points", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "image-sites-points", () => {
            map.getCanvas().style.cursor = "";
          });
          map.on("click", "precision-fill", event => {
            var _event$features2;
            const research = map.getStyle().layers.filter(l => "source" in l && l.source === "atlas-research-observations").map(l => l.id);
            if (research.length && map.queryRenderedFeatures(event.point, {
              layers: research
            }).length) return;
            const id = (_event$features2 = event.features) === null || _event$features2 === void 0 || (_event$features2 = _event$features2[0]) === null || _event$features2 === void 0 || (_event$features2 = _event$features2.properties) === null || _event$features2 === void 0 ? void 0 : _event$features2.placeId;
            if (typeof id === "string") latest.current.onPlace(id);
          });
          map.on("mouseenter", "precision-fill", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "precision-fill", () => {
            map.getCanvas().style.cursor = "";
          });
          for (const place of places) {
            if (place.lat === null || place.lon === null) continue;
            // MapLibre owns this outer element's positioning and terrain classes.
            // Keep interactive styling on a child so selection cannot erase them.
            const anchor = document.createElement("div");
            anchor.className = "site-marker";
            const button = document.createElement("button");
            button.type = "button";
            button.className = "site-pin";
            button.setAttribute("aria-label", `Explore ${place.shortName}`);
            button.dataset.placeId = place.id;
            const head = document.createElement("span");
            head.className = "pin-head";
            const label = document.createElement("span");
            label.className = "pin-label";
            label.textContent = place.shortName;
            button.appendChild(head);
            button.appendChild(label);
            button.addEventListener("click", event => {
              event.stopPropagation();
              latest.current.onPlace(place.id);
            });
            anchor.appendChild(button);
            const marker = new lib.Marker({
              element: anchor,
              anchor: "center"
            }).setLngLat([place.lon, place.lat]).addTo(map);
            markers.current.push({
              marker,
              button,
              place
            });
          }
          map.on("sourcedata", e => {
            if (e.sourceId === "atlas-drawing" && e.sourceDataType === "content" && e.isSourceLoaded) setDrawingFailed(false);
            if (e.sourceId === "terrain" && e.isSourceLoaded) {
              setTerrainState("ready");
              requestAnimationFrame(() => {
                if (mapRef.current === map) syncTerrainCamera(map);
              });
            }
            if (e.sourceId === "satellite" && e.isSourceLoaded && e.sourceDataType === "content") setImageryState("ready");
          });
          // MapLibre adds fitBounds padding to camera padding. Apply the UI
          // insets once so even a short phone can fit the whole gazetteer.
          map.setPadding(mapPadding(map));
          if (latest.current.restoreCamera) map.jumpTo(latest.current.restoreCamera);else if (modelAvailable && (selectedPlace === null || selectedPlace === void 0 ? void 0 : selectedPlace.lat) != null && selectedPlace.lon != null && ["2d", "3d"].includes(mode)) {
            const {
              clientWidth,
              clientHeight
            } = map.getContainer();
            const fit = Math.log2(Math.max(clientWidth, clientHeight) * 1.04 * 34080000 / (512 * 2400));
            map.jumpTo({
              center: [selectedPlace.lon, selectedPlace.lat],
              zoom: Math.min(15.45, Math.max(14.65, fit))
            });
          } else {
            const bounds = allSiteBounds(places);
            if (bounds) map.fitBounds(bounds, {
              padding: 12,
              maxZoom: 12,
              duration: 0
            });
          }
          setModernLayerCount(map.getStyle().layers.filter(layer => {
            var _layer$sourceLayer2;
            return layer.type === "fill-extrusion" || /building|transportation|landuse|poi/i.test(("source-layer" in layer ? (_layer$sourceLayer2 = layer["source-layer"]) !== null && _layer$sourceLayer2 !== void 0 ? _layer$sourceLayer2 : "" : "") + " " + layer.id);
          }).length);
          groupSites(map, markers.current, lib);
          // Pins and controls are usable immediately. The separate page-turn
          // signal waits for the first drawn background, never for map idle,
          // an unrelated research overlay or an offscreen site model.
          let shadingReady = false;
          void installSiteRelief(map, places, lib.MercatorCoordinate).then(() => {
            if (!gone) {
              shadingReady = true;
              map.triggerRepaint();
            }
          });
          const sources = Object.keys(style.sources).filter(id => style.layers.some(l => "source" in l && l.source === id));
          const rendered = () => {
            if (gone || !shadingReady) return;
            const ids = basemapRef.current === "satellite" ? ["satellite"] : sources;
            if (ids.some(id => map.getSource(id) && !map.isSourceLoaded(id))) return;
            map.off("render", rendered);
            clearTimeout(timeout);
            setError("");
            setMapFrame("ready");
          };
          map.on("render", rendered);
          setReady(true);
        });
        const viewport = container.current;
        const credits = viewport.querySelector(".maplibregl-ctrl-bottom-right");
        observer = new ResizeObserver(entries => {
          var _viewport$parentEleme;
          if (entries.some(e => e.target === viewport)) map.resize();
          if (credits) (_viewport$parentEleme = viewport.parentElement) === null || _viewport$parentEleme === void 0 || _viewport$parentEleme.style.setProperty("--credit-height", credits.offsetHeight + "px");
        });
        observer.observe(viewport);
        if (credits) observer.observe(credits);
      } catch {
        if (!gone) {
          setMapFrame("unavailable");
          setError("This browser could not open the interactive map. You can still explore every entry and candidate in the register.");
        }
      }
    }
    void start();
    return () => {
      var _walker$current3, _observer, _mapRef$current2;
      gone = true;
      (_walker$current3 = walker.current) === null || _walker$current3 === void 0 || _walker$current3.stop();
      walker.current = null;
      abort.abort();
      clearTimeout(timeout);
      (_observer = observer) === null || _observer === void 0 || _observer.disconnect();
      markers.current.forEach(m => m.marker.remove());
      markers.current = [];
      (_mapRef$current2 = mapRef.current) === null || _mapRef$current2 === void 0 || _mapRef$current2.remove();
      mapRef.current = null;
    };
  }, [retry, places, started]);
  useEffect(() => {
    var _mapRef$current3;
    if (!ready) return;
    for (const m of markers.current) {
      const candidate = entry.candidates.find(c => c.placeId === m.place.id);
      // The editors' "preferred" placement gets no pin style of its own (evidence tiers, 30 Nov 2026).
      const pinStatus = (candidate === null || candidate === void 0 ? void 0 : candidate.status) === "weak" ? "weak" : "possible";
      m.button.className = `site-pin ${pinStatus} ${focusId === m.place.id ? "selected" : ""}`;
      // Searching entries must not silently remove other sites from the map.
      m.button.style.display = "flex";
      // The finder exposes every site without 28 extra stops in the tab sequence.
      m.button.tabIndex = focusId === m.place.id ? 0 : -1;
      m.button.setAttribute("aria-pressed", String(focusId === m.place.id));
      m.marker.getElement().hidden = walking || siteState === "ready" && mapZoom >= 15.5 && focusId === m.place.id;
    }
    (_mapRef$current3 = mapRef.current) === null || _mapRef$current3 === void 0 || (_mapRef$current3 = _mapRef$current3.getSource("precision")) === null || _mapRef$current3 === void 0 || _mapRef$current3.setData(candidateAreas(entry, places, focusId));
  }, [ready, entry, focusId, visibleIds, places, entries, walking, siteState, mapZoom]);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    map.setLayoutProperty("satellite-imagery", "visibility", basemap === "satellite" ? "visible" : "none");
    for (const layer of map.getStyle().layers) {
      if (layer.id.startsWith("atlas-research-") || ["satellite-imagery", "precision-fill", "precision-halo", "precision-line", "source-site-detail", ...imageSiteLayers].includes(layer.id) || layer.type === "background") continue;
      const show = basemap === "map" && (layer.id !== "map-ground-detail" || aerial) && (layer.id !== "drawn-ground" || !aerial);
      map.setLayoutProperty(layer.id, "visibility", show ? "visible" : "none");
    }
    if (basemap === "satellite") setImageryState(value => value === "idle" ? "loading" : value);
  }, [basemap, ready, aerial]);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    for (const id of imageSiteLayers) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", imageSitesOn ? "visible" : "none");
    if (!imageSitesOn) setImageSite(null);
  }, [imageSitesOn, ready]);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    if (offMap) {
      map.stop();
      return;
    }
    if (restoring.current) {
      restoring.current = false;
      return;
    }
    requestAnimationFrame(() => map.resize());
    if (mode === "3d") {
      var _map$queryTerrainElev;
      map.stop();
      // Keep separate hillshade and elevation sources for MapLibre. Only
      // create the second DEM source on the first terrain request.
      if (!map.getSource("terrain")) map.addSource("terrain", elevationSource);
      map.setTerrain({
        source: "terrain",
        exaggeration
      });
      map.setCenterClampedToGround(false);
      // Keep the selected scale while terrain below sea level loads. An eased
      // elevation transition can recalculate the zoom back to a regional view.
      map.jumpTo({
        pitch: 60,
        bearing: map.getBearing() || -18,
        elevation: (_map$queryTerrainElev = map.queryTerrainElevation(map.getCenter())) !== null && _map$queryTerrainElev !== void 0 ? _map$queryTerrainElev : 0
      });
      syncTerrainCamera(map);
    } else {
      map.setCenterClampedToGround(true);
      map.setTerrain(null);
      map.easeTo({
        pitch: 0,
        bearing: 0,
        duration: reduced.current ? 0 : 700
      });
    }
  }, [mode, ready, offMap]);
  useEffect(() => {
    const map = mapRef.current;
    if (ready && mode === "3d" && map !== null && map !== void 0 && map.getSource("terrain")) {
      map.setTerrain({
        source: "terrain",
        exaggeration
      });
      syncTerrainCamera(map);
    }
  }, [exaggeration, ready, mode]);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || focusNonce === 0 || offMap || viewingSiloamSource || mode === "site") return;
    const p = places.find(p => p.id === focusId);
    const bounds = p ? candidateBounds(p) : null;
    if (bounds) {
      map.fitBounds(bounds, {
        maxZoom: 16.7,
        pitch: mode === "3d" ? 60 : 0,
        bearing: mode === "3d" ? -18 : 0,
        duration: reduced.current ? 0 : 1100,
        essential: false
      });
    }
  }, [focusNonce, ready, focusId, places]);
  useEffect(() => {
    const map = mapRef.current;
    if (ready && map && props.restoreCamera) {
      restoring.current = true;
      map.stop();
      map.jumpTo(props.restoreCamera);
      requestAnimationFrame(() => {
        restoring.current = false;
      });
    }
  }, [ready, props.restoreNonce]);
  useEffect(() => {
    if (mobileView === "map") requestAnimationFrame(() => {
      var _mapRef$current4;
      return (_mapRef$current4 = mapRef.current) === null || _mapRef$current4 === void 0 ? void 0 : _mapRef$current4.resize();
    });
  }, [mobileView]);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    let cancelled = false;
    siteRuntime.current = null;
    if (map.getLayer("source-site-detail")) map.removeLayer("source-site-detail");
    if (!modelAvailable || offMap) {
      setSiteState("unavailable");
      return;
    }
    if (!needsSite) {
      setSiteState("idle");
      return;
    }
    setSiteState("loading");
    setSiteStyle(null);
    setSiteRegistered(false);
    // The Ancient ground view draws the plan's bare build, made without today's mapped features; without one it is drawn smooth.
    const blocks = modelStyle === "minecraft" ? import("/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-minecraft.ts.js").then(m => m.loadMinecraftBuild(plan.id, selectedPlace.id, planLayer, ancient)).catch(() => null) : Promise.resolve(null);
    const terrain = plan.terrain === "wide" ? loadTerrainPatch(selectedPlace.id) : Promise.resolve(null);
    const setting = viewOptions.modernContext && plan.terrain === "wide" && !ancient ? import("/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-minecraft.ts.js").then(m => m.loadSiteContext(plan.id)).catch(() => null) : Promise.resolve(null);
    const surface = modelStyle === "smooth" ? surfacePatch(selectedPlace) : Promise.resolve(null);
    void Promise.all([import("/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-map-site-layer.ts.js"), blocks, terrain, setting, surface]).then(([{
      createMapSiteLayer
    }, loaded, patch, context, relief]) => {
      var _loaded$pads;
      if (cancelled || mapRef.current !== map) return;
      const ground = ancient ? ancientGround(plan.id) : null,
        pads = ground ? ancientGroundPads(ground, patch === null || patch === void 0 ? void 0 : patch.centreElevation) : null;
      // A bare build stands for the view only if it was built with the pads the view has now.
      const build = ancient && loaded && JSON.stringify((_loaded$pads = loaded.pads) !== null && _loaded$pads !== void 0 ? _loaded$pads : null) !== JSON.stringify(pads) ? null : loaded;
      map.addLayer(createMapSiteLayer(map, plan, selectedPlace, runtime => {
        var _runtime$model$landsc;
        if (ground) {
          runtime.model.assumptions.unshift(ancientGroundAssumption(ground, !!pads));
          setAncientApplied(!!pads);
        }
        siteRuntime.current = runtime;
        setSiteState("ready");
        setSiteStyle(runtime.style);
        setSiteUnits(runtime.model.units);
        setSiteRegistered(runtime.model.landscape.registered ? (_runtime$model$landsc = runtime.model.landscape.registeredBy) !== null && _runtime$model$landsc !== void 0 ? _runtime$model$landsc : "outlines" : false);
        const request = pendingSite.current;
        pendingSite.current = null;
        if ((request === null || request === void 0 ? void 0 : request.key) === siteKey) {
          if (request.action === "walk") void enterWalk(request.at);else runtime.focus(request.feature);
        } else if (latest.current.mode === "site" && latest.current.representation === "walk" || rejoinWalk.current) {
          rejoinWalk.current = false;
          void enterWalk();
        } else if (!viewingSiloamSource && !map.getCanvas().dataset.archiveOverlay && latest.current.mode === "site") {
          runtime.focus();
        }
      }, message => {
        pendingSite.current = null;
        setSiteState(message);
      }, build, {
        layer: planLayer,
        relief,
        terrain: patch !== null && patch !== void 0 ? patch : undefined,
        context: context !== null && context !== void 0 ? context : undefined,
        pads: pads !== null && pads !== void 0 ? pads : undefined
      }));
    }).catch(() => {
      if (!cancelled) {
        pendingSite.current = null;
        setSiteState("Source model could not load.");
      }
    });
    return () => {
      var _walker$current4;
      cancelled = true;
      (_walker$current4 = walker.current) === null || _walker$current4 === void 0 || _walker$current4.stop();
      walker.current = null;
      siteRuntime.current = null;
      if (mapRef.current === map && map.getLayer("source-site-detail")) map.removeLayer("source-site-detail");
    };
  }, [ready, plan === null || plan === void 0 ? void 0 : plan.id, focusId, modelAvailable, offMap, modelStyle, planLayer, ancient, siteRepresentation, needsSite]);
  function chooseLayer(id) {
    if (!plan || id === planLayer) return;
    phaseCamera.current = plan.id === "jericho-late" && walker.current ? {
      plan: plan.id,
      camera: walker.current.camera()
    } : null;
    rejoinWalk.current = !!walker.current;
    setWalking(false);
    setLayerChoice(choice => ({
      ...choice,
      [plan.id]: id
    }));
  }
  function chooseStyle(style) {
    if (style === modelStyle) return;
    // Rebuilding the layer ends a walk; come back to eye level in the other style.
    rejoinWalk.current = !!walker.current;
    setWalking(false);
    setModelStyle(style);
    try {
      localStorage.setItem("atlas-model-style", style);
    } catch {}
  }
  function chooseGround(view) {
    if (view === groundView) return;
    rejoinWalk.current = !!walker.current;
    setWalking(false);
    setGroundView(view);
  }
  useEffect(() => {
    var _siteRuntime$current;
    (_siteRuntime$current = siteRuntime.current) === null || _siteRuntime$current === void 0 || _siteRuntime$current.setFeature(localFeature);
  }, [localFeature, siteState]);
  useEffect(() => {
    var _siteRuntime$current2;
    (_siteRuntime$current2 = siteRuntime.current) === null || _siteRuntime$current2 === void 0 || _siteRuntime$current2.setSigns(signsOn);
  }, [signsOn, siteState]);
  const measurePoints = useMemo(() => {
    var _plan$id;
    return measurement.plan !== null && measurement.plan === ((_plan$id = plan === null || plan === void 0 ? void 0 : plan.id) !== null && _plan$id !== void 0 ? _plan$id : null) ? measurement.points : [];
  }, [measurement, plan === null || plan === void 0 ? void 0 : plan.id]);
  useEffect(() => {
    var _plan$id2, _siteRuntime$current3;
    measureState.current = {
      on: measureOn,
      plan: (_plan$id2 = plan === null || plan === void 0 ? void 0 : plan.id) !== null && _plan$id2 !== void 0 ? _plan$id2 : null,
      points: measurePoints
    };
    (_siteRuntime$current3 = siteRuntime.current) === null || _siteRuntime$current3 === void 0 || _siteRuntime$current3.setMeasure(walking && measureOn ? measurePoints : []);
  }, [measureOn, measurePoints, walking, siteState, plan === null || plan === void 0 ? void 0 : plan.id]);
  // Esc clears a measurement before it leaves a photo view or the walk; with the mouse captured it releases the mouse.
  useEffect(() => {
    const escape = e => {
      const s = measureState.current;
      if (e.key !== "Escape" || document.pointerLockElement || !s.on || !s.points.length) return;
      e.stopPropagation();
      e.preventDefault();
      measureState.current = {
        ...s,
        points: []
      };
      setMeasurement({
        plan: s.plan,
        points: []
      });
    };
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, []);
  // A click or tap at eye level picks a point on what is drawn; a third one starts again.
  function pickPoint(x, y) {
    var _siteRuntime$current4;
    const s = measureState.current;
    if (!s.on) return false;
    const p = (_siteRuntime$current4 = siteRuntime.current) === null || _siteRuntime$current4 === void 0 ? void 0 : _siteRuntime$current4.pick(x, y);
    if (!p) return true;
    const points = s.points.length >= 2 ? [p] : [...s.points, p];
    measureState.current = {
      ...s,
      points
    };
    setMeasurement({
      plan: s.plan,
      points
    });
    return true;
  }
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || walking) return;
    const padding = mapPadding(map),
      width = map.getContainer().clientWidth,
      height = map.getContainer().clientHeight;
    if (props.inspection) {
      if (width <= 800 || props.inspection === "tests" || !viewOptions.reviewed && props.inspection === "compare") padding.bottom = Math.min(height * .8, height - 180);else padding.right = Math.min(644, width * .52 + 24);
    } else if (panel) {
      if (width > 800) padding.right = Math.min(434, width * .46 + 24);else padding.bottom = Math.min(520, height * .57, height - 125);
    }
    map.easeTo({
      padding,
      duration: reduced.current ? 0 : 220
    });
  }, [panel, props.inspection, ready, walking]);
  useEffect(() => {
    const close = event => {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("dialog[open]")) return;
      pendingSite.current = null;
      if (walker.current) stopWalk();else setPanel(null);
    };
    const reset = () => overview();
    window.addEventListener("keydown", close);
    window.addEventListener("atlas:overview", reset);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("atlas:overview", reset);
    };
  }, [ready]);
  function selectFeature(id) {
    var _props$onFeature;
    setLocalFeature(id);
    (_props$onFeature = props.onFeature) === null || _props$onFeature === void 0 || _props$onFeature.call(props, id);
    if (!walking && modelAvailable) focusSite(id !== null && id !== void 0 ? id : undefined);
  }
  function stopWalk() {
    var _walker$current5;
    (_walker$current5 = walker.current) === null || _walker$current5 === void 0 || _walker$current5.stop();
    walker.current = null;
    setWalking(false);
    setPoolPlanOpen(false);
  }
  function inspectEvidence(view) {
    var _props$onInspect;
    stopWalk();
    setPanel(null);
    (_props$onInspect = props.onInspect) === null || _props$onInspect === void 0 || _props$onInspect.call(props, view);
  }
  function focusSite(feature) {
    if (siteRuntime.current) {
      siteRuntime.current.focus(feature);
      return;
    }
    if (needsSite && !["idle", "loading", "ready"].includes(siteState)) {
      setDropMessage("The site model is unavailable.");
      return;
    }
    pendingSite.current = {
      key: siteKey,
      action: "focus",
      feature
    };
    setRequested(siteKey);
  }
  async function enterWalk(at) {
    if (modelAvailable && !siteRuntime.current && ["idle", "loading", "ready"].includes(siteState)) {
      pendingSite.current = {
        key: siteKey,
        action: "walk",
        at
      };
      setRequested(siteKey);
      return;
    }
    const map = mapRef.current,
      site = siteRuntime.current;
    if (!map || !site) {
      setDropMessage((selectedPlace === null || selectedPlace === void 0 ? void 0 : selectedPlace.lat) == null ? "This site has no established map location. Explore its source plan here, or select a mapped site such as Qumran to walk around." : "This site has no source-based 3D coverage yet. Explore its photos and references here.");
      return;
    }
    if (walker.current) stopWalk();
    const {
      startMapWalk
    } = await import("/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-map-walk.ts.js");
    if (mapRef.current !== map || siteRuntime.current !== site) return;
    const saved = phaseCamera.current;
    phaseCamera.current = null;
    setPanel(null);
    setDropMessage("");
    setWalking(true);
    try {
      walker.current = startMapWalk(map, site, setWalkPosition, at, {
        onPick: pickPoint,
        resume: (saved === null || saved === void 0 ? void 0 : saved.plan) === (plan === null || plan === void 0 ? void 0 : plan.id) ? saved === null || saved === void 0 ? void 0 : saved.camera : undefined
      });
    } catch (error) {
      setWalking(false);
      setDropMessage(error instanceof Error ? error.message : "This spot has no clear standing space.");
    }
  }
  function mapPadding(map) {
    const {
      clientWidth,
      clientHeight
    } = map.getContainer();
    // On narrow displays the selected site and scale span the map center.
    const narrow = clientWidth <= 800 && clientHeight >= 420;
    return {
      top: Math.min(narrow ? 86 : 60, clientHeight * .20),
      bottom: narrow ? Math.min(185, clientHeight * .37) : Math.min(136, clientHeight * .28),
      left: Math.min(55, clientWidth * .12),
      right: Math.min(65, clientWidth * .15)
    };
  }
  function inspectSite() {
    var _mapRef$current5;
    const place = places.find(p => p.id === focusId);
    if ((place === null || place === void 0 ? void 0 : place.lat) == null || place.lon == null) return;
    stopWalk();
    if (modelAvailable) {
      focusSite();
      return;
    }
    // Leave context around the estimate and stay near the native aerial scale.
    (_mapRef$current5 = mapRef.current) === null || _mapRef$current5 === void 0 || _mapRef$current5.flyTo({
      center: [place.lon, place.lat],
      zoom: 17.25,
      pitch: mode === "3d" ? 65 : 0,
      duration: reduced.current ? 0 : 1000
    });
  }
  function overview() {
    pendingSite.current = null;
    stopWalk();
    setPanel(null);
    const map = mapRef.current,
      bounds = allSiteBounds(places);
    if (!map || !bounds) return;
    map.setPadding(mapPadding(map));
    map.fitBounds(bounds, {
      pitch: 0,
      bearing: 0,
      maxZoom: 12,
      duration: reduced.current ? 0 : 900
    });
  }
  function fitEntry() {
    const bounds = mappedCandidates.flatMap(c => {
      const p = places.find(p => p.id === c.placeId);
      const b = p ? candidateBounds(p) : null;
      return b ? [b] : [];
    });
    if (!bounds.length) return;
    const map = mapRef.current;
    if (map) map.fitBounds([[Math.min(...bounds.map(b => b[0][0])), Math.min(...bounds.map(b => b[0][1]))], [Math.max(...bounds.map(b => b[1][0])), Math.max(...bounds.map(b => b[1][1]))]], {
      maxZoom: 16.7,
      pitch: mode === "3d" ? 55 : 0,
      duration: reduced.current ? 0 : 800
    });
  }
  // Keep overview labels inside the canvas, including after rotation and resize.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    function layout() {
      const width = map.getContainer().clientWidth;
      for (const {
        button,
        place
      } of markers.current) {
        const x = map.project([place.lon, place.lat]).x;
        button.toggleAttribute("data-label-left", x > width * .54);
        const reference = ["beth_shean", "gerizim", "jer_bethesda", "tell_es_sultan"].includes(place.id);
        button.toggleAttribute("data-reference", reference && map.getZoom() < 10 && backgroundUnavailable);
      }
    }
    layout();
    map.on("moveend", layout);
    map.on("resize", layout);
    return () => {
      map.off("moveend", layout);
      map.off("resize", layout);
    };
  }, [ready, backgroundUnavailable]);
  const position = entries.indexOf(entry);
  const title = (_selectedPlace$shortN = selectedPlace === null || selectedPlace === void 0 ? void 0 : selectedPlace.shortName) !== null && _selectedPlace$shortN !== void 0 ? _selectedPlace$shortN : "Location unresolved";
  const candidate = entry.candidates.find(c => c.placeId === focusId);
  const identification = !candidate ? "No candidate assigned" : candidate.status === "eliminated" ? "Excluded for this entry" : "Proposed identification";
  const locationLabel = (selectedPlace === null || selectedPlace === void 0 ? void 0 : selectedPlace.locationStatus) === "historical" ? "Historical estimate · " + selectedPlace.precision.split(/[;(]/)[0].trim() : (selectedPlace === null || selectedPlace === void 0 ? void 0 : selectedPlace.locationStatus) === "withheld" ? "Location withheld" : !selectedPlace ? "No candidate assigned" : selectedPlace.lat == null ? "Location unresolved" : selectedPlace.locationStatus === "regional" ? "Regional locator · approximate" : `Coordinate uncertainty ${selectedPlace.precision}`;
  const mappedCandidates = entry.candidates.filter(c => c.status !== "eliminated" && places.some(p => p.id === c.placeId && p.lat != null));
  const controls = !offMap && !walking && !props.inspection && !panel;
  const closePanel = () => setPanel(null);
  useEffect(() => {
    var _container$current;
    const body = (_container$current = container.current) === null || _container$current === void 0 || (_container$current = _container$current.parentElement) === null || _container$current === void 0 ? void 0 : _container$current.querySelector(".map-inline-body");
    if (body) body.scrollTop = 0;
  }, [panel]);
  const trigger = useRef(null);
  const panelOpen = !!panel && !offMap && !props.inspection && !walking;
  useEffect(() => {
    if (props.inspection) {
      trigger.current = "explore";
      return;
    }
    if (panelOpen) {
      var _container$current2, _panelRoot$querySelec;
      trigger.current = panel === "layers" ? "layers" : "explore";
      const panelRoot = (_container$current2 = container.current) === null || _container$current2 === void 0 || (_container$current2 = _container$current2.parentElement) === null || _container$current2 === void 0 ? void 0 : _container$current2.querySelector(".map-inline-panel");
      panelRoot === null || panelRoot === void 0 || (_panelRoot$querySelec = panelRoot.querySelector("header button[aria-pressed=true],header > button")) === null || _panelRoot$querySelec === void 0 || _panelRoot$querySelec.focus({
        preventScroll: true
      });
    } else if (trigger.current && controls) {
      var _container$current3;
      const selector = trigger.current === "layers" ? ".flow-layers" : ".flow-explore";
      (_container$current3 = container.current) === null || _container$current3 === void 0 || (_container$current3 = _container$current3.parentElement) === null || _container$current3 === void 0 || (_container$current3 = _container$current3.querySelector(selector)) === null || _container$current3 === void 0 || _container$current3.focus({
        preventScroll: true
      });
      trigger.current = null;
    }
  }, [panelOpen, controls, props.inspection]);
  useEffect(() => {
    const found = () => {
      setPanel(null);
      requestAnimationFrame(() => {
        var _container$current4;
        return (_container$current4 = container.current) === null || _container$current4 === void 0 || (_container$current4 = _container$current4.parentElement) === null || _container$current4 === void 0 || (_container$current4 = _container$current4.querySelector(".flow-explore")) === null || _container$current4 === void 0 ? void 0 : _container$current4.focus({
          preventScroll: true
        });
      });
    };
    window.addEventListener("atlas:found", found);
    return () => window.removeEventListener("atlas:found", found);
  }, []);
  const mapNotice = basemap === "map" && backgroundUnavailable ? "Basemap unavailable" : basemap === "map" && !aerial && mapZoom >= 15.5 && drawingFailed ? "Detailed relief unavailable" : imageryState !== "unavailable" ? "" : basemap === "satellite" ? "Satellite unavailable" : aerial && mapZoom >= 15.5 ? "Ground imagery unavailable" : "";
  const selectedFeature = plan === null || plan === void 0 ? void 0 : plan.features.find(feature => feature.id === localFeature);
  const modelSettings = modelAvailable && /*#__PURE__*/_jsxs("details", {
    className: "map-model-settings",
    children: [/*#__PURE__*/_jsx("summary", {
      children: "3D display settings"
    }), /*#__PURE__*/_jsxs("p", {
      children: [plan === null || plan === void 0 ? void 0 : plan.label, " \xB7 ", siteState !== "ready" ? "Open the model to check alignment" : siteRegistered === "imagery" ? "registered to satellite imagery" : siteRegistered ? "registered to mapped outlines" : "approximate alignment", siteStyle === "minecraft" ? " · built in Minecraft" : ""]
    }), /*#__PURE__*/_jsxs("div", {
      className: "map-model-style",
      role: "group",
      "aria-label": "Model style",
      children: [/*#__PURE__*/_jsx("button", {
        "aria-pressed": modelStyle === "minecraft",
        onClick: () => chooseStyle("minecraft"),
        title: "The source model built block by block in a Minecraft server",
        children: "Blocks"
      }), /*#__PURE__*/_jsx("button", {
        "aria-pressed": modelStyle === "smooth",
        onClick: () => chooseStyle("smooth"),
        title: "The source model with smooth geometry",
        children: "Smooth"
      })]
    }), (plan === null || plan === void 0 ? void 0 : plan.layers) && plan.layers.length > 1 && /*#__PURE__*/_jsx("div", {
      className: "map-model-style map-model-layer",
      role: "group",
      "aria-label": "Remains or reconstruction",
      children: plan.layers.map(l => /*#__PURE__*/_jsx("button", {
        "aria-pressed": planLayer === l.id,
        onClick: () => chooseLayer(l.id),
        title: l.label,
        children: l.kind === "observed" ? "Remains" : l.label.replace(/\s*\(.*$/, "").replace(/,.*$/, "")
      }, l.id))
    }), viewOptions.modernContext && groundChoice && /*#__PURE__*/_jsxs("div", {
      className: "map-model-style map-model-ground",
      role: "group",
      "aria-label": "Ground",
      children: [/*#__PURE__*/_jsx("button", {
        "aria-pressed": !ancient,
        onClick: () => chooseGround("today"),
        title: "Today's terrain with today's mapped features (OpenStreetMap)",
        children: "Today"
      }), /*#__PURE__*/_jsx("button", {
        "aria-pressed": ancient,
        onClick: () => chooseGround("ancient"),
        title: "Today's terrain without the modern mapped features",
        children: "Ancient ground"
      })]
    }), ancient && plan && /*#__PURE__*/_jsxs("small", {
      className: "map-layer-note map-ground-note",
      children: [ancientGroundCaption(ancientGround(plan.id), ancientApplied), modelStyle === "minecraft" && siteStyle === "smooth" ? " Blocks include today’s features, so this view is drawn smooth." : ""]
    }), (layerInfo === null || layerInfo === void 0 ? void 0 : layerInfo.kind) === "published-reconstruction" && /*#__PURE__*/_jsxs("small", {
      className: "map-layer-note",
      children: [layerInfo.label, ": a published reconstruction. Pale parts with a dashed grid are drawn only by it; heights that no source gives are illustrative."]
    })]
  });
  return /*#__PURE__*/_jsxs("section", {
    "data-inspection": (_props$inspection = props.inspection) !== null && _props$inspection !== void 0 ? _props$inspection : undefined,
    "data-walking": walking,
    "data-site-state": siteState,
    "data-site-plan": (_plan$id3 = plan === null || plan === void 0 ? void 0 : plan.id) !== null && _plan$id3 !== void 0 ? _plan$id3 : "",
    className: `map-surface ${offMap ? "ground-mode" : ""} ${mode === "scroll" ? "scroll-mode" : ""} ${mode === "scene" ? "scene-mode" : ""}`,
    onDragOver: e => e.preventDefault(),
    "aria-label": mode === "scroll" ? "The text of the scroll" : mode === "landscape" ? "Historical landscapes" : mode === "dossier" ? "Place dossier" : "Interactive candidate map",
    children: [/*#__PURE__*/_jsx("div", {
      ref: container,
      className: "map-canvas",
      "data-map-frame": mapFrame,
      "data-terrain": mode === "3d" ? terrainState : "off",
      onPointerDown: panelOpen ? closePanel : undefined,
      "aria-hidden": offMap,
      inert: offMap,
      "data-basemap": basemap,
      "data-drawing": basemap === "map" && !aerial && !drawingFailed ? "on" : "off",
      "data-model-place": modelAvailable && (siteState === "ready" || siteState === "loading") ? focusId : undefined,
      "data-site-labels": mapZoom >= 15,
      "data-modern-layer-count": modernLayerCount !== null && modernLayerCount !== void 0 ? modernLayerCount : "loading",
      "data-map-zoom": mapZoom.toFixed(3),
      "aria-label": "Geographic map of the Copper Scroll candidate sites"
    }), /*#__PURE__*/_jsx("div", {
      className: "map-paper-overlay"
    }), walking && modelAvailable && /*#__PURE__*/_jsxs("div", {
      className: "map-site-caption",
      children: [/*#__PURE__*/_jsxs("span", {
        children: ["Eye level \xB7 ", siteRegistered === "imagery" ? "image-aligned" : siteRegistered ? "outline-aligned" : "approximate alignment"]
      }), /*#__PURE__*/_jsx("button", {
        onClick: () => {
          stopWalk();
          setPanel("sources");
        },
        children: "Model & sources"
      }), walking && (plan === null || plan === void 0 ? void 0 : plan.id) === "jericho-late" && /*#__PURE__*/_jsx(JerichoWalk, {
        layer: planLayer,
        onLayer: chooseLayer,
        open: poolPlanOpen,
        setOpen: setPoolPlanOpen
      })]
    }), controls && /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsxs("button", {
        className: "flow-layers",
        onClick: openResearchLayers,
        "aria-label": "Map layers",
        children: [/*#__PURE__*/_jsx(Layers, {
          size: 18
        }), "Layers", (layerSummary || mode === "3d" || basemap === "satellite") && /*#__PURE__*/_jsx("span", {
          "aria-label": "Active layers",
          children: " \u2022"
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "flow-zoom",
        children: [/*#__PURE__*/_jsx("button", {
          disabled: !ready,
          "aria-label": "Zoom in",
          onClick: () => {
            var _mapRef$current6;
            return (_mapRef$current6 = mapRef.current) === null || _mapRef$current6 === void 0 ? void 0 : _mapRef$current6.zoomIn();
          },
          children: /*#__PURE__*/_jsx(Plus, {
            size: 18
          })
        }), /*#__PURE__*/_jsx("button", {
          disabled: !ready,
          "aria-label": "Zoom out",
          onClick: () => {
            var _mapRef$current7;
            return (_mapRef$current7 = mapRef.current) === null || _mapRef$current7 === void 0 ? void 0 : _mapRef$current7.zoomOut();
          },
          children: /*#__PURE__*/_jsx(Minus, {
            size: 18
          })
        }), /*#__PURE__*/_jsx("button", {
          disabled: !ready,
          "aria-label": "Return to map overview",
          title: "Show all mapped sites",
          onClick: overview,
          children: /*#__PURE__*/_jsx(Maximize, {
            size: 16
          })
        })]
      }), props.onBack && /*#__PURE__*/_jsxs("button", {
        className: "flow-back",
        onClick: props.onBack,
        "aria-label": "Back within atlas",
        children: [/*#__PURE__*/_jsx(ChevronLeft, {
          size: 18
        }), "Back"]
      })]
    }), walking && /*#__PURE__*/_jsxs("button", {
      className: "flow-exit",
      onClick: stopWalk,
      children: [/*#__PURE__*/_jsx(X, {
        size: 18
      }), "Exit walk"]
    }), dropMessage && !offMap && /*#__PURE__*/_jsxs("div", {
      className: "map-drop-hint",
      role: "status",
      children: [dropMessage, /*#__PURE__*/_jsx("button", {
        "aria-label": "Dismiss walking message",
        onClick: () => setDropMessage(""),
        children: /*#__PURE__*/_jsx(X, {
          size: 14
        })
      })]
    }), walking && /*#__PURE__*/_jsx(WalkReferences, {
      placeId: focusId,
      planId: plan === null || plan === void 0 ? void 0 : plan.id,
      ...walkTools
    }, focusId !== null && focusId !== void 0 ? focusId : "none"), walking && measureOn && /*#__PURE__*/_jsx(WalkMeasureCard, {
      points: measurePoints,
      style: siteStyle,
      units: siteUnits,
      onClear: () => setMeasurement({
        plan: null,
        points: []
      })
    }), walking && /*#__PURE__*/_jsxs("div", {
      className: "map-walk-controls",
      "aria-label": "Walk controls",
      children: [/*#__PURE__*/_jsx("span", {
        children: "Drag to look \xB7 WASD / arrows to move"
      }), /*#__PURE__*/_jsxs("details", {
        className: "flow-walk-help",
        children: [/*#__PURE__*/_jsx("summary", {
          children: "More controls"
        }), /*#__PURE__*/_jsxs("small", {
          className: "walk-keyboard-help",
          children: ["Space jump (hold to repeat) \xB7 Ctrl / double-tap W/S sprint \xB7 Shift crouch", /*#__PURE__*/_jsx("br", {}), "Double-tap Space to fly: Space up \xB7 Shift down \xB7 double-tap again to drop", /*#__PURE__*/_jsx("br", {}), "Double-click for mouse look \xB7 Esc releases \xB7 R resets position"]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "walk-options",
        children: [/*#__PURE__*/_jsx("button", {
          "aria-pressed": signsOn,
          title: "Show or hide the feature signs",
          onClick: () => {
            var _mapRef$current8;
            setSignsOn(on => !on);
            (_mapRef$current8 = mapRef.current) === null || _mapRef$current8 === void 0 || _mapRef$current8.getCanvas().focus();
          },
          children: "Signs"
        }), /*#__PURE__*/_jsx("button", {
          "aria-pressed": measureOn,
          title: "Measure between two points on the display model (exploratory, not a test)",
          onClick: () => {
            var _mapRef$current9;
            const on = !measureOn;
            setMeasureOn(on);
            if (!on) setMeasurement({
              plan: null,
              points: []
            });
            (_mapRef$current9 = mapRef.current) === null || _mapRef$current9 === void 0 || _mapRef$current9.getCanvas().focus();
          },
          children: "Measure"
        })]
      }), /*#__PURE__*/_jsxs("small", {
        children: [(_walker$current6 = walker.current) !== null && _walker$current6 !== void 0 && _walker$current6.stance().flying ? "Flying" : (_walker$current7 = walker.current) !== null && _walker$current7 !== void 0 && _walker$current7.stance().grounded ? "On ground" : "Airborne", (_walker$current8 = walker.current) !== null && _walker$current8 !== void 0 && _walker$current8.stance().sprinting ? " · Sprinting" : "", (_walker$current9 = walker.current) !== null && _walker$current9 !== void 0 && _walker$current9.stance().crouched ? " · Crouching" : ""]
      }), /*#__PURE__*/_jsx("output", {
        "aria-label": "Walk camera position",
        children: walkPosition.map(n => n.toFixed(1)).join(", ")
      })]
    }), walking && /*#__PURE__*/_jsx(WalkTouchControls, {
      walker: () => walker.current,
      flying: (_walker$current$stanc = (_walker$current0 = walker.current) === null || _walker$current0 === void 0 ? void 0 : _walker$current0.stance().flying) !== null && _walker$current$stanc !== void 0 ? _walker$current$stanc : false,
      crouched: (_walker$current$stanc2 = (_walker$current1 = walker.current) === null || _walker$current1 === void 0 ? void 0 : _walker$current1.stance().crouched) !== null && _walker$current$stanc2 !== void 0 ? _walker$current$stanc2 : false,
      sprintEnabled: (_walker$current$stanc3 = (_walker$current10 = walker.current) === null || _walker$current10 === void 0 ? void 0 : _walker$current10.stance().sprintEnabled) !== null && _walker$current$stanc3 !== void 0 ? _walker$current$stanc3 : false
    }), controls && /*#__PURE__*/_jsxs("aside", {
      className: "flow-dock",
      "aria-label": "Selected site",
      "data-place": focusId !== null && focusId !== void 0 ? focusId : "",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "flow-choice",
        children: [/*#__PURE__*/_jsx("button", {
          "aria-label": "Previous entry",
          disabled: !position,
          onClick: () => props.onChoose(entries[position - 1].id),
          children: /*#__PURE__*/_jsx(ChevronLeft, {
            size: 19
          })
        }), /*#__PURE__*/_jsxs("div", {
          className: "flow-title",
          "aria-live": "polite",
          "aria-atomic": "true",
          children: [/*#__PURE__*/_jsxs("span", {
            children: ["Entry ", entry.id, " \xB7 ", entry.title]
          }), /*#__PURE__*/_jsx("strong", {
            children: title
          }), selectedPlace && /*#__PURE__*/_jsx("small", {
            children: identification
          }), /*#__PURE__*/_jsx("small", {
            children: locationLabel
          })]
        }), /*#__PURE__*/_jsx("button", {
          "aria-label": "Next entry",
          disabled: position === entries.length - 1,
          onClick: () => props.onChoose(entries[position + 1].id),
          children: /*#__PURE__*/_jsx(ChevronRight, {
            size: 19
          })
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "flow-actions",
        children: [/*#__PURE__*/_jsx("button", {
          className: "flow-explore",
          onClick: () => setPanel("overview"),
          children: "Explore"
        }), modelAvailable && plan && (mapZoom < 15.5 ? /*#__PURE__*/_jsx("a", {
          className: "flow-model",
          href: modelHash(entry.id, plan, focusId),
          onClick: event => {
            if (location.hash === event.currentTarget.hash) {
              event.preventDefault();
              inspectSite();
            }
          },
          "aria-label": "View 3D site model",
          children: "3D view"
        }) : /*#__PURE__*/_jsx("button", {
          disabled: !["ready", "idle", "loading"].includes(siteState),
          onClick: () => void enterWalk(),
          "aria-label": "Walk around this site",
          children: "Walk"
        })), /*#__PURE__*/_jsxs("button", {
          onClick: onText,
          "aria-label": `Read entry ${entry.id}`,
          children: [/*#__PURE__*/_jsx(BookOpen, {
            size: 17
          }), "Read"]
        })]
      })]
    }), !offMap && !walking && imageSitesOn && imageSite && /*#__PURE__*/_jsxs("aside", {
      className: "map-image-site-card",
      "aria-label": "Image-checked place",
      children: [/*#__PURE__*/_jsx("button", {
        "aria-label": "Close",
        onClick: () => setImageSite(null),
        children: /*#__PURE__*/_jsx(X, {
          size: 14
        })
      }), /*#__PURE__*/_jsx("strong", {
        children: imageSite.name
      }), /*#__PURE__*/_jsx("span", {
        className: `image-site-status ${imageSite.group}`,
        children: imageSite.status
      }), /*#__PURE__*/_jsxs("p", {
        children: [imageSite.kind, imageSite.errorM != null ? ` · position error approximately ${imageSite.errorM} m` : ""]
      }), imageSite.note && /*#__PURE__*/_jsx("p", {
        children: imageSite.note
      }), /*#__PURE__*/_jsxs("small", {
        children: ["Position: ", imageSite.source, imageSite.image ? ` · images ${imageSite.image}` : "", ". Satellite image work of 11 November 2026; one reader. Not a scroll candidate."]
      })]
    }), !offMap && !ready && !error && /*#__PURE__*/_jsx("div", {
      className: "map-status",
      role: "status",
      children: "Unfolding the map\u2026"
    }), controls && ready && !(modelAvailable && mapZoom >= 15.5) && mapNotice && /*#__PURE__*/_jsx("div", {
      className: "flow-notice",
      role: "status",
      children: mapNotice
    }), !offMap && error && /*#__PURE__*/_jsxs("div", {
      className: "map-status",
      role: "status",
      children: [error, /*#__PURE__*/_jsx("button", {
        onClick: () => setRetry(v => v + 1),
        children: "Retry map"
      })]
    }), /*#__PURE__*/_jsx(ResearchLayers, {
      map: ready ? mapRef.current : null,
      site: focusId,
      visible: !offMap && !walking && !props.inspection && panel === "layers",
      plan: activeSheet,
      setPlan: setActiveSheet,
      open: openResearchLayers,
      close: () => setPanel(null),
      onSummary: setLayerSummary,
      children: /*#__PURE__*/_jsxs("section", {
        className: "flow-base",
        children: [/*#__PURE__*/_jsx("h3", {
          children: "Background"
        }), /*#__PURE__*/_jsxs("div", {
          className: "terrain-controls-row",
          children: [/*#__PURE__*/_jsxs("div", {
            role: "group",
            "aria-label": "Base map",
            children: [/*#__PURE__*/_jsxs("button", {
              type: "button",
              "aria-pressed": basemap === "map",
              onClick: () => setBasemap("map"),
              children: [/*#__PURE__*/_jsx(Map, {
                size: 16,
                "aria-hidden": true
              }), "Map"]
            }), /*#__PURE__*/_jsxs("button", {
              type: "button",
              "aria-pressed": basemap === "satellite",
              onClick: () => setBasemap("satellite"),
              children: [/*#__PURE__*/_jsx(Satellite, {
                size: 16,
                "aria-hidden": true
              }), "Satellite"]
            })]
          }), /*#__PURE__*/_jsxs("button", {
            type: "button",
            "aria-pressed": mode === "3d",
            title: "Toggle elevation on the current base map",
            onClick: () => {
              stopWalk();
              onMode(mode === "3d" ? "2d" : "3d");
            },
            children: [/*#__PURE__*/_jsx(Mountain, {
              size: 16,
              "aria-hidden": true
            }), "Terrain", /*#__PURE__*/_jsx("span", {
              "aria-hidden": true
            })]
          })]
        }), basemap === "map" && /*#__PURE__*/_jsxs("label", {
          style: {
            display: "flex",
            alignItems: "center",
            gap: 8,
            minHeight: 42,
            cursor: "pointer"
          },
          children: [/*#__PURE__*/_jsx("input", {
            type: "checkbox",
            style: {
              accentColor: "#204840"
            },
            checked: aerial,
            onChange: e => setAerial(e.target.checked)
          }), "Use aerial imagery at close zoom"]
        }), /*#__PURE__*/_jsx("small", {
          children: basemap === "map" && !aerial ? "Modern Mapterhorn relief with interpolated 5 m contours. The surface texture is illustrative." : "Modern Esri imagery. Dates and resolution vary by location. Site models have illustrative ground."
        }), !!imageSites.features.length && /*#__PURE__*/_jsxs("label", {
          className: "pilot-option image-sites-option",
          children: [/*#__PURE__*/_jsx("input", {
            type: "checkbox",
            checked: imageSitesOn,
            onChange: e => setImageSitesOn(e.target.checked)
          }), "Image-checked places \xB7 ", imageSites.features.length, /*#__PURE__*/_jsx("small", {
            children: "Positions read on satellite images of 1967, 1974 and 1978. Green: checked. Amber: probable. Grey: not confirmed. Names show at close zoom. These are not scroll candidates."
          })]
        }), mode === "3d" && /*#__PURE__*/_jsxs("label", {
          className: "relief-option",
          children: ["Relief ", /*#__PURE__*/_jsxs("span", {
            children: [exaggeration.toFixed(1), "\xD7"]
          }), /*#__PURE__*/_jsx("input", {
            "aria-label": "Terrain vertical exaggeration",
            type: "range",
            min: "1",
            max: "3",
            step: ".25",
            value: exaggeration,
            onChange: e => setExaggeration(+e.target.value)
          })]
        }), mode === "3d" && terrainState === "unavailable" && /*#__PURE__*/_jsx("p", {
          role: "status",
          children: "Elevation tiles are unavailable. Turn off Terrain or retry."
        }), layerSummary && /*#__PURE__*/_jsxs("p", {
          children: ["Showing ", layerSummary]
        }), /*#__PURE__*/_jsx("button", {
          onClick: () => {
            setPanel("history");
            onMode("landscape");
          },
          children: "Historical maps"
        }), /*#__PURE__*/_jsx("button", {
          onClick: () => {
            var _mapRef$current0;
            closePanel();
            (_mapRef$current0 = mapRef.current) === null || _mapRef$current0 === void 0 || _mapRef$current0.easeTo({
              bearing: 0,
              pitch: 0
            });
          },
          children: "Reset north"
        })]
      })
    }), !offMap && panel && panel !== "layers" && !props.inspection && /*#__PURE__*/_jsxs("aside", {
      id: "map-site-inspector",
      className: `map-inline-panel map-panel-${panel}`,
      "aria-label": "Site reference panel",
      children: [/*#__PURE__*/_jsxs("header", {
        children: [panel === "history" ? /*#__PURE__*/_jsx("strong", {
          children: "Historical maps"
        }) : /*#__PURE__*/_jsx("nav", {
          "aria-label": "Site reference views",
          children: [['overview', 'Site'], ['plan', 'Plan'], ['photos', 'Photos'], ['sources', 'Sources']].map(([id, label]) => /*#__PURE__*/_jsx("button", {
            "aria-pressed": panel === id,
            onClick: () => setPanel(id),
            hidden: id === "plan" && !plan,
            children: label
          }, id))
        }), /*#__PURE__*/_jsx("button", {
          "aria-label": "Close site reference panel",
          onClick: () => setPanel(null),
          children: /*#__PURE__*/_jsx(X, {
            size: 19
          })
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "map-inspector-context",
        children: [/*#__PURE__*/_jsx("strong", {
          children: title
        }), /*#__PURE__*/_jsx("span", {
          children: locationLabel
        }), selectedFeature && /*#__PURE__*/_jsxs("output", {
          "aria-label": "Selected site feature",
          children: ["Selected \xB7 ", selectedFeature.label]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "map-inline-body",
        children: [panel === "overview" && /*#__PURE__*/_jsxs("section", {
          className: "flow-details",
          children: [/*#__PURE__*/_jsxs("h2", {
            children: ["Entry ", entry.id, " \xB7 ", entry.title]
          }), entry.candidates.length > 1 && /*#__PURE__*/_jsxs("label", {
            children: ["Candidate", /*#__PURE__*/_jsx("select", {
              "aria-label": "Selected candidate",
              value: focusId !== null && focusId !== void 0 ? focusId : "",
              onChange: e => props.onChoose(entry.id, e.target.value),
              children: entry.candidates.map(c => {
                var _places$find2;
                return /*#__PURE__*/_jsxs("option", {
                  value: c.placeId,
                  children: [(_places$find2 = places.find(p => p.id === c.placeId)) === null || _places$find2 === void 0 ? void 0 : _places$find2.shortName, " \xB7 ", c.status]
                }, c.placeId);
              })
            })]
          }), /*#__PURE__*/_jsxs("p", {
            children: [identification, "."]
          }), (selectedPlace === null || selectedPlace === void 0 ? void 0 : selectedPlace.locationStatus) === "historical" && /*#__PURE__*/_jsxs("p", {
            children: ["Earlier Atlas estimate (", selectedPlace.precision, "). ", selectedPlace.note]
          }), sitePlans.some(p => p.supplementary) && /*#__PURE__*/_jsx("p", {
            children: /*#__PURE__*/_jsx("a", {
              style: {
                textDecoration: "underline"
              },
              href: ((_import$meta$env$BASE = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/") + "models.html",
              children: "Browse all site models"
            })
          }), !modelAvailable && (selectedPlace === null || selectedPlace === void 0 ? void 0 : selectedPlace.lat) != null && /*#__PURE__*/_jsx("button", {
            onClick: () => {
              closePanel();
              requestAnimationFrame(inspectSite);
            },
            children: "Focus on map"
          }), mappedCandidates.length > 1 && /*#__PURE__*/_jsx("button", {
            onClick: () => {
              closePanel();
              requestAnimationFrame(fitEntry);
            },
            children: "Fit mapped candidates"
          }), /*#__PURE__*/_jsx("button", {
            onClick: () => inspectEvidence("compare"),
            children: "Compare candidates & evidence"
          }), modelAvailable && plan ? /*#__PURE__*/_jsxs(_Fragment, {
            children: [/*#__PURE__*/_jsx("h3", {
              children: "3D site view"
            }), alternatives.length > 1 && /*#__PURE__*/_jsxs("label", {
              children: ["Site model", /*#__PURE__*/_jsx("select", {
                "aria-label": "Site model",
                value: plan.id,
                onChange: e => {
                  closePanel();
                  window.location.hash = modelHash(entry.id, alternatives[e.currentTarget.selectedIndex], focusId);
                },
                children: alternatives.map(p => /*#__PURE__*/_jsx("option", {
                  value: p.id,
                  children: p.label
                }, p.id))
              })]
            }), plan.supplementary && /*#__PURE__*/_jsx("p", {
              children: "Supplementary comparison. This plan does not establish the identification or its position."
            }), /*#__PURE__*/_jsx("p", {
              children: plan.source
            }), /*#__PURE__*/_jsx("p", {
              children: plan.limit
            }), /*#__PURE__*/_jsx("button", {
              onClick: () => {
                closePanel();
                requestAnimationFrame(inspectSite);
              },
              children: "View model"
            }), /*#__PURE__*/_jsx("button", {
              disabled: !["ready", "idle", "loading"].includes(siteState),
              onClick: () => void enterWalk(),
              children: "Walk"
            }), modelSettings]
          }) : /*#__PURE__*/_jsx("p", {
            children: "3D site view unavailable for this comparison."
          }), /*#__PURE__*/_jsxs("button", {
            onClick: onText,
            children: ["Read entry ", entry.id]
          })]
        }), panel === "plan" && registeredPlansAt(focusId).length > 0 && /*#__PURE__*/_jsx("button", {
          className: "map-plan-overlay-button",
          onClick: () => {
            var _sheets$find;
            const sheets = registeredPlansAt(focusId);
            const sheet = (_sheets$find = sheets.find(item => item.id === (plan === null || plan === void 0 ? void 0 : plan.id))) !== null && _sheets$find !== void 0 ? _sheets$find : sheets[0];
            setActiveSheet(sheet.id);
            openResearchLayers();
            fitResearchBounds(mapRef.current, researchExtent(sheet.corners));
          },
          children: "Overlay site plan on map"
        }), panel === "plan" && plan && /*#__PURE__*/_jsx(SiteReference, {
          place: selectedPlace,
          plan: plan,
          featureId: localFeature,
          restoreNonce: (_props$restoreNonce = props.restoreNonce) !== null && _props$restoreNonce !== void 0 ? _props$restoreNonce : 0,
          viewport: planViewport,
          onViewport: setPlanViewport,
          onFeature: selectFeature,
          onPlan: id => {
            var _props$onPlan;
            return (_props$onPlan = props.onPlan) === null || _props$onPlan === void 0 ? void 0 : _props$onPlan.call(props, id);
          },
          onRead: id => {
            onEntry(id);
            onMode("scroll");
          }
        }), panel === "photos" && /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsx(GroundView, {
            place: selectedPlace,
            entry: entry,
            places: places,
            onPlace: onPlace
          }, focusId), /*#__PURE__*/_jsx(MapVideoReferences, {
            placeId: focusId
          }, focusId)]
        }), panel === "sources" && /*#__PURE__*/_jsx(_Fragment, {
          children: /*#__PURE__*/_jsx(MapSourceReferences, {
            plan: plan,
            placeId: focusId,
            assumptions: (_siteRuntime$current$ = (_siteRuntime$current5 = siteRuntime.current) === null || _siteRuntime$current5 === void 0 ? void 0 : _siteRuntime$current5.model.assumptions) !== null && _siteRuntime$current$ !== void 0 ? _siteRuntime$current$ : [],
            entry: entry,
            onInspect: props.onInspect ? inspectEvidence : undefined
          }, (_plan$id4 = plan === null || plan === void 0 ? void 0 : plan.id) !== null && _plan$id4 !== void 0 ? _plan$id4 : focusId)
        }), panel === "history" && /*#__PURE__*/_jsx(Suspense, {
          fallback: /*#__PURE__*/_jsx("p", {
            children: "Opening historical imagery\u2026"
          }),
          children: /*#__PURE__*/_jsx(LandscapeView, {
            entry: entry,
            place: selectedPlace,
            onDossier: () => setPanel("sources")
          })
        })]
      })]
    }), mode === "scene" && /*#__PURE__*/_jsx(SceneView, {
      entry: entry,
      placeId: focusId,
      onText: onText
    }, entry.id), mode === "scroll" && /*#__PURE__*/_jsx(ScrollView, {
      entry: entry,
      entries: entries,
      places: Object.fromEntries(places.map(p => [p.id, p])),
      onEntry: onEntry,
      photograph: props.scrollPhoto,
      onPhotograph: props.onScrollPhoto,
      column: props.scrollColumn,
      onColumn: props.onScrollColumn,
      object3d: props.scroll3d,
      onObject3d: props.onScroll3d,
      onInspect: props.onInspect
    })]
  });
}

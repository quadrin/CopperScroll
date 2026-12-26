/* atlas-map.tsx */
"use client";
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { ChevronDown, ChevronLeft, ChevronRight, Layers, Maximize, Minus, Plus, X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import { installSiteRelief, loadTerrainPatch, surfacePatch } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-relief.ts.js";
import { allSiteBounds, candidateAreas, candidateBounds, mappedPlaces, openTo, rimOf, landAround } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-geography.ts.js";
import { landLayers } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-land.ts.js";
import { AIR_WINDOW, AIR_ZOOM, SKY, areaOf, drawAreas, lookFromAir } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-air.ts.js";
import { defaultCandidate } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-selection.ts.js";
import { addDrawing } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-map-drawing.ts.js";
import { groundDetail, imageryRequest, imagerySource, registerImagery } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-imagery.ts.js";
import ResearchLayers, { LayerGroup, fitResearchBounds, registeredPlansAt, researchExtent } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-research-layers.tsx.js";
import imageSites from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-image-sites.json.js";
import { modelHash, plansForPlace, sitePlans } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-explorer-model.ts.js";
import SiteReference from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-site-reference.tsx.js";
import { MapVideoReferences, MapSourceReferences } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-map-references.tsx.js";
import WalkReferences from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-walk-references.tsx.js";
import JerichoWalk from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-jericho-walk.tsx.js";
import WalkMeasureCard from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-walk-measure-card.tsx.js";
import WalkTouchControls from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-walk-touch.tsx.js";
import { ancientGround, ancientGroundAssumption, ancientGroundCaption, ancientGroundPads, hasAncientGround } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-ancient-ground.ts.js";
import { canBeDrawn, savedStyle, saveStyle } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-model-style.ts.js";
import { groupSites } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-site-groups.ts.js";
import { configureAtlasMapWorkers, openAtlasMap } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-map-runtime.ts.js";
import GroundView from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-ground.tsx.js";
import ScrollView from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-scroll.tsx.js";
import ScrollStrip from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-strip.tsx.js";
import LightDial, { NorthKey } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-light.tsx.js";
import FourScholars from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-scholars.tsx.js";
import viewOptions from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-view-options.json.js";
import publicModels from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-public-models.json.js";
import SceneView from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-scene.tsx.js";
import Boundary, { Reload } from "/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-boundary.tsx.js";
const LandscapeView = lazy(() => import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-landscape.tsx.js"));
const PAINTED = 12.3;
const INITIAL = { center: [35.367, 31.82], zoom: 10.3 };
const emptyCollection = { type: "FeatureCollection", features: [] };
function onObservation(map, x, y) {
  const layers = map.getStyle().layers.filter((layer) => "source" in layer && layer.source === "atlas-research-observations").map((layer) => layer.id);
  return layers.length > 0 && map.queryRenderedFeatures([x, y], { layers }).length > 0;
}
const elevationSource = { type: "raster-dem", url: "https://tiles.mapterhorn.com/tilejson.json", maxzoom: 13 };
const imageSiteLayers = ["image-sites-halo", "image-sites-points", "image-sites-labels"];
const tabs = [["overview", "Site"], ["plan", "Plan"], ["photos", "Photos"], ["sources", "Sources"]];
function routePanel(mode, representation, modelAvailable) {
  if (mode === "site") return modelAvailable && (representation === "model" || representation === "walk") ? null : "plan";
  return mode === "ground" ? "photos" : mode === "dossier" ? "sources" : mode === "landscape" ? "history" : null;
}
function locationOf(place) {
  if (!place) return "No candidate assigned";
  if (place.locationStatus === "withheld") return "Location withheld";
  if (place.lat == null) return "Location unresolved";
  const known = place.precision.replace(/^(regional locator, approximately|area)?\s*~?\s*/, "about ");
  if (place.locationStatus === "historical") return "Historical estimate, good to " + known.split(/[;(]/)[0].trim();
  return place.locationStatus === "regional" ? `Shown only as an area, ${known} around` : `Position known to ${known}`;
}
function watchAir(notify) {
  const query = matchMedia(AIR_WINDOW);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}
export default function AtlasMap(props) {
  const { entry, places, entries, focusId, focusNonce, visibleIds, mode, onMode, onPlace, onEntry, mobileView, onText } = props;
  const offMap = mode === "scroll" || mode === "scene";
  const selectedPlace = places.find((p) => p.id === focusId) ?? null;
  const plan = sitePlans.find((p) => p.id === props.planId) ?? plansForPlace(focusId)[0];
  const reviewedPlans = publicModels;
  const alternatives = plansForPlace(focusId).filter((p) => p.kind !== "survey-map" && reviewedPlans[entry.id]?.includes(p.id));
  const modelled = !!plan && plan.kind !== "survey-map" && !!focusId && plan.placeIds.includes(focusId) && !!reviewedPlans[entry.id]?.includes(plan.id);
  const spot = selectedPlace?.lat != null && selectedPlace.locationStatus !== "regional", modelAvailable = modelled && spot;
  const siteRepresentation = mode === "site" ? props.representation : void 0;
  const surface = useRef(null);
  const container = useRef(null);
  const mapRef = useRef(null);
  const markers = useRef([]);
  const latest = useRef(props);
  latest.current = props;
  const wide = useSyncExternalStore(watchAir, () => matchMedia(AIR_WINDOW).matches, () => false);
  const air = mode === "3d" && !!props.air && wide, inAir = useRef(air), insetting = useRef(false);
  inAir.current = air;
  const [ready, setReady] = useState(false);
  const [mapFrame, setMapFrame] = useState("loading");
  const [started, setStarted] = useState(!offMap);
  useEffect(() => {
    if (!offMap) setStarted(true);
  }, [offMap]);
  useEffect(() => {
    let gone = false, stop = () => {
    };
    void import("/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-map-sound.js.js").then(({ mountMapSound }) => {
      if (!gone && surface.current) stop = mountMapSound(surface.current);
    }).catch(() => {
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);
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
  const [panel, setPanel] = useState(() => routePanel(mode, siteRepresentation, modelAvailable));
  const shown = useRef(panel);
  shown.current = panel;
  useEffect(() => {
    if (props.inspection) setPanel(null);
  }, [props.inspection]);
  const [activeSheet, setActiveSheet] = useState("");
  const [activePhoto, setActivePhoto] = useState("");
  function uncover() {
    setActiveSheet("");
    setActivePhoto("");
  }
  useEffect(() => {
    if (siteRepresentation === "model" || siteRepresentation === "walk") uncover();
  }, [siteRepresentation, props.planId, props.restoreNonce]);
  const [overlays, setOverlays] = useState([]);
  const openResearchLayers = useCallback(() => setPanel("layers"), []);
  useEffect(() => {
    if (entry.id === "49" && plan?.id === "siloam-receiver" && siteRepresentation === "source") setActiveSheet("siloam-pool-excavation");
  }, [entry.id, plan?.id, siteRepresentation]);
  const [siteState, setSiteState] = useState("idle");
  const siteRuntime = useRef(null);
  const walker = useRef(null);
  const [walking, setWalking] = useState(false);
  const [walkPosition, setWalkPosition] = useState([0, 1.7, 0]);
  const [dropMessage, setDropMessage] = useState("");
  const [styleChoice, setStyleChoice] = useState(savedStyle), [drawingRefused, setDrawingRefused] = useState(false);
  const modelStyle = styleChoice === "drawn" && (drawingRefused || !canBeDrawn(plan?.id)) ? "smooth" : styleChoice;
  const [siteStyle, setSiteStyle] = useState(null), [siteRegistered, setSiteRegistered] = useState(false);
  const rejoinWalk = useRef(false);
  const siteKey = plan?.id + "@" + focusId;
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
  const [signsOn, setSignsOn] = useState(true);
  const [measureOn, setMeasureOn] = useState(false), [measurement, setMeasurement] = useState({ plan: null, points: [] }), [siteUnits, setSiteUnits] = useState(null);
  const measureState = useRef({ on: false, plan: null, points: [] });
  const [walkTools] = useState(() => ({ walker: () => walker.current, site: () => siteRuntime.current, container: () => mapRef.current?.getContainer() ?? null }));
  const [groundView, setGroundView] = useState("today"), [ancientApplied, setAncientApplied] = useState(false);
  const groundChoice = hasAncientGround(plan?.id), ancient = groundChoice && (!viewOptions.modernContext || groundView === "ancient");
  const [layerChoice, setLayerChoice] = useState({});
  const planLayer = (plan && layerChoice[plan.id]) ?? plan?.layers?.[0]?.id ?? "remains", layerInfo = plan?.layers?.find((l) => l.id === planLayer);
  const [localFeature, setLocalFeature] = useState(props.featureId ?? null);
  const [planViewport, setPlanViewport] = useState({ x: 0, y: 0, zoom: 1 });
  const restoring = useRef(false);
  const siloamCamera = useRef(null);
  const viewingSiloamSource = entry.id === "49" && plan?.id === "siloam-receiver" && siteRepresentation === "source";
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !viewingSiloamSource || !map) return;
    if (props.restoreCamera) map.jumpTo(props.restoreCamera);
    else if (siloamCamera.current) map.jumpTo(siloamCamera.current);
    else {
      const sheet = registeredPlansAt("jer_siloam").find((p) => p.id === "siloam-pool-excavation");
      inset(map);
      if (sheet) fitResearchBounds(map, researchExtent(sheet.corners));
    }
    const remember = () => {
      const c = map.getCenter();
      siloamCamera.current = { center: [c.lng, c.lat], zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() };
    };
    remember();
    map.on("moveend", remember);
    return () => {
      map.off("moveend", remember);
    };
  }, [ready, viewingSiloamSource]);
  const reduced = useRef(false);
  function syncTerrainCamera(map) {
    const terrain = map.getTerrain();
    if (!terrain || inAir.current || map.isMoving() || map.getCanvas().dataset.walkPosition) return;
    const factor = terrain.exaggeration ?? 1, sample = map.queryTerrainElevation(map.getCenter());
    if (sample != null && sample !== 0) terrainCameraElevation.current = sample / factor;
    if (terrainCameraElevation.current == null) return;
    const elevation = terrainCameraElevation.current * factor;
    if (Math.abs(map.getCenterElevation() - elevation) > 0.02) map.setCenterElevation(elevation);
  }
  useEffect(() => {
    setLocalFeature(props.featureId ?? null);
  }, [props.featureId, focusId]);
  useEffect(() => {
    setPlanViewport({ x: 0, y: 0, zoom: 1 });
  }, [plan?.id]);
  const selection = useRef({ chosen: "", view: "", plan: "" });
  useEffect(() => {
    const last = selection.current, now = { chosen: entry.id + "@" + focusId, view: [mode, siteRepresentation, props.restoreNonce].join(), plan: plan?.id ?? "" };
    selection.current = now;
    if (last.chosen === now.chosen && last.view === now.view && last.plan !== now.plan) return;
    const stepped = !!last.chosen && last.chosen !== now.chosen;
    setPanel((open) => mode !== "2d" && mode !== "3d" ? routePanel(mode, siteRepresentation, modelAvailable) : open === "layers" ? open : !stepped || open === "history" ? null : open === "plan" && !plan ? "overview" : open);
  }, [mode, siteRepresentation, props.restoreNonce, entry.id, focusId, plan, modelAvailable]);
  useEffect(() => {
    phaseCamera.current = null;
    setPoolPlanOpen(false);
    walker.current?.stop();
    walker.current = null;
    setWalking(false);
  }, [focusId, plan?.id]);
  useEffect(() => () => {
    walker.current?.stop();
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
        const [lib, { style, fallback }] = await openAtlasMap(abort.signal);
        if (gone || !container.current) return;
        configureAtlasMapWorkers(lib);
        registerImagery(lib);
        setBackgroundUnavailable(fallback);
        const map = new lib.Map({ container: container.current, style, ...INITIAL, transformRequest: imageryRequest, canvasContextAttributes: { antialias: true }, maxZoom: 22, minZoom: 6, maxPitch: 85, attributionControl: false, renderWorldCopies: false });
        mapRef.current = map;
        map.addControl(new lib.AttributionControl({ compact: true, customAttribution: "Modern relief · Mapterhorn" }), "bottom-right");
        map.addControl(new lib.ScaleControl({ maxWidth: 100, unit: "metric" }), "bottom-right");
        map.on("rotate", () => surface.current?.style.setProperty("--bearing", String(map.getBearing())));
        map.on("moveend", (event) => {
          syncTerrainCamera(map);
          const p = map.getCenter();
          setMapZoom(map.getZoom());
          if (!map.getCanvas().dataset.walkPosition && !inAir.current && !insetting.current) latest.current.onCamera?.({ center: [p.lng, p.lat], zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() });
          if (event.originalEvent && map.getZoom() >= 16 && !walker.current && !map.getCanvas().dataset.archiveOverlay) {
            const distance = (place) => place.lat == null || place.lon == null ? Infinity : Math.hypot((place.lon - p.lng) * Math.cos(p.lat * Math.PI / 180), place.lat - p.lat) * 111320;
            const focused = places.find((place) => place.id === latest.current.focusId);
            if (!focused || distance(focused) > 250) {
              const nearby = places.filter((place) => plansForPlace(place.id).some((plan2) => plan2.kind !== "survey-map")).sort((a, b) => distance(a) - distance(b))[0];
              if (nearby && distance(nearby) < 150 && nearby.id !== latest.current.focusId) latest.current.onPlace(nearby.id);
            }
          }
        });
        const arriving = /* @__PURE__ */ new Map();
        const report = (source, failed) => {
          if (source === "terrain" || source === "hillshade") {
            if (failed) setTerrainState("unavailable");
          } else if (source === "atlas-drawing") setDrawingFailed(failed);
          else if (source === "satellite") setImageryState(failed ? "unavailable" : "ready");
          else if (source in style.sources) setBackgroundUnavailable(failed || fallback);
        };
        map.on("error", (e) => {
          const { sourceId: source, tile } = e;
          if (gone || !source) return;
          const lost = (arriving.get(source) ?? 3) + 1;
          arriving.set(source, lost);
          if (!tile || lost > 3) report(source, true);
        });
        map.on("sourcedata", (e) => {
          if (gone || !e.tile) return;
          if (arriving.get(e.sourceId) !== 0) {
            arriving.set(e.sourceId, 0);
            report(e.sourceId, false);
          }
        });
        timeout = setTimeout(() => {
          if (!gone) {
            setMapFrame("unavailable");
            setError("Map tiles are taking longer than expected. Search is still available.");
          }
        }, 2e4);
        map.on("style.load", () => {
          if (gone) return;
          setError("");
          const firstLayer = map.getStyle().layers.find((l) => l.type !== "background")?.id;
          map.addSource("satellite", imagerySource);
          map.addLayer({ id: "satellite-imagery", type: "raster", source: "satellite", layout: { visibility: basemapRef.current === "satellite" ? "visible" : "none" }, paint: { "raster-fade-duration": 200 } }, firstLayer);
          map.addSource("hillshade", elevationSource);
          const firstSymbol = map.getStyle().layers.find((l) => l.type === "symbol")?.id;
          for (const layer of landLayers("hillshade")) map.addLayer(layer, firstSymbol);
          map.addLayer({ ...groundDetail, layout: { visibility: basemapRef.current === "map" && aerial ? "visible" : "none" } }, firstSymbol);
          addDrawing(lib, map, basemapRef.current === "map" && !aerial, firstSymbol);
          for (const layer of style.layers) {
            if ((layer.type === "fill" || layer.type === "line") && /^water(way)?$/.test(layer["source-layer"] ?? "")) map.moveLayer(layer.id, firstSymbol);
          }
          map.addSource("precision", { type: "geojson", data: emptyCollection });
          map.addLayer({ id: "precision-fill", type: "fill", source: "precision", paint: { "fill-color": ["case", ["get", "selected"], "#dfa16f", "#1f4c41"], "fill-opacity": ["interpolate", ["linear"], ["zoom"], 10, 0.05, 15, 0.03, 18, 0.015] } }, firstSymbol);
          map.addLayer({ id: "precision-halo", type: "line", source: "precision", paint: { "line-color": "#fffaf0", "line-width": ["case", ["get", "selected"], 6, 4.5], "line-opacity": ["case", ["get", "selected"], 0.7, 0.45] } }, firstSymbol);
          map.addLayer({ id: "precision-line", type: "line", source: "precision", paint: { "line-color": ["case", ["get", "selected"], "#8a4018", "#1f4c41"], "line-opacity": 0.95, "line-width": ["case", ["get", "selected"], 2.4, 1.8], "line-dasharray": [3, 2] } }, firstSymbol);
          map.addSource("image-sites", { type: "geojson", data: imageSites });
          const imageSitesVisibility = imageSitesRef.current ? "visible" : "none";
          map.addLayer({ id: "image-sites-halo", type: "circle", source: "image-sites", layout: { visibility: imageSitesVisibility }, paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 5, 14, 9], "circle-color": "#ffffff", "circle-opacity": 0.9 } });
          map.addLayer({ id: "image-sites-points", type: "circle", source: "image-sites", layout: { visibility: imageSitesVisibility }, paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 3, 14, 6], "circle-color": ["match", ["get", "group"], "checked", "#1f6f54", "#fafaf6"], "circle-stroke-color": ["match", ["get", "group"], "checked", "#1f6f54", "probable", "#b7791f", "seen", "#5b6f8c", "#8a8f98"], "circle-stroke-width": ["match", ["get", "group"], "probable", 3, 1.5] } });
          if (map.getStyle().glyphs) map.addLayer({ id: "image-sites-labels", type: "symbol", source: "image-sites", minzoom: 11.5, layout: { visibility: imageSitesVisibility, "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": 11, "text-anchor": "top", "text-offset": [0, 0.8], "text-max-width": 9, "text-optional": true }, paint: { "text-color": "#1d2b24", "text-halo-color": "#fffcf5", "text-halo-width": 1.5 } });
          map.on("click", "image-sites-points", (event) => {
            const p = event.features?.[0]?.properties;
            if (p) setImageSite({ name: String(p.name), status: String(p.status), group: String(p.group), kind: String(p.kind), errorM: typeof p.errorM === "number" ? p.errorM : null, source: String(p.source ?? ""), image: String(p.image ?? ""), note: String(p.note ?? ""), altNames: String(p.altNames ?? "") });
          });
          map.on("mouseenter", "image-sites-points", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "image-sites-points", () => {
            map.getCanvas().style.cursor = "";
          });
          map.on("click", "precision-fill", (event) => {
            if (onObservation(map, event.point.x, event.point.y)) return;
            const id = event.features?.[0]?.properties?.placeId;
            if (typeof id === "string") press.current(id);
          });
          map.on("mouseenter", "precision-fill", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "precision-fill", () => {
            map.getCanvas().style.cursor = "";
          });
          for (const place of places) {
            if (place.lat === null || place.lon === null) continue;
            const anchor = document.createElement("div");
            anchor.className = "site-marker";
            const button = document.createElement("button");
            button.type = "button";
            button.className = "site-pin";
            button.setAttribute("aria-label", `Explore ${place.shortName}`);
            button.dataset.placeId = place.id;
            button.title = locationOf(place);
            if (place.locationStatus) button.dataset.location = place.locationStatus;
            const head = document.createElement("span");
            head.className = "pin-head";
            const label = document.createElement("span");
            label.className = "pin-label";
            label.textContent = place.shortName;
            button.appendChild(head);
            button.appendChild(label);
            button.addEventListener("click", (event) => {
              event.stopPropagation();
              press.current(place.id);
            });
            anchor.appendChild(button);
            const marker = new lib.Marker({ element: anchor, anchor: "center" }).setLngLat([place.lon, place.lat]).addTo(map);
            markers.current.push({ marker, button, place });
          }
          map.on("sourcedata", (e) => {
            if (e.sourceId === "terrain" && e.isSourceLoaded) {
              setTerrainState("ready");
              requestAnimationFrame(() => {
                if (mapRef.current === map) syncTerrainCamera(map);
              });
            }
          });
          inset(map);
          if (air) lookFromAir(map, mapPadding(map), 0);
          else if (latest.current.restoreCamera) map.jumpTo(latest.current.restoreCamera);
          else if (modelAvailable && selectedPlace?.lat != null && selectedPlace.lon != null && mode === "3d") {
            const { clientWidth, clientHeight } = map.getContainer();
            const fit = Math.log2(Math.max(clientWidth, clientHeight) * 1.04 * 3408e4 / (512 * 2400));
            map.jumpTo({ center: [selectedPlace.lon, selectedPlace.lat], zoom: Math.min(15.45, Math.max(14.65, fit)) });
          } else frameEntry(map, 0);
          setModernLayerCount(map.getStyle().layers.filter((layer) => layer.type === "fill-extrusion" || /building|transportation|landuse|poi/i.test(("source-layer" in layer ? layer["source-layer"] ?? "" : "") + " " + layer.id)).length);
          groupSites(map, markers.current, lib);
          let shadingReady = false;
          void installSiteRelief(map, places, lib.MercatorCoordinate).then(() => {
            if (!gone) {
              shadingReady = true;
              map.triggerRepaint();
            }
          });
          const sources = Object.keys(style.sources).filter((id) => style.layers.some((l) => "source" in l && l.source === id));
          const rendered = () => {
            if (gone || !shadingReady) return;
            const ids = basemapRef.current === "satellite" ? ["satellite"] : sources;
            if (ids.some((id) => map.getSource(id) && !map.isSourceLoaded(id))) return;
            map.off("render", rendered);
            clearTimeout(timeout);
            setError("");
            setMapFrame("ready");
          };
          map.on("render", rendered);
          setReady(true);
        });
        const viewport = container.current;
        observer = new ResizeObserver(() => map.resize());
        observer.observe(viewport);
      } catch {
        if (!gone) {
          setMapFrame("unavailable");
          setError("This browser could not open the interactive map. Use Search to find entries and places.");
        }
      }
    }
    void start();
    return () => {
      gone = true;
      walker.current?.stop();
      walker.current = null;
      abort.abort();
      clearTimeout(timeout);
      clearTimeout(credits.current.timer);
      observer?.disconnect();
      markers.current.forEach((m) => m.marker.remove());
      markers.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [retry, places, started]);
  useEffect(() => {
    if (!ready) return;
    for (const m of markers.current) {
      const candidate2 = entry.candidates.find((c) => c.placeId === m.place.id);
      const pinStatus = candidate2?.status === "weak" ? "weak" : "possible";
      m.button.dataset.mine = String(!!candidate2 && candidate2.status !== "eliminated");
      m.button.className = `site-pin ${pinStatus} ${focusId === m.place.id ? "selected" : ""}`;
      m.button.style.display = "flex";
      m.button.tabIndex = focusId === m.place.id ? 0 : -1;
      m.button.setAttribute("aria-pressed", String(focusId === m.place.id));
      m.marker.getElement().hidden = walking || siteState === "ready" && mapZoom >= 15.5 && focusId === m.place.id;
    }
    mapRef.current?.getSource("precision")?.setData(candidateAreas(entry, places, focusId));
  }, [ready, entry, focusId, visibleIds, places, entries, walking, siteState, mapZoom]);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    map.setLayoutProperty("satellite-imagery", "visibility", basemap === "satellite" ? "visible" : "none");
    for (const layer of map.getStyle().layers) {
      if (layer.id.startsWith("atlas-research-") || ["satellite-imagery", "precision-fill", "precision-halo", "precision-line", "source-site-detail", ...imageSiteLayers].includes(layer.id) || layer.type === "background") continue;
      const show = basemap === "map" && !(air && layer.type === "symbol") && (layer.id !== "map-ground-detail" || aerial) && (layer.id !== "drawn-ground" || !aerial);
      map.setLayoutProperty(layer.id, "visibility", show ? "visible" : "none");
    }
    if (basemap === "satellite") setImageryState((value) => value === "idle" ? "loading" : value);
  }, [basemap, ready, aerial, air]);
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
      if (map.isMoving()) framed.current = { ...framed.current, entry: "" };
      map.stop();
      return;
    }
    if (restoring.current) {
      restoring.current = false;
      return;
    }
    requestAnimationFrame(() => map.resize());
    if (mode === "3d") {
      map.stop();
      if (!map.getSource("terrain")) map.addSource("terrain", elevationSource);
      map.setTerrain({ source: "terrain", exaggeration });
      map.setCenterClampedToGround(false);
      map.setSky(SKY);
      if (air) return;
      map.jumpTo({ pitch: 60, bearing: map.getBearing() || -18, elevation: map.queryTerrainElevation(map.getCenter()) ?? 0 });
      syncTerrainCamera(map);
    } else {
      map.setCenterClampedToGround(true);
      map.setSky(void 0);
      map.setTerrain(null);
      map.easeTo({ pitch: 0, bearing: 0, duration: reduced.current ? 0 : 700 });
    }
  }, [mode, ready, offMap]);
  useEffect(() => {
    const map = mapRef.current;
    if (ready && mode === "3d" && map?.getSource("terrain")) {
      map.setTerrain({ source: "terrain", exaggeration });
      syncTerrainCamera(map);
    }
  }, [exaggeration, ready, mode]);
  const framed = useRef({ entry: entry.id, place: focusId, nonce: focusNonce, restored: props.restoreNonce, air });
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const last = framed.current, restored = last.restored !== props.restoreNonce && !!props.restoreCamera;
    if (offMap && !restored) return;
    framed.current = { entry: entry.id, place: focusId, nonce: focusNonce, restored: props.restoreNonce, air };
    if (offMap || restored || viewingSiloamSource || mode === "site") return;
    if (air) {
      lookFromAir(map, mapPadding(map), last.air || reduced.current ? 0 : 1800);
      return;
    }
    const spot2 = landing.current;
    landing.current = null;
    if (spot2) {
      inset(map);
      map.fitBounds(openTo(candidateBounds(spot2), landAround(spot2, places)), { ...tilted(), maxZoom: PAINTED, duration: reduced.current ? 0 : 1800, essential: false });
      return;
    }
    const p = places.find((p2) => p2.id === focusId), bounds = p ? candidateBounds(p) : null;
    if (last.entry !== entry.id || last.air && last.place === focusId) {
      frameEntry(map, last.air ? 1800 : 1100);
      return;
    }
    if (last.place === focusId && last.nonce === focusNonce) return;
    inset(map);
    if (bounds) map.fitBounds(bounds, { maxZoom: 16.7, ...tilted(), duration: reduced.current ? 0 : 1100, essential: false });
    else frameEntry(map, 900);
  }, [focusNonce, ready, entry.id, focusId, places, offMap, mode, props.restoreNonce, air]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !air || offMap) return;
    const fit = () => {
      if (!map.isMoving() && map.getZoom() < AIR_ZOOM) lookFromAir(map, mapPadding(map), 0);
    };
    map.on("resize", fit);
    return () => {
      map.off("resize", fit);
    };
  }, [ready, air, offMap]);
  const aloft = air && !offMap && mapZoom < AIR_ZOOM, area = areaOf(selectedPlace);
  const lit = ready && wide && basemap === "map" && !aerial && mapZoom < 13;
  const press = useRef((_id) => {
  });
  press.current = (id) => {
    const map = mapRef.current, chosen = id === focusId && places.find((p) => p.id === id);
    if (!map || !chosen) return onPlace(id);
    const bounds = candidateBounds(chosen);
    inset(map);
    if (bounds && map.getZoom() < (map.cameraForBounds(bounds, { maxZoom: 16.7 })?.zoom ?? 0) - 0.1) map.fitBounds(bounds, { ...tilted(), maxZoom: 16.7, duration: reduced.current ? 0 : 900, essential: false });
  };
  const landing = useRef(null);
  function goDown(to) {
    const there = (e) => mappedPlaces(e, places).filter((p) => areaOf(p) === to), own = there(entry);
    const next = own.length ? entry : entries.find((e) => there(e).length > 0 && there(e).length === mappedPlaces(e, places).length);
    const place = next && (own.find((p) => p.id === focusId) ?? there(next)[0]);
    if (document.activeElement?.matches(".air-name :focus-visible,.air-name:focus-visible")) surface.current?.querySelector(".flow-title h2")?.focus({ preventScroll: true });
    landing.current = place ?? null;
    if (!next || !place || next.id === entry.id && place.id === focusId) onMode("3d");
    else props.onChoose(next.id, place.id === defaultCandidate(next.candidates)?.placeId ? void 0 : place.id);
  }
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !aloft || terrainState !== "ready") return;
    const show = (visible) => {
      for (const id of ["precision-fill", "precision-halo", "precision-line"]) map.setLayoutProperty(id, "visibility", visible ? "visible" : "none");
    };
    show(false);
    const clear = drawAreas(map, area, entry.id, (to) => descend.current(to));
    return () => {
      if (mapRef.current !== map) return;
      clear();
      show(true);
    };
  }, [ready, aloft, area, entry.id, terrainState]);
  const descend = useRef(goDown);
  descend.current = goDown;
  const [everySite, setEverySite] = useState(false);
  useEffect(() => setEverySite(false), [entry.id, focusId, focusNonce]);
  useEffect(() => {
    if (walker.current) stopWalk();
    const map = mapRef.current;
    if (!ready || !map || !props.restoreCamera) return;
    restoring.current = true;
    map.stop();
    map.jumpTo(props.restoreCamera);
    requestAnimationFrame(() => {
      restoring.current = false;
    });
  }, [ready, props.restoreNonce]);
  useEffect(() => {
    if (mobileView === "map") requestAnimationFrame(() => mapRef.current?.resize());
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
    const blocks = modelStyle === "minecraft" ? import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-minecraft.ts.js").then((m) => m.loadMinecraftBuild(plan.id, selectedPlace.id, planLayer, ancient)).catch(() => null) : Promise.resolve(null);
    const terrain = plan.terrain === "wide" ? loadTerrainPatch(selectedPlace.id) : Promise.resolve(null);
    const setting = viewOptions.modernContext && plan.terrain === "wide" && !ancient ? import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-minecraft.ts.js").then((m) => m.loadSiteContext(plan.id)).catch(() => null) : Promise.resolve(null);
    const surface2 = modelStyle === "smooth" ? surfacePatch(selectedPlace) : Promise.resolve(null);
    const drawing = modelStyle === "drawn" ? import("/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-ink.ts.js").then((m) => m.createInk) : Promise.resolve(null);
    const failed = (message) => {
      if (modelStyle !== "drawn") return modelFailed(message);
      console.warn(`The drawn style cannot be shown, so the model is smooth. ${message}`);
      setDrawingRefused(true);
    };
    void Promise.all([import("/CopperScroll/atlas-site/assets/ui-f1ee3766247c/app/atlas-map-site-layer.ts.js"), blocks, terrain, setting, surface2, drawing]).then(([{ createMapSiteLayer }, loaded, patch, context, relief, ink]) => {
      if (cancelled || mapRef.current !== map) return;
      const ground = ancient ? ancientGround(plan.id) : null, pads = ground ? ancientGroundPads(ground, patch?.centreElevation) : null;
      const build = ancient && loaded && JSON.stringify(loaded.pads ?? null) !== JSON.stringify(pads) ? null : loaded;
      map.addLayer(createMapSiteLayer(map, plan, selectedPlace, (runtime) => {
        if (ground) {
          runtime.model.assumptions.unshift(ancientGroundAssumption(ground, !!pads));
          setAncientApplied(!!pads);
        }
        siteRuntime.current = runtime;
        setSiteState("ready");
        setSiteStyle(runtime.style);
        setSiteUnits(runtime.model.units);
        setSiteRegistered(runtime.model.landscape.registered ? runtime.model.landscape.registeredBy ?? "outlines" : false);
        const request = pendingSite.current;
        pendingSite.current = null;
        if (request?.key === siteKey) {
          if (request.action === "walk") void enterWalk(request.at);
          else runtime.focus(request.feature);
        } else if (latest.current.mode === "site" && latest.current.representation === "walk" || rejoinWalk.current) {
          rejoinWalk.current = false;
          void enterWalk();
        } else if (!viewingSiloamSource && !map.getCanvas().dataset.archiveOverlay && latest.current.mode === "site") {
          runtime.focus();
        }
      }, failed, build, {
        layer: planLayer,
        relief,
        terrain: patch ?? void 0,
        context: context ?? void 0,
        pads: pads ?? void 0,
        ink
      }));
    }).catch(() => {
      if (!cancelled) failed("Source model could not load.");
    });
    return () => {
      cancelled = true;
      if (walker.current) stopWalk();
      siteRuntime.current = null;
      if (mapRef.current === map && map.getLayer("source-site-detail")) map.removeLayer("source-site-detail");
    };
  }, [ready, plan?.id, focusId, modelAvailable, offMap, modelStyle, planLayer, ancient, siteRepresentation, needsSite]);
  function modelFailed(message) {
    if (pendingSite.current || latest.current.mode === "site") setDropMessage("The site model is unavailable.");
    pendingSite.current = null;
    setSiteState(message);
  }
  function chooseLayer(id) {
    if (!plan || id === planLayer) return;
    phaseCamera.current = plan.id === "jericho-late" && walker.current ? { plan: plan.id, camera: walker.current.camera() } : null;
    rejoinWalk.current = !!walker.current;
    setWalking(false);
    setLayerChoice((choice) => ({ ...choice, [plan.id]: id }));
  }
  function chooseStyle(style) {
    if (style === modelStyle) return;
    rejoinWalk.current = !!walker.current;
    setWalking(false);
    setDrawingRefused(false);
    setStyleChoice(style);
    saveStyle(style);
  }
  function chooseGround(view) {
    if (view === groundView) return;
    rejoinWalk.current = !!walker.current;
    setWalking(false);
    setGroundView(view);
  }
  useEffect(() => {
    siteRuntime.current?.setFeature(localFeature);
  }, [localFeature, siteState]);
  useEffect(() => {
    siteRuntime.current?.setSigns(signsOn);
  }, [signsOn, siteState]);
  const measurePoints = useMemo(() => measurement.plan !== null && measurement.plan === (plan?.id ?? null) ? measurement.points : [], [measurement, plan?.id]);
  useEffect(() => {
    measureState.current = { on: measureOn, plan: plan?.id ?? null, points: measurePoints };
    siteRuntime.current?.setMeasure(walking && measureOn ? measurePoints : []);
  }, [measureOn, measurePoints, walking, siteState, plan?.id]);
  useEffect(() => {
    const escape = (e) => {
      const s = measureState.current;
      if (e.key !== "Escape" || document.pointerLockElement || !s.on || !s.points.length) return;
      e.stopPropagation();
      e.preventDefault();
      measureState.current = { ...s, points: [] };
      setMeasurement({ plan: s.plan, points: [] });
    };
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, []);
  function pickPoint(x, y) {
    const s = measureState.current;
    if (!s.on) return false;
    const p = siteRuntime.current?.pick(x, y);
    if (!p) return true;
    const points = s.points.length >= 2 ? [p] : [...s.points, p];
    measureState.current = { ...s, points };
    setMeasurement({ plan: s.plan, points });
    return true;
  }
  const credits = useRef({ until: 0 });
  function foldCredits() {
    clearTimeout(credits.current.timer);
    const wait = credits.current.until - performance.now();
    if (wait > 0) {
      credits.current.timer = setTimeout(foldCredits, wait);
      return;
    }
    const map = container.current, { left, right } = covered();
    if (map && (map.clientWidth - left - right < 640 || map.clientHeight <= 420)) map.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
  }
  useEffect(() => {
    if (!ready) return;
    container.current?.querySelector(".maplibregl-ctrl-attrib.maplibregl-compact")?.classList.add("maplibregl-compact-show");
    credits.current.until = performance.now() + 7e3;
    foldCredits();
  }, [ready, basemap, aerial]);
  function length(name) {
    return surface.current ? parseFloat(getComputedStyle(surface.current).getPropertyValue(name)) || 0 : 0;
  }
  function sheets() {
    return [...surface.current?.parentElement?.querySelectorAll(".flow-dock,.research-layer-panel,.atlas-context-sheet") ?? []];
  }
  function underHeader(map) {
    return Math.max(0, map.getContainer().clientHeight - (surface.current?.clientHeight ?? 0));
  }
  function covered() {
    const width = surface.current?.clientWidth ?? 0, height = surface.current?.clientHeight ?? 0, strip2 = length("--strip"), edges = { left: strip2, right: 0, bottom: 0 };
    for (const sheet of sheets()) {
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = sheet;
      if (!h || getComputedStyle(sheet).visibility === "hidden") continue;
      if (w >= width - 1) edges.bottom = Math.max(edges.bottom, height - y);
      else if (x + w >= width - 1) edges.right = Math.max(edges.right, width - x);
      else edges.left = Math.max(edges.left, strip2 + w);
    }
    return edges;
  }
  const nextMove = useRef(null);
  const sheetHeight = useRef(0);
  const [buried, setBuried] = useState(false);
  function makeRoom() {
    const map = mapRef.current;
    if (!map || !ready || walking || offMap || map.getCanvas().dataset.walkPosition) return;
    if (!map.getContainer().clientWidth) return;
    const next = mapPadding(map), now = map.getPadding(), action = nextMove.current;
    const same = ["top", "right", "bottom", "left"].every((side) => Math.abs(next[side] - (now[side] ?? 0)) < 2);
    if (!same && !action && map.isMoving()) {
      afterMove(map, makeRoom);
      return;
    }
    nextMove.current = null;
    if (!same) map.easeTo({ padding: next, duration: reduced.current ? 0 : 220 });
    if (action) {
      if (!same && map.isMoving()) afterMove(map, () => {
        if (!map.isMoving()) action();
      });
      else action();
    }
  }
  function afterMove(map, then) {
    map.once("moveend", () => queueMicrotask(then));
  }
  useLayoutEffect(() => {
    const root = surface.current;
    if (!root) return;
    const dock = root.querySelector(".flow-dock");
    function publish() {
      const edges = covered();
      sheetHeight.current = dock?.offsetHeight ?? 0;
      setBuried(edges.bottom > 0 && edges.bottom >= root.clientHeight - 1);
      for (const [edge, size] of Object.entries(edges)) root.style.setProperty("--covered-" + edge, size + "px");
      makeRoom();
    }
    if (panel || props.inspection || walking) foldCredits();
    const grown = (dock?.offsetHeight ?? 0) - sheetHeight.current;
    if (dock && sheetHeight.current && grown > 40 && !matchMedia("(prefers-reduced-motion: reduce)").matches) dock.animate(
      covered().bottom ? { transform: [`translateY(${grown}px)`, "none"] } : { clipPath: [`inset(0 -60px ${grown}px 0)`, "inset(0 -60px -60px 0)"] },
      { duration: 240, easing: "cubic-bezier(.2,.7,.2,1)" }
    );
    publish();
    const observer = new ResizeObserver(publish);
    for (const element of [root, ...sheets()]) observer.observe(element);
    return () => observer.disconnect();
  }, [panel, props.inspection, ready, walking, offMap]);
  useEffect(() => {
    const close = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("dialog[open]")) return;
      const list = walker.current && document.querySelector(".walk-head details[open],.flow-walk-help[open]");
      if (list) {
        list.open = false;
        return;
      }
      pendingSite.current = null;
      if (walker.current) stopWalk();
      else leavePanel();
    };
    const reset = () => {
      if (shown.current) {
        nextMove.current = overview;
        setPanel(null);
      } else overview();
    };
    window.addEventListener("keydown", close);
    window.addEventListener("atlas:overview", reset);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("atlas:overview", reset);
    };
  }, [ready]);
  function selectFeature(id) {
    setLocalFeature(id);
    props.onFeature?.(id);
    if (!walking && modelAvailable) focusSite(id ?? void 0);
  }
  function stopWalk() {
    walker.current?.stop();
    walker.current = null;
    setWalking(false);
    setPoolPlanOpen(false);
  }
  function inspectEvidence(view) {
    stopWalk();
    setPanel(null);
    props.onInspect?.(view);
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
    pendingSite.current = { key: siteKey, action: "focus", feature };
    setRequested(siteKey);
  }
  async function enterWalk(at) {
    if (modelAvailable && !siteRuntime.current && ["idle", "loading", "ready"].includes(siteState)) {
      pendingSite.current = { key: siteKey, action: "walk", at };
      setRequested(siteKey);
      return;
    }
    const map = mapRef.current, site = siteRuntime.current;
    if (!map || !site) {
      setDropMessage(selectedPlace?.lat == null ? "This site has no established map location. Explore its source plan here, or select a mapped site such as Qumran to walk around." : "This site has no source-based 3D coverage yet. Explore its photos and references here.");
      return;
    }
    if (walker.current) stopWalk();
    const { startMapWalk } = await import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-map-walk.ts.js");
    if (mapRef.current !== map || siteRuntime.current !== site || walker.current) return;
    const saved = phaseCamera.current;
    phaseCamera.current = null;
    setPanel(null);
    setDropMessage("");
    setWalking(true);
    try {
      walker.current = startMapWalk(map, site, setWalkPosition, at, { onPick: pickPoint, resume: saved?.plan === plan?.id ? saved?.camera : void 0 });
    } catch (error2) {
      setWalking(false);
      setDropMessage(error2 instanceof Error ? error2.message : "This spot has no clear standing space.");
    }
  }
  function mapPadding(map) {
    const { clientWidth: width, clientHeight: height } = map.getContainer(), { left, right, bottom } = covered(), behind = underHeader(map);
    if (inAir.current) return { top: 0, right: 0, bottom: 0, left: Math.max(length("--strip"), 2 * (left + 135) - width) };
    const padding = bottom ? { top: (bottom > height / 2 ? 20 : 64) + length("--strip-top"), right: 60, bottom: bottom + 48, left: 36 } : { top: 44, right: right + 72, bottom: 52, left: left + 44 };
    padding.top += behind;
    padding.top = Math.min(padding.top, behind + height * 0.2);
    padding.bottom = Math.min(padding.bottom, Math.max(0, height - padding.top - 150));
    const over = padding.left + padding.right + 150 - width, side = right > left ? "right" : "left";
    if (over > 0) padding[side] = Math.max(0, padding[side] - over);
    return padding;
  }
  function inset(map) {
    insetting.current = true;
    if (map.getCanvas().clientWidth !== map.getContainer().clientWidth) map.resize();
    map.setPadding(mapPadding(map));
    insetting.current = false;
  }
  function showOnMap(action) {
    if (!shown.current || !covered().bottom) {
      action();
      return;
    }
    nextMove.current = action;
    closePanel();
  }
  function overlayPlan() {
    const registered = registeredPlansAt(focusId), sheet = registered.find((item) => item.id === plan?.id) ?? registered[0];
    setActiveSheet(sheet.id);
    nextMove.current = () => fitResearchBounds(mapRef.current, researchExtent(sheet.corners));
    openResearchLayers();
  }
  function resetNorth() {
    mapRef.current?.easeTo({ bearing: 0, pitch: 0, duration: reduced.current ? 0 : 500 });
  }
  function inspectSite() {
    const place = places.find((p) => p.id === focusId);
    if (place?.lat == null || place.lon == null) return;
    stopWalk();
    if (modelAvailable) {
      uncover();
      focusSite();
      return;
    }
    const map = mapRef.current, area2 = place.locationStatus === "regional" && candidateBounds(place);
    if (map && area2) {
      inset(map);
      map.fitBounds(area2, { ...tilted(), duration: reduced.current ? 0 : 1e3 });
      return;
    }
    map?.flyTo({ center: [place.lon, place.lat], zoom: 17.25, pitch: mode === "3d" ? 65 : 0, duration: reduced.current ? 0 : 1e3 });
  }
  function overview() {
    pendingSite.current = null;
    stopWalk();
    if (mode === "3d" && wide) {
      if (air && mapRef.current) lookFromAir(mapRef.current, mapPadding(mapRef.current), reduced.current ? 0 : 900);
      else onMode("3d", true);
      return;
    }
    setEverySite(true);
    const map = mapRef.current, bounds = allSiteBounds(places);
    if (!map || !bounds) return;
    inset(map);
    map.fitBounds(bounds, { pitch: 0, bearing: 0, maxZoom: 12, duration: reduced.current ? 0 : 900 });
  }
  const fromAfar = wide && mapZoom < 13;
  function toggleTerrain() {
    stopWalk();
    const up = mode !== "3d" && fromAfar;
    if (up) closePanel();
    onMode(mode === "3d" ? "2d" : "3d", up);
  }
  function tilted() {
    return mode === "3d" ? { pitch: 60, bearing: -18 } : { pitch: 0, bearing: 0 };
  }
  function frameEntry(map, duration) {
    const own = allSiteBounds(mapped), all = allSiteBounds(places);
    if (!own && !all) return;
    inset(map);
    map.fitBounds(own ? openTo(own, mapped.length > 1 ? 5 : landAround(mapped[0], places)) : all, { ...tilted(), maxZoom: PAINTED, duration: reduced.current ? 0 : duration, essential: false });
  }
  function fitEntry() {
    setEverySite(false);
    if (air) {
      onMode("3d");
      return;
    }
    if (mapRef.current) frameEntry(mapRef.current, 800);
  }
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    function layout() {
      const { clientWidth: width, clientHeight: height } = map.getContainer(), { left, right, bottom } = covered(), behind = underHeader(map);
      for (const { button, place, marker } of markers.current) {
        if (button.hasAttribute("data-rim")) {
          button.removeAttribute("data-rim");
          marker.setLngLat([place.lon, place.lat]);
        }
        const x = map.project([place.lon, place.lat]).x, name = place.shortName.length * 8.6 + 16;
        const after = width - right - 62 - (x + 17), before = x - 17 - left - 6;
        const above = width <= 365 || name > after && name > before && Math.min(x - left, width - right - x) > name / 2;
        button.toggleAttribute("data-label-above", above);
        button.toggleAttribute("data-label-left", !above && name > after && before > after);
        button.toggleAttribute("data-covered", x < left || x > width - right);
        const reference = ["beth_shean", "gerizim", "jer_bethesda", "tell_es_sultan"].includes(place.id);
        button.toggleAttribute("data-reference", reference && map.getZoom() < 10 && backgroundUnavailable);
      }
      const chosen = (m) => m.button.classList.contains("selected"), area2 = (m) => m.place.locationStatus === "regional";
      const mine = (m) => m.button.dataset.mine === "true" || chosen(m), at = (m) => map.project([m.place.lon, m.place.lat]);
      const own = markers.current.filter(mine).sort((a, b) => +chosen(b) - +chosen(a) || +area2(a) - +area2(b));
      const frame = map.getContainer().getBoundingClientRect();
      const keys = [...surface.current?.parentElement?.querySelectorAll(".flow-zoom,.flow-layers,.light-dial") ?? []].map((key) => key.getBoundingClientRect()).filter((box) => box.width).map((box) => [box.left - frame.left - 4, box.top - frame.top - 4, box.right - frame.left + 4, box.bottom - frame.top + 4]);
      const names = [...keys];
      const pins = markers.current.filter((m) => mine(m) ? !area2(m) : everySite).map((m) => ({ m, ...at(m) }));
      const free = (m, a, b, w) => a > left + 4 && a + w < width - right - 4 && b > behind + 4 && b + 28 < height - bottom - 4 && names.every((n) => a + w < n[0] || a > n[2] || b + 28 < n[1] || b > n[3]) && pins.every((q) => q.m === m || q.x < a - 9 || q.x > a + w + 9 || q.y < b - 9 || q.y > b + 37);
      for (const m of own) {
        const w = m.place.shortName.length * 8.6 + 16;
        if (area2(m)) {
          const rim = [90, 270, 130, 50, 230, 310, 180, 0].map((angle) => rimOf(m.place, angle));
          const spot3 = rim.find((p) => {
            const { x: x3, y: y3 } = map.project(p);
            return free(m, x3 - w / 2, y3 - 14, w);
          }) ?? rim[0], { x: x2, y: y2 } = map.project(spot3);
          m.marker.setLngLat(spot3);
          m.button.setAttribute("data-rim", "");
          m.button.removeAttribute("data-covered");
          names.push([x2 - w / 2, y2 - 14, x2 + w / 2, y2 + 14]);
          continue;
        }
        const { x, y } = at(m), spots = [["right", x + 17, y - 14], ["left", x - 17 - w, y - 14], ["above", x - w / 2, y - 44], ["below", x - w / 2, y + 16]].slice(width <= 365 ? 2 : 0);
        const hidden = keys.some((k) => x > k[0] && x < k[2] && y > k[1] && y < k[3]), spot2 = hidden ? void 0 : spots.find(([, a, b]) => free(m, a, b, w));
        m.button.toggleAttribute("data-label-below", spot2?.[0] === "below");
        if (!spot2) {
          if (!chosen(m)) m.button.toggleAttribute("data-covered", true);
          continue;
        }
        m.button.toggleAttribute("data-label-left", spot2[0] === "left");
        m.button.toggleAttribute("data-label-above", spot2[0] === "above");
        names.push([spot2[1], spot2[2], spot2[1] + w, spot2[2] + 28]);
      }
      for (const m of markers.current) if (!mine(m)) m.button.removeAttribute("data-label-below");
    }
    layout();
    map.on("moveend", layout);
    map.on("resize", layout);
    return () => {
      map.off("moveend", layout);
      map.off("resize", layout);
    };
  }, [ready, backgroundUnavailable, entry.id, focusId, everySite]);
  const position = entries.indexOf(entry);
  const step = (by) => {
    const next = entries[position + by];
    if (next) props.onChoose(next.id);
  };
  const title = selectedPlace?.shortName ?? "Location unresolved";
  const candidate = entry.candidates.find((c) => c.placeId === focusId);
  const live = entry.candidates.filter((c) => c.status !== "eliminated"), unmapped = live.length - mappedPlaces(entry, places).length;
  const standing = { preferred: "preferred by the Atlas", weak: "weak match" }[candidate?.status ?? ""] ?? candidate?.status;
  const identification = !candidate ? "No candidate assigned" : candidate.status === "eliminated" ? "Excluded for this entry" : "Proposed place · " + standing;
  const locationLabel = locationOf(selectedPlace);
  const mapped = mappedPlaces(entry, places);
  const docked = !offMap && !walking && !props.inspection;
  const strip = !walking && !buried && (mode === "scroll" ? !props.scroll3d && !props.scrollPhoto : !offMap);
  const [columnRead, setColumnRead] = useState(), [again, setAgain] = useState(0);
  useEffect(() => {
    if (mode !== "scroll") setColumnRead(void 0);
  }, [mode]);
  function followStrip(id) {
    if (mode === "scroll") {
      setAgain((n) => n + 1);
      onEntry(id);
    } else if (id === entry.id) showOnMap(fitEntry);
    else props.onChoose(id);
  }
  const openPanel = docked ? panel : null, tab = openPanel === "layers" ? null : openPanel;
  const spread = openPanel === "history" || openPanel === "scholars";
  useLayoutEffect(() => {
    const body = surface.current?.querySelector(".map-inline-body"), dock = surface.current?.querySelector(".flow-dock"), head = surface.current?.querySelector(".flow-dock>.map-inline-panel");
    if (body) body.scrollTop = 0;
    if (dock && head) dock.scrollTop = Math.min(dock.scrollTop, head.offsetTop);
  }, [panel]);
  const opener = useRef(null), handBack = useRef(false), arrived = useRef(false);
  const viaSite = useRef(false), toSite = useRef(false);
  function openScholars(fromSite) {
    viaSite.current = fromSite;
    setPanel("scholars");
  }
  function leavePanel() {
    if (viaSite.current) {
      toSite.current = true;
      setPanel("overview");
    } else closePanel();
  }
  function closePanel() {
    handBack.current = true;
    setPanel(null);
  }
  function focusFirst(selectors) {
    for (const selector of selectors) {
      const control = surface.current?.querySelector(selector);
      if (control) {
        control.focus({ preventScroll: true });
        return;
      }
    }
  }
  useEffect(() => {
    const lost = arrived.current && (!document.activeElement || document.activeElement === document.body);
    const back = toSite.current;
    arrived.current = true;
    toSite.current = false;
    if (openPanel !== "scholars") viaSite.current = false;
    if (props.inspection || walking) {
      opener.current = walking ? [".flow-walk", ".flow-model", ".flow-explore"] : [".flow-explore"];
      handBack.current = true;
    } else if (openPanel) {
      opener.current = openPanel === "layers" || spread ? [".flow-layers"] : [`[data-tab=${openPanel}]`];
      handBack.current = false;
      if (back) {
        focusFirst([".to-scholars", ...opener.current]);
        document.activeElement?.scrollIntoView({ block: "nearest" });
      } else if (lost) focusFirst(openPanel === "layers" ? [".research-layer-panel>header button"] : spread ? [".flow-fold"] : opener.current);
    } else if (docked && opener.current) {
      if (handBack.current || lost) focusFirst(opener.current);
      opener.current = null;
      handBack.current = false;
    }
  }, [openPanel, docked, walking, props.inspection]);
  const near = mapZoom >= 15.5, towardModel = useRef(false);
  useEffect(() => {
    if (!near || !towardModel.current) return;
    towardModel.current = false;
    if (document.activeElement === document.body) focusFirst([".flow-walk"]);
  }, [near]);
  const pressed = useRef(null);
  function foldFromMap(event) {
    const from = pressed.current, map = mapRef.current;
    if (!openPanel || !map || !from || Math.hypot(event.clientX - from.x, event.clientY - from.y) > 5 || event.target.closest("button,a,summary")) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (!onObservation(map, event.clientX - box.left, event.clientY - box.top)) setPanel(null);
  }
  function revealPin(event) {
    const map = mapRef.current, pin = event.target;
    if (!map || !event.relatedTarget || !pin.matches(":is(.site-pin,.site-cluster):focus-visible")) return;
    const box = event.currentTarget.getBoundingClientRect(), at = pin.getBoundingClientRect(), { left, right, bottom } = covered();
    const x = at.x + at.width / 2 - box.x, y = at.y + at.height / 2 - box.y, edge = 28;
    const across = Math.min(0, x - left - edge) + Math.max(0, x - (box.width - right - edge)), down = Math.min(0, y - edge) + Math.max(0, y - (box.height - bottom - edge));
    if (across || down) map.panBy([across, down], { duration: reduced.current ? 0 : 300 });
  }
  useEffect(() => {
    const found = () => {
      setPanel(null);
      requestAnimationFrame(() => focusFirst([".flow-explore"]));
    };
    window.addEventListener("atlas:found", found);
    return () => window.removeEventListener("atlas:found", found);
  }, []);
  const layersOn = [basemap === "satellite" ? "Satellite" : aerial && "Aerial imagery at close zoom", mode === "3d" && "Terrain", ...overlays, imageSitesOn && "Image-checked places"].filter(Boolean);
  const mapNotice = basemap === "map" && backgroundUnavailable ? "Basemap unavailable" : basemap === "map" && !aerial && mapZoom >= 15.5 && drawingFailed ? "Detailed relief unavailable" : imageryState !== "unavailable" ? "" : basemap === "satellite" ? "Satellite unavailable" : aerial && mapZoom >= 15.5 ? "Ground imagery unavailable" : "";
  const selectedFeature = plan?.features.find((feature) => feature.id === localFeature);
  const modelSettings = modelAvailable && /* @__PURE__ */ jsxs("details", { className: "map-model-settings at-group", children: [
    /* @__PURE__ */ jsx("summary", { children: "3D display settings" }),
    /* @__PURE__ */ jsxs("p", { children: [
      plan?.label,
      " · ",
      siteState !== "ready" ? "Open the model to check alignment" : siteRegistered === "imagery" ? "registered to satellite imagery" : siteRegistered ? "registered to mapped outlines" : "approximate alignment",
      siteStyle === "minecraft" ? " · built in Minecraft" : ""
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "map-model-style", role: "group", "aria-label": "Model style", children: [
      /* @__PURE__ */ jsx("button", { "aria-pressed": modelStyle === "minecraft", onClick: () => chooseStyle("minecraft"), title: "The source model built block by block in a Minecraft server", children: "Blocks" }),
      /* @__PURE__ */ jsx("button", { "aria-pressed": modelStyle === "smooth", onClick: () => chooseStyle("smooth"), title: "The source model with smooth geometry", children: "Smooth" }),
      canBeDrawn(plan?.id) && /* @__PURE__ */ jsx("button", { "aria-pressed": modelStyle === "drawn", onClick: () => chooseStyle("drawn"), title: "The source plan as an ink drawing, its walls cut low", children: "Drawn" })
    ] }),
    plan?.layers && plan.layers.length > 1 && /* @__PURE__ */ jsx("div", { className: "map-model-style map-model-layer", role: "group", "aria-label": "Remains or reconstruction", children: plan.layers.map((l) => /* @__PURE__ */ jsx("button", { "aria-pressed": planLayer === l.id, onClick: () => chooseLayer(l.id), title: l.label, children: l.kind === "observed" ? "Remains" : l.label.replace(/\s*\(.*$/, "").replace(/,.*$/, "") }, l.id)) }),
    viewOptions.modernContext && groundChoice && /* @__PURE__ */ jsxs("div", { className: "map-model-style map-model-ground", role: "group", "aria-label": "Ground", children: [
      /* @__PURE__ */ jsx("button", { "aria-pressed": !ancient, onClick: () => chooseGround("today"), title: "Today's terrain with today's mapped features (OpenStreetMap)", children: "Today" }),
      /* @__PURE__ */ jsx("button", { "aria-pressed": ancient, onClick: () => chooseGround("ancient"), title: "Today's terrain without the modern mapped features", children: "Ancient ground" })
    ] }),
    ancient && plan && /* @__PURE__ */ jsxs("small", { className: "map-layer-note map-ground-note", children: [
      ancientGroundCaption(ancientGround(plan.id), ancientApplied),
      modelStyle === "minecraft" && siteStyle === "smooth" ? " Blocks include today’s features, so this view is drawn smooth." : ""
    ] }),
    layerInfo?.kind === "published-reconstruction" && /* @__PURE__ */ jsxs("small", { className: "map-layer-note", children: [
      layerInfo.label,
      ": a published reconstruction. Pale parts with a dashed grid are drawn only by it; heights that no source gives are illustrative."
    ] })
  ] });
  return /* @__PURE__ */ jsxs("section", { ref: surface, "data-strip": strip || void 0, "data-inspection": props.inspection ?? void 0, "data-walking": walking, "data-site-state": siteState, "data-site-plan": plan?.id ?? "", className: `map-surface ${offMap ? "ground-mode" : ""} ${mode === "scroll" ? "scroll-mode" : ""} ${mode === "scene" ? "scene-mode" : ""}`, onDragOver: (e) => e.preventDefault(), "aria-label": mode === "scroll" ? "The text of the scroll" : mode === "landscape" ? "Historical landscapes" : mode === "dossier" ? "Place dossier" : "Interactive candidate map", children: [
    strip && /* @__PURE__ */ jsx(ScrollStrip, { entries, places, current: entry.id, view: mode === "scroll" ? columnRead : void 0, onEntry: followStrip, onColumn: mode === "scroll" ? props.onScrollColumn : void 0 }),
    docked && /* @__PURE__ */ jsxs("aside", { className: "flow-dock", "aria-label": "Selected site", "data-place": focusId ?? "", "data-panel": tab ?? void 0, children: [
      /* @__PURE__ */ jsxs("div", { className: "flow-head", children: [
        /* @__PURE__ */ jsxs("div", { className: "flow-choice", children: [
          /* @__PURE__ */ jsxs("span", { className: "flow-entry", children: [
            "Entry ",
            entry.id
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "at-set", children: [
            /* @__PURE__ */ jsx("button", { "aria-label": "Previous entry", "aria-disabled": !position, onClick: () => step(-1), children: /* @__PURE__ */ jsx(ChevronLeft, { size: 20 }) }),
            /* @__PURE__ */ jsx("button", { "aria-label": "Next entry", "aria-disabled": position === entries.length - 1, onClick: () => step(1), children: /* @__PURE__ */ jsx(ChevronRight, { size: 20 }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flow-title", "aria-live": "polite", "aria-atomic": "true", children: [
          /* @__PURE__ */ jsx("h2", { tabIndex: -1, children: entry.title }),
          /* @__PURE__ */ jsxs("div", { className: "flow-place", "data-location": selectedPlace?.lat == null ? "unmapped" : selectedPlace.locationStatus, "data-status": candidate?.status, "data-choice": entry.candidates.length < 2 ? void 0 : candidate && live.length > 1 ? "short" : "long", children: [
            /* @__PURE__ */ jsx("span", { className: "pin-head", "aria-hidden": true }),
            /* @__PURE__ */ jsx("strong", { children: title }),
            /* @__PURE__ */ jsxs("p", { children: [
              selectedPlace && /* @__PURE__ */ jsx("small", { children: identification }),
              /* @__PURE__ */ jsx("small", { children: locationLabel })
            ] })
          ] }),
          live.length > 1 && unmapped > 0 && /* @__PURE__ */ jsx("p", { className: "flow-unmapped", children: unmapped === live.length ? live.length === 2 ? "Neither place is on the map." : `None of the ${live.length} places is on the map.` : `${unmapped === 1 ? "One" : unmapped} of the ${live.length === 2 ? "two" : live.length} places ${unmapped === 1 ? "is" : "are"} not on the map.` })
        ] }),
        entry.candidates.length > 1 && /* @__PURE__ */ jsxs("label", { className: "flow-candidate", children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: !candidate ? `${live.length} candidates` : candidate.status === "eliminated" ? "Excluded" : live.length > 1 ? `${live.indexOf(candidate) + 1} of ${live.length}` : "1 excluded" }),
          /* @__PURE__ */ jsx(ChevronDown, { size: 18 }),
          /* @__PURE__ */ jsxs("select", { "aria-label": "Selected candidate", value: candidate?.placeId ?? "", onChange: (e) => props.onChoose(entry.id, e.target.value), children: [
            !candidate && /* @__PURE__ */ jsx("option", { value: "", disabled: true, children: "Choose a candidate" }),
            entry.candidates.map((c) => /* @__PURE__ */ jsxs("option", { value: c.placeId, children: [
              places.find((p) => p.id === c.placeId)?.shortName,
              " · ",
              c.status
            ] }, c.placeId))
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("aside", { id: tab ? "map-site-inspector" : void 0, className: tab ? `map-inline-panel map-panel-${tab}` : void 0, "aria-label": tab ? "Site reference panel" : void 0, children: [
        /* @__PURE__ */ jsxs("header", { children: [
          spread ? /* @__PURE__ */ jsx("strong", { children: tab === "history" ? "Historical maps" : "Four scholars’ maps" }) : /* @__PURE__ */ jsx("nav", { className: "at-tabs", "aria-label": "Site reference views", children: tabs.map(([id, label]) => /* @__PURE__ */ jsx("button", { "data-tab": id, className: id === "overview" ? "flow-explore" : void 0, "aria-pressed": tab === id, hidden: id === "plan" && !plan, onClick: () => tab === id ? closePanel() : setPanel(id), children: label }, id)) }),
          tab && /* @__PURE__ */ jsx("button", { className: "flow-fold", "aria-label": "Close site reference panel", onClick: leavePanel, children: /* @__PURE__ */ jsx(X, { size: 20 }) })
        ] }),
        tab && /* @__PURE__ */ jsxs("div", { className: "map-inline-body", "data-spot": spot || void 0, children: [
          tab !== "overview" && !spread && selectedFeature && /* @__PURE__ */ jsxs("output", { className: "flow-feature", "aria-label": "Selected site feature", children: [
            "Selected · ",
            selectedFeature.label
          ] }),
          tab === "overview" && /* @__PURE__ */ jsxs("section", { className: "flow-details", children: [
            !selectedPlace && /* @__PURE__ */ jsxs("p", { children: [
              identification,
              "."
            ] }),
            selectedPlace?.locationStatus === "historical" && /* @__PURE__ */ jsxs("p", { children: [
              "Earlier Atlas estimate (",
              selectedPlace.precision,
              "). ",
              selectedPlace.note
            ] }),
            selectedPlace?.locationStatus === "withheld" && /* @__PURE__ */ jsx("p", { children: "The Atlas does not show where this place is." }),
            /* @__PURE__ */ jsxs("ul", { className: "flow-links", children: [
              /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", { className: "at-link", onClick: () => inspectEvidence("compare"), children: "Compare candidates & evidence" }) }),
              /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", { className: "at-link to-scholars", onClick: () => openScholars(true), children: "Four scholars’ maps" }) }),
              mapped.length > 1 && /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", { className: "at-link", onClick: () => showOnMap(fitEntry), children: "Fit mapped candidates" }) }),
              !modelAvailable && selectedPlace?.lat != null && /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", { className: "at-link", onClick: () => showOnMap(inspectSite), children: "Focus on map" }) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flow-site", children: [
              modelAvailable && plan ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("h3", { children: "3D site view" }),
                alternatives.length > 1 && /* @__PURE__ */ jsxs("label", { children: [
                  "Site model",
                  /* @__PURE__ */ jsx("select", { className: "at-field", "aria-label": "Site model", value: plan.id, onChange: (e) => {
                    window.location.hash = modelHash(entry.id, alternatives[e.currentTarget.selectedIndex], focusId);
                  }, children: alternatives.map((p) => /* @__PURE__ */ jsx("option", { value: p.id, children: p.label }, p.id)) })
                ] }),
                plan.supplementary && /* @__PURE__ */ jsx("p", { children: "Supplementary comparison. This plan does not establish the identification or its position." }),
                /* @__PURE__ */ jsx("p", { children: plan.source }),
                /* @__PURE__ */ jsx("p", { children: plan.limit }),
                mapZoom < 15.5 ? /* @__PURE__ */ jsx("button", { className: "at-key", disabled: !["ready", "idle", "loading"].includes(siteState), onClick: () => void enterWalk(), children: "Walk" }) : /* @__PURE__ */ jsx("button", { className: "at-key", onClick: () => showOnMap(inspectSite), children: "View model" })
              ] }) : /* @__PURE__ */ jsx("p", { children: modelled ? "The map does not mark this place exactly, so its 3D model is not shown there. The plan is under Plan." : "3D site view unavailable for this comparison." }),
              sitePlans.some((p) => p.supplementary) && /* @__PURE__ */ jsx("a", { className: "at-link", href: (define_import_meta_env_default.BASE_URL ?? "/") + "models.html", children: "Browse all site models" }),
              modelSettings
            ] })
          ] }),
          tab === "plan" && plan && /* @__PURE__ */ jsx(SiteReference, { onOverlay: registeredPlansAt(focusId).length ? overlayPlan : void 0, place: selectedPlace, plan, featureId: localFeature, restoreNonce: props.restoreNonce ?? 0, viewport: planViewport, onViewport: setPlanViewport, onFeature: selectFeature, onPlan: (id) => props.onPlan?.(id), onRead: (id) => {
            onEntry(id);
            onMode("scroll");
          } }),
          tab === "photos" && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(GroundView, { place: selectedPlace, entry, places, onPlace }, "photographs-" + focusId),
            /* @__PURE__ */ jsx(MapVideoReferences, { placeId: focusId }, "videos-" + focusId)
          ] }),
          tab === "sources" && /* @__PURE__ */ jsx(MapSourceReferences, { plan, placeId: focusId, assumptions: siteRuntime.current?.model.assumptions ?? [], entry, onInspect: props.onInspect ? inspectEvidence : void 0 }, plan?.id ?? focusId),
          tab === "history" && /* @__PURE__ */ jsx(Boundary, { fallback: /* @__PURE__ */ jsx("p", { role: "alert", children: /* @__PURE__ */ jsx(Reload, { children: "Historical imagery could not load." }) }), children: /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx("p", { children: "Opening historical imagery…" }), children: /* @__PURE__ */ jsx(LandscapeView, { entry, place: spot ? selectedPlace : selectedPlace && { ...selectedPlace, lat: null, lon: null }, onDossier: () => setPanel("sources") }) }) }),
          tab === "scholars" && /* @__PURE__ */ jsx(FourScholars, { entry, entries, onEntry: (id) => props.onChoose(id) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flow-actions", children: [
        /* @__PURE__ */ jsx("button", { className: "at-key-primary", onClick: onText, "aria-label": `Read entry ${entry.id}`, children: "Read" }),
        modelAvailable && plan && (mapZoom < 15.5 ? /* @__PURE__ */ jsx("a", { className: "flow-model at-key", href: modelHash(entry.id, plan, focusId), onClick: (event) => {
          towardModel.current = true;
          if (location.hash === event.currentTarget.hash) {
            event.preventDefault();
            showOnMap(inspectSite);
          }
        }, "aria-label": "View 3D site model", children: "3D view" }) : /* @__PURE__ */ jsx("button", { className: "flow-walk at-key", disabled: !["ready", "idle", "loading"].includes(siteState), onClick: () => void enterWalk(), "aria-label": "Walk around this site", children: "Walk" }))
      ] })
    ] }),
    docked && props.onBack && /* @__PURE__ */ jsxs("button", { className: "flow-back at-key", onClick: props.onBack, "aria-label": "Back within atlas", children: [
      /* @__PURE__ */ jsx(ChevronLeft, { size: 18 }),
      "Back"
    ] }),
    docked && openPanel !== "layers" && /* @__PURE__ */ jsxs("button", { className: "flow-layers at-key", onClick: openResearchLayers, "aria-label": "Map layers", title: layersOn.join(" · ") || void 0, children: [
      /* @__PURE__ */ jsx(Layers, { size: 18 }),
      "Layers",
      layersOn.length > 0 && /* @__PURE__ */ jsxs("span", { children: [
        layersOn.length,
        " on"
      ] })
    ] }),
    /* @__PURE__ */ jsx(ResearchLayers, { map: ready ? mapRef.current : null, site: focusId, visible: openPanel === "layers", plan: activeSheet, setPlan: setActiveSheet, photo: activePhoto, setPhoto: setActivePhoto, open: openResearchLayers, close: closePanel, onSources: () => setPanel("sources"), onOverlays: setOverlays, more: /* @__PURE__ */ jsxs(Fragment, { children: [
      imageSites.features.length > 0 && /* @__PURE__ */ jsxs(LayerGroup, { name: "Image-checked places", value: imageSitesOn ? imageSites.features.length + " shown" : null, children: [
        /* @__PURE__ */ jsxs("label", { className: "at-check", children: [
          /* @__PURE__ */ jsx("input", { type: "checkbox", checked: imageSitesOn, onChange: (e) => setImageSitesOn(e.target.checked) }),
          "Image-checked places · ",
          imageSites.features.length
        ] }),
        /* @__PURE__ */ jsx("p", { children: "Positions read on satellite images of 1967, 1974 and 1978. Green: checked. Amber: probable or possible. Blue-grey: seen. Grey: not confirmed. Names show at close zoom. These are not scroll candidates." })
      ] }),
      /* @__PURE__ */ jsxs("details", { className: "at-group pin-key", children: [
        /* @__PURE__ */ jsx("summary", { children: "What the pins show" }),
        /* @__PURE__ */ jsxs("ul", { className: "layer-group", children: [
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("span", { className: "pin-head", "aria-hidden": true }),
            "Position known, within the ring"
          ] }),
          places.some((p) => p.locationStatus === "historical") && /* @__PURE__ */ jsxs("li", { "data-location": "historical", children: [
            /* @__PURE__ */ jsx("span", { className: "pin-head", "aria-hidden": true }),
            "Historical estimate"
          ] }),
          places.some((p) => p.locationStatus === "regional") && /* @__PURE__ */ jsxs("li", { "data-location": "regional", children: [
            /* @__PURE__ */ jsx("span", { className: "pin-head", "aria-hidden": true }),
            "Somewhere in this area"
          ] }),
          /* @__PURE__ */ jsxs("li", { "data-status": "weak", children: [
            /* @__PURE__ */ jsx("span", { className: "pin-head", "aria-hidden": true }),
            "Weak match for the entry"
          ] }),
          /* @__PURE__ */ jsxs("li", { "data-chosen": true, children: [
            /* @__PURE__ */ jsx("span", { className: "pin-head", "aria-hidden": true }),
            "The place now chosen"
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("span", { className: "pin-circle", "aria-hidden": true }),
            "The ring shows how well the position is known, not how likely the place is."
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("span", { className: "pin-far", "aria-hidden": true }),
            "Places of other entries"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("button", { type: "button", className: "layer-history", onClick: () => {
        setPanel("history");
        onMode("landscape");
      }, children: [
        "Historical maps",
        /* @__PURE__ */ jsx(ChevronRight, { size: 18 })
      ] }),
      /* @__PURE__ */ jsxs("button", { type: "button", className: "layer-history", onClick: () => openScholars(false), children: [
        "Four scholars’ maps",
        /* @__PURE__ */ jsx(ChevronRight, { size: 18 })
      ] })
    ] }), children: /* @__PURE__ */ jsxs("div", { className: "layer-base", children: [
      /* @__PURE__ */ jsxs("div", { className: "at-set", role: "group", "aria-label": "Base map", children: [
        /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": basemap === "map", onClick: () => setBasemap("map"), children: "Map" }),
        /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": basemap === "satellite", onClick: () => setBasemap("satellite"), children: "Satellite" })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "at-set", children: air || mode !== "3d" && fromAfar ? /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": air, "aria-label": "Terrain from the air", title: "Look west over the land, from above the Dead Sea", onClick: toggleTerrain, children: "From the air" }) : /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": mode === "3d", title: "Toggle elevation on the current base map", onClick: toggleTerrain, children: "Terrain" }) }),
      mode === "3d" && /* @__PURE__ */ jsxs("label", { className: "layer-range", children: [
        "Relief",
        /* @__PURE__ */ jsxs("output", { children: [
          exaggeration.toFixed(1),
          "×"
        ] }),
        /* @__PURE__ */ jsx("input", { "aria-label": "Terrain vertical exaggeration", type: "range", min: "1", max: "3", step: ".25", value: exaggeration, onChange: (e) => setExaggeration(+e.target.value) })
      ] }),
      mode === "3d" && terrainState === "unavailable" && /* @__PURE__ */ jsx("p", { role: "status", children: "Elevation tiles are unavailable. Turn off Terrain or retry." }),
      basemap === "map" && /* @__PURE__ */ jsxs("label", { className: "at-check", children: [
        /* @__PURE__ */ jsx("input", { type: "checkbox", checked: aerial, onChange: (e) => setAerial(e.target.checked) }),
        "Use aerial imagery at close zoom"
      ] }),
      /* @__PURE__ */ jsx("p", { children: basemap === "map" && !aerial ? "Modern Mapterhorn relief with interpolated 5 m contours. The surface texture is illustrative." : "Modern Esri imagery. Dates and resolution vary by location. Site models have illustrative ground." })
    ] }) }),
    docked && /* @__PURE__ */ jsx("p", { className: "air-note", role: "status", children: aloft && terrainState === "ready" && /* @__PURE__ */ jsxs(Fragment, { children: [
      "Looking west over the two areas with most of the proposed places. ",
      exaggeration === 1 ? "Heights are true to scale" : `Heights are drawn ${exaggeration} times too high`,
      ", and the shore is today’s."
    ] }) }),
    docked && /* @__PURE__ */ jsxs("div", { className: "flow-zoom at-set", role: "group", "aria-label": "Map view", children: [
      /* @__PURE__ */ jsx("button", { disabled: !ready, "aria-label": "Zoom in", onClick: () => mapRef.current?.zoomIn(), children: /* @__PURE__ */ jsx(Plus, { size: 20 }) }),
      /* @__PURE__ */ jsx("button", { disabled: !ready, "aria-label": "Zoom out", onClick: () => mapRef.current?.zoomOut(), children: /* @__PURE__ */ jsx(Minus, { size: 20 }) }),
      /* @__PURE__ */ jsx("button", { disabled: !ready, "aria-label": "Return to map overview", title: "Return to map overview", onClick: overview, children: /* @__PURE__ */ jsx(Maximize, { size: 18 }) }),
      !lit && /* @__PURE__ */ jsx(NorthKey, { disabled: !ready, onNorth: resetNorth })
    ] }),
    docked && lit && mapRef.current && /* @__PURE__ */ jsx(LightDial, { map: mapRef.current, onNorth: resetNorth }),
    /* @__PURE__ */ jsx("div", { ref: container, className: "map-canvas", "data-air": aloft && terrainState !== "unavailable" || void 0, "data-map-frame": mapFrame, "data-terrain": mode === "3d" ? terrainState : "off", onPointerDownCapture: (event) => {
      pressed.current = { x: event.clientX, y: event.clientY };
    }, onClickCapture: foldFromMap, onFocus: revealPin, "aria-hidden": offMap, inert: offMap || buried, "data-basemap": basemap, "data-drawing": basemap === "map" && !aerial && !drawingFailed ? "on" : "off", "data-model-place": modelAvailable && (siteState === "ready" || siteState === "loading") ? focusId : void 0, "data-site-labels": mapZoom >= 15, "data-every-site": everySite || void 0, "data-modern-layer-count": modernLayerCount ?? "loading", "data-map-zoom": mapZoom.toFixed(3), "aria-label": "Geographic map of the Copper Scroll candidate sites" }),
    walking && /* @__PURE__ */ jsxs("div", { className: "walk-head", children: [
      /* @__PURE__ */ jsxs("button", { className: "walk-exit", onClick: stopWalk, children: [
        /* @__PURE__ */ jsx(X, { size: 18 }),
        "Exit walk"
      ] }),
      modelAvailable && /* @__PURE__ */ jsxs("div", { className: "map-site-caption", children: [
        /* @__PURE__ */ jsxs("span", { children: [
          "Eye level · ",
          siteRegistered === "imagery" ? "image-aligned" : siteRegistered ? "outline-aligned" : "approximate alignment"
        ] }),
        /* @__PURE__ */ jsx("button", { className: "at-link", onClick: () => {
          stopWalk();
          setPanel("sources");
        }, children: "Model & sources" })
      ] }),
      modelAvailable && plan?.id === "jericho-late" && /* @__PURE__ */ jsx(JerichoWalk, { layer: planLayer, onLayer: chooseLayer, open: poolPlanOpen, setOpen: setPoolPlanOpen })
    ] }),
    dropMessage && !offMap && /* @__PURE__ */ jsxs("div", { className: "map-drop-hint", role: "status", children: [
      /* @__PURE__ */ jsx("p", { children: dropMessage }),
      /* @__PURE__ */ jsx("button", { "aria-label": "Dismiss walking message", onClick: () => setDropMessage(""), children: /* @__PURE__ */ jsx(X, { size: 18 }) })
    ] }),
    walking && /* @__PURE__ */ jsx(WalkReferences, { placeId: focusId, planId: plan?.id, ...walkTools }, focusId ?? "none"),
    walking && measureOn && /* @__PURE__ */ jsx(WalkMeasureCard, { points: measurePoints, style: siteStyle, units: siteUnits, onClear: () => setMeasurement({ plan: null, points: [] }) }),
    walking && /* @__PURE__ */ jsxs("div", { className: "map-walk-controls", role: "group", "aria-label": "Walk controls", children: [
      /* @__PURE__ */ jsxs("div", { className: "walk-options at-set", children: [
        /* @__PURE__ */ jsx("button", { "aria-pressed": signsOn, title: "Show or hide the feature signs", onClick: () => {
          setSignsOn((on) => !on);
          mapRef.current?.getCanvas().focus();
        }, children: "Signs" }),
        /* @__PURE__ */ jsx("button", { "aria-pressed": measureOn, title: "Measure between two points on the display model (exploratory, not a test)", onClick: () => {
          const on = !measureOn;
          setMeasureOn(on);
          if (!on) setMeasurement({ plan: null, points: [] });
          mapRef.current?.getCanvas().focus();
        }, children: "Measure" })
      ] }),
      /* @__PURE__ */ jsxs("details", { className: "flow-walk-help", children: [
        /* @__PURE__ */ jsx("summary", { onMouseDown: (e) => e.preventDefault(), children: "Drag to look, WASD or arrows to move" }),
        /* @__PURE__ */ jsxs("dl", { className: "walk-keyboard-help", children: [
          /* @__PURE__ */ jsx("dt", { children: "Space" }),
          /* @__PURE__ */ jsx("dd", { children: "Jump; hold to repeat" }),
          /* @__PURE__ */ jsx("dt", { children: "Ctrl, or W or S twice" }),
          /* @__PURE__ */ jsx("dd", { children: "Sprint" }),
          /* @__PURE__ */ jsx("dt", { children: "Shift" }),
          /* @__PURE__ */ jsx("dd", { children: "Crouch" }),
          /* @__PURE__ */ jsx("dt", { children: "Space twice" }),
          /* @__PURE__ */ jsx("dd", { children: "Fly: Space goes up, Shift down; twice again to drop" }),
          /* @__PURE__ */ jsx("dt", { children: "Double-click" }),
          /* @__PURE__ */ jsx("dd", { children: "Look with the mouse; Esc releases it" }),
          /* @__PURE__ */ jsx("dt", { children: "R" }),
          /* @__PURE__ */ jsx("dd", { children: "Return to the starting point" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "walk-readout", children: [
        /* @__PURE__ */ jsxs("small", { children: [
          walker.current?.stance().flying ? "Flying" : walker.current?.stance().grounded ? "On ground" : "Airborne",
          walker.current?.stance().sprinting ? " · Sprinting" : "",
          walker.current?.stance().crouched ? " · Crouching" : ""
        ] }),
        /* @__PURE__ */ jsx("output", { "aria-label": "Walk camera position", "aria-live": "off", title: "Eye position from the origin of the model: " + (siteRegistered ? "east or west, north or south, height" : "x, height, z"), children: siteRegistered ? `${Math.abs(walkPosition[0]).toFixed(1)} ${walkPosition[0] < 0 ? "W" : "E"}, ${Math.abs(walkPosition[2]).toFixed(1)} ${walkPosition[2] < 0 ? "N" : "S"}, ${walkPosition[1].toFixed(1)} up` : walkPosition.map((n) => n.toFixed(1)).join(", ") })
      ] })
    ] }),
    walking && /* @__PURE__ */ jsx(WalkTouchControls, { walker: () => walker.current, flying: walker.current?.stance().flying ?? false, crouched: walker.current?.stance().crouched ?? false, sprintEnabled: walker.current?.stance().sprintEnabled ?? false }),
    !offMap && !walking && imageSitesOn && imageSite && /* @__PURE__ */ jsxs("aside", { className: "map-image-site-card", "aria-label": "Image-checked place", children: [
      /* @__PURE__ */ jsx("button", { "aria-label": "Close", onClick: () => setImageSite(null), children: /* @__PURE__ */ jsx(X, { size: 18 }) }),
      /* @__PURE__ */ jsx("strong", { children: imageSite.name }),
      /* @__PURE__ */ jsx("span", { className: `image-site-status ${imageSite.group}`, children: imageSite.status }),
      /* @__PURE__ */ jsxs("p", { children: [
        imageSite.kind,
        imageSite.errorM != null ? ` · position error approximately ${imageSite.errorM} m` : ""
      ] }),
      imageSite.note && /* @__PURE__ */ jsx("p", { children: imageSite.note }),
      /* @__PURE__ */ jsxs("small", { children: [
        "Position: ",
        imageSite.source,
        imageSite.image ? ` · images ${imageSite.image}` : "",
        ". Satellite image work of 11 November 2026; one reader. Not a scroll candidate."
      ] })
    ] }),
    !offMap && !ready && !error && /* @__PURE__ */ jsx("div", { className: "map-status", role: "status", children: "Unfolding the map…" }),
    docked && ready && !(modelAvailable && mapZoom >= 15.5) && mapNotice && /* @__PURE__ */ jsx("div", { className: "flow-notice", role: "status", children: mapNotice }),
    !offMap && error && /* @__PURE__ */ jsxs("div", { className: "map-status", role: "status", children: [
      error,
      /* @__PURE__ */ jsx("button", { className: "at-key", onClick: () => {
        if (focusNonce) framed.current.nonce = -1;
        setRetry((v) => v + 1);
      }, children: "Retry map" })
    ] }),
    mode === "scene" && /* @__PURE__ */ jsx(SceneView, { entry, placeId: focusId, onText }, entry.id),
    mode === "scroll" && /* @__PURE__ */ jsx(ScrollView, { entry, entries, places: Object.fromEntries(places.map((p) => [p.id, p])), onEntry, photograph: props.scrollPhoto, onPhotograph: props.onScrollPhoto, column: props.scrollColumn, onColumn: props.onScrollColumn, onView: setColumnRead, again, object3d: props.scroll3d, onObject3d: props.onScroll3d, onInspect: props.onInspect })
  ] });
}

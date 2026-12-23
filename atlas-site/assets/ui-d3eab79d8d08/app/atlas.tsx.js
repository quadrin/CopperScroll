/* atlas.tsx */
"use client";
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { defaultCandidate } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-selection.ts.js";
import SiloamNavigation from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-siloam-navigation.tsx.js";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import AtlasMap from "/CopperScroll/atlas-site/assets/ui-d3eab79d8d08/app/atlas-map.tsx.js";
import AtlasSiteNav from "/CopperScroll/atlas-site/assets/ui-d3eab79d8d08/app/atlas-site-nav.tsx.js";
import ContextSheet from "/CopperScroll/atlas-site/assets/ui-d3eab79d8d08/app/atlas-context-sheet.tsx.js";
import { contextHash } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-context-routes.ts.js";
import data from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-data.json.js";
import { explorerFromHash, explorerHash, initialExplorer, archaeologyForPlace, plansForPlace, sitePlans } from "/CopperScroll/atlas-site/assets/ui-d3eab79d8d08/app/atlas-explorer-model.ts.js";
const entries = data.entries;
const places = data.places;
const visibleIds = places.map((p) => p.id);
const byPlace = Object.fromEntries(places.map((p) => [p.id, p]));
const primaryPlace = (id) => defaultCandidate(entries.find((e) => e.id === id)?.candidates)?.placeId ?? null;
const Workbench = lazy(() => import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-workbench.tsx.js"));
export function AtlasRoute({ hash }) {
  const route = explorerFromHash(hash, primaryPlace);
  const legacyDossier = route?.mode === "dossier" && !route.workbench;
  const entryId = route?.entryId;
  const routePlace = route?.placeId;
  const routeInspection = route?.inspection, routeRecord = route?.recordId;
  const explicitPlace = new URLSearchParams(hash.split("?")[1] ?? "").has("place");
  useEffect(() => {
    if (!legacyDossier || !entryId) return;
    const saved = window.history.state?.atlas;
    const placeId = explicitPlace ? routePlace : saved?.entryId === entryId && saved.mode === "dossier" && byPlace[saved.placeId] ? automaticSelection(saved).placeId : routePlace ?? primaryPlace(entryId);
    window.location.replace(contextHash(entryId, routeInspection ?? "dossier", placeId, routeRecord));
  }, [legacyDossier, entryId, routePlace, explicitPlace, routeInspection, routeRecord]);
  if (legacyDossier) return /* @__PURE__ */ jsx("main", { className: "atlas-startup", "aria-live": "polite", children: "Opening site evidence…" });
  if (!route) return /* @__PURE__ */ jsxs("main", { children: [
    /* @__PURE__ */ jsx(AtlasSiteNav, { entry: "25", active: "map", missing: true }),
    /* @__PURE__ */ jsxs("section", { className: "atlas-route-error", children: [
      /* @__PURE__ */ jsx("h1", { children: "This atlas view is unavailable." }),
      /* @__PURE__ */ jsx("p", { children: "The link does not match an entry, site plan or saved view. Choose a section above to continue." }),
      /* @__PURE__ */ jsx("a", { href: "#entry-21/2d", children: "Open map" }),
      /* @__PURE__ */ jsx("a", { href: "#entry-25/scroll", children: "Open scroll" })
    ] })
  ] });
  return /* @__PURE__ */ jsx(Atlas, {});
}
function automaticSelection(state) {
  if (state.explicitPlace || !entries.find((e) => e.id === state.entryId)?.candidates.some((c) => c.placeId === state.placeId && c.status === "eliminated")) return state;
  return { ...state, placeId: primaryPlace(state.entryId), planId: null, featureId: null, modelCamera: void 0 };
}
export default function Atlas() {
  const [state, setState] = useState(() => {
    if (typeof window === "undefined") return initialExplorer;
    const saved = window.history.state?.atlas;
    if (saved && window.history.state.atlasVersion !== 2 && ["2d", "3d"].includes(saved.mode)) return automaticSelection(archaeologyForPlace(saved.entryId, saved.placeId));
    return saved && explorerHash(saved) === location.hash ? automaticSelection(saved) : explorerFromHash(location.hash, primaryPlace) ?? initialExplorer;
  });
  const current = useRef(state);
  const [depth, setDepth] = useState(() => typeof window !== "undefined" && window.history.state?.atlasVersion === 2 && explorerHash(state) === location.hash ? window.history.state.atlasDepth ?? 0 : 0);
  const steps = useRef(depth);
  const [mapRestore, setMapRestore] = useState(() => ({ camera: state.camera, nonce: 0 }));
  const [focusNonce, setFocusNonce] = useState(0);
  const entry = entries.find((e) => e.id === state.entryId) ?? entries[0];
  const place = state.placeId ? byPlace[state.placeId] ?? null : null;
  const plan = sitePlans.find((p) => p.id === state.planId) ?? plansForPlace(state.placeId)[0];
  const saveSnapshot = useCallback((patch) => {
    current.current = { ...current.current, ...patch };
    const h = window.history.state;
    if (h?.atlas) window.history.replaceState({ ...h, atlas: current.current, atlasVersion: 2 }, "", location.href);
  }, []);
  const navigate = useCallback((patch, replace = false) => {
    const prev = current.current;
    const next = { ...prev, air: void 0, ...patch };
    if (next.placeId !== prev.placeId && !patch.camera) next.camera = void 0;
    if (explorerHash(next) === explorerHash(prev) && JSON.stringify(next) === JSON.stringify(prev)) return;
    const h = window.history.state;
    window.history.replaceState({ ...h, atlas: prev, atlasDepth: h?.atlasDepth ?? 0, atlasVersion: 2 }, "", location.href);
    const nextDepth = replace ? h?.atlasDepth ?? 0 : (h?.atlasDepth ?? 0) + 1;
    window.history[replace ? "replaceState" : "pushState"]({ atlas: next, atlasDepth: nextDepth, atlasVersion: 2 }, "", explorerHash(next));
    current.current = next;
    setState(next);
    steps.current = nextDepth;
    setDepth(nextDepth);
    if (next.entryId !== prev.entryId || next.placeId !== prev.placeId) setFocusNonce((n) => n + 1);
    if (next.mode !== prev.mode || next.scrollPhoto !== prev.scrollPhoto || next.scroll3d !== prev.scroll3d) window.dispatchEvent(new Event("atlas:modechange"));
  }, []);
  useEffect(() => {
    const existing = window.history.state;
    if (!existing?.atlas || existing.atlasVersion !== 2 || explorerHash(existing.atlas) !== location.hash) window.history.replaceState({ atlas: current.current, atlasDepth: 0, atlasVersion: 2 }, "", explorerHash(current.current));
    let handled = "";
    function restore(event) {
      if (event.type === "hashchange" && handled === location.href) {
        handled = "";
        return;
      }
      handled = event.type === "popstate" ? location.href : "";
      const h = window.history.state;
      const restored = h?.atlas && explorerHash(h.atlas) === location.hash ? automaticSelection(h.atlas) : explorerFromHash(location.hash, primaryPlace);
      if (!restored) return;
      steps.current = h?.atlas ? h.atlasDepth ?? 0 : steps.current + 1;
      if (!h?.atlas) window.history.replaceState({ atlas: restored, atlasDepth: steps.current, atlasVersion: 2 }, "", location.href);
      current.current = restored;
      setState(restored);
      setDepth(steps.current);
      setMapRestore((old) => ({ camera: restored.camera, nonce: old.nonce + 1 }));
    }
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);
  function back() {
    if ((window.history.state?.atlasDepth ?? 0) > 0) window.history.back();
    else if (state.enlarged) navigate({ enlarged: false }, true);
    else if (state.siteView === "photo") navigate({ siteView: "plan", highlightId: null }, true);
    else if (state.featureId) navigate({ featureId: null }, true);
    else {
      navigate({ mode: "2d", workbench: null, featureId: null }, true);
      window.dispatchEvent(new Event("atlas:overview"));
    }
  }
  function changeMode(mode, air = false) {
    navigate({ mode, ...air ? { air, camera: void 0 } : {}, workbench: null, scrollPhoto: false, scroll3d: false, explicitPlace: mode === "scroll" ? !!current.current.placeId : current.current.explicitPlace, inspection: null, recordId: null, enlarged: false });
  }
  function inspect(view, record) {
    const mode = state.mode === "scroll" && ["compare", "assessment", "dossier"].includes(view) ? "2d" : state.mode;
    navigate({ mode, workbench: null, inspection: view, recordId: record ?? (view === "impact" ? state.recordId : null), scrollPhoto: mode === "scroll" ? state.scrollPhoto : false, scroll3d: mode === "scroll" ? state.scroll3d : false });
  }
  function openResult({ entryId, placeId, mode }) {
    const site = placeId ?? primaryPlace(entryId);
    if (mode === "2d" && entryId === state.entryId && site === state.placeId) setFocusNonce((n) => n + 1);
    window.dispatchEvent(new Event("atlas:found"));
    navigate({
      ...initialExplorer,
      entryId,
      placeId: site,
      explicitPlace: !!placeId,
      mode,
      planId: mode === "2d" ? plansForPlace(site)[0]?.id ?? null : null,
      inspection: null,
      scroll3d: false,
      scrollColumn: void 0,
      highlightId: null,
      siloamReading: void 0,
      siloamSubject: void 0,
      representation: void 0,
      enlarged: false,
      viewport: void 0,
      photoViewport: void 0,
      modelCamera: void 0
    });
    if (mode === "scroll") window.dispatchEvent(new Event("atlas:modechange"));
  }
  function chooseEntry(id, placeId) {
    const e = entries.find((e2) => e2.id === id);
    if (!e) return;
    const focused = placeId ?? defaultCandidate(e.candidates)?.placeId ?? null;
    navigate({ entryId: id, placeId: focused, explicitPlace: !!placeId, mode: state.mode === "scroll" ? "scroll" : state.mode === "3d" ? "3d" : "2d", workbench: null, planId: state.mode === "scroll" ? null : plansForPlace(focused)[0]?.id ?? null, featureId: null, highlightId: null, recordId: null, inspection: state.inspection === "record" || state.inspection === "impact" ? null : state.inspection, viewport: void 0, photoViewport: void 0, modelCamera: void 0, representation: "model", enlarged: false });
  }
  function choosePlace(id) {
    const linked = entry.candidates.some((c) => c.placeId === id && c.status !== "eliminated") ? entry : entries.find((e) => e.candidates.some((c) => c.placeId === id && c.status !== "eliminated"));
    if (linked) chooseEntry(linked.id, id);
  }
  function exploreCandidate(id = state.placeId) {
    const p = plansForPlace(id)[0];
    navigate({ placeId: id, mode: "2d", planId: p?.id ?? null, featureId: null, highlightId: null, recordId: null, inspection: state.inspection === "record" || state.inspection === "impact" ? null : state.inspection, viewport: void 0, photoViewport: void 0, modelCamera: void 0, representation: "model", siteView: "plan", workbench: null, enlarged: false });
    setFocusNonce((n) => n + 1);
  }
  function selectScrollEntry(id) {
    const e = entries.find((e2) => e2.id === id);
    if (!e) return;
    const same = e.candidates.some((c) => c.placeId === state.placeId && c.status !== "eliminated");
    navigate({ entryId: id, scrollColumn: void 0, inspection: null, recordId: null, ...same ? {} : { placeId: primaryPlace(id), planId: null, featureId: null, highlightId: null } });
  }
  function read(id = entry.id) {
    navigate({ entryId: id, mode: "scroll", workbench: null, scrollPhoto: false, scroll3d: false, scrollColumn: void 0, explicitPlace: !!state.placeId, inspection: null, recordId: null, enlarged: false });
  }
  useEffect(() => {
    const context = document.modelContext;
    if (!context?.registerTool) return;
    const controller = new AbortController();
    try {
      void Promise.resolve(context.registerTool({ name: "navigate_scroll_entry", title: "Explore a Copper Scroll entry", description: "Select an entry and its candidate sites.", inputSchema: { type: "object", properties: { entryId: { type: "string", enum: entries.map((e) => e.id) } }, required: ["entryId"], additionalProperties: false }, execute: async (input) => {
        const e = entries.find((e2) => e2.id === input.entryId);
        if (!e) throw Error("Unknown entry");
        navigate({ entryId: e.id, placeId: primaryPlace(e.id), mode: "site", workbench: null, planId: plansForPlace(primaryPlace(e.id))[0]?.id ?? null, featureId: null });
        return { entryId: e.id, title: e.title };
      } }, { signal: controller.signal })).catch(() => {
      });
    } catch {
    }
    return () => controller.abort();
  }, [navigate]);
  const canBack = depth > 0 || !["2d", "3d"].includes(state.mode) || !!state.featureId || !!state.workbench;
  return /* @__PURE__ */ jsx(SiloamNavigation, { state, navigate, children: /* @__PURE__ */ jsxs("main", { className: "atlas-shell unified-atlas", "data-mode": state.mode, children: [
    /* @__PURE__ */ jsx("a", { className: "skip-link", href: "#explore-surface", onClick: (event) => {
      event.preventDefault();
      document.getElementById("explore-surface")?.focus();
    }, children: "Skip to exploration" }),
    /* @__PURE__ */ jsx(AtlasSiteNav, { entry: entry.id, active: ["scroll", "scene"].includes(state.mode) ? "scroll" : "map", record: state.recordId, place: state.placeId, onSelect: openResult }),
    /* @__PURE__ */ jsxs("div", { id: "explore-surface", tabIndex: -1, className: "unified-surface", children: [
      /* @__PURE__ */ jsxs("h1", { className: "sr-only", children: [
        state.workbench ? "Feature workbench" : ["scroll", "scene"].includes(state.mode) ? "Scroll" : "Map",
        ", entry ",
        entry.id
      ] }),
      state.workbench ? /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx("p", { children: "Opening research tools…" }), children: /* @__PURE__ */ jsx(Workbench, { moduleId: state.workbench, onModule: (id) => navigate({ workbench: id }), onClose: back }) }) : /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx(
        AtlasMap,
        {
          onChoose: chooseEntry,
          onBack: canBack ? back : void 0,
          representation: state.representation,
          planId: plan?.id,
          featureId: state.featureId,
          onFeature: (id) => navigate({ featureId: id }),
          onPlan: (id) => navigate({ planId: id, featureId: null }),
          entry,
          places,
          entries,
          focusId: state.placeId,
          focusNonce,
          visibleIds,
          mode: state.mode,
          air: state.air,
          onMode: changeMode,
          onPlace: choosePlace,
          onEntry: selectScrollEntry,
          mobileView: "map",
          onText: () => read(),
          onExploreSite: () => exploreCandidate(),
          onCamera: (camera) => saveSnapshot({ camera }),
          restoreCamera: mapRestore.camera,
          restoreNonce: mapRestore.nonce,
          onRecord: (id) => inspect("record", id),
          recordId: state.recordId,
          inspection: state.inspection,
          onInspect: inspect,
          scrollPhoto: state.scrollPhoto,
          scrollColumn: state.scrollColumn,
          onScrollColumn: (column) => navigate({ scrollColumn: column }),
          onScrollPhoto: (show, id) => navigate({ scrollPhoto: show, scroll3d: false, entryId: id ?? entry.id }),
          scroll3d: state.scroll3d,
          onScroll3d: (show) => navigate({ scroll3d: show, scrollPhoto: false })
        }
      ) }),
      state.inspection && /* @__PURE__ */ jsx(ContextSheet, { entryId: entry.id, entryTitle: entry.title, placeId: state.placeId, placeName: place?.shortName, view: state.inspection, record: state.recordId, onView: (view) => inspect(view), onRecord: (key) => inspect("record", key), onClose: () => navigate({ inspection: null, recordId: null }) })
    ] })
  ] }) });
}

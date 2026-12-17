"use client";

import { defaultCandidate } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-selection.ts.js";
import SiloamNavigation from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-siloam-navigation.tsx.js";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js";

import AtlasMap from "/CopperScroll/atlas-site/assets/map-44b577db0d46/app/atlas-map.tsx.js";
import AtlasSiteNav from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-site-nav.tsx.js";
import ContextSheet from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-context-sheet.tsx.js';
import { contextHash } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-context-routes.ts.js';
import data from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-data.json.js";
import { explorerFromHash, explorerHash, initialExplorer, archaeologyForPlace, plansForPlace, sitePlans } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-explorer-model.ts.js";




import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const entries = data.entries;
const places = data.places;
const visibleIds = places.map(p => p.id);
const byPlace = Object.fromEntries(places.map(p => [p.id, p]));
const primaryPlace = id => {
  var _defaultCandidate$pla, _defaultCandidate, _entries$find;
  return (_defaultCandidate$pla = (_defaultCandidate = defaultCandidate((_entries$find = entries.find(e => e.id === id)) === null || _entries$find === void 0 ? void 0 : _entries$find.candidates)) === null || _defaultCandidate === void 0 ? void 0 : _defaultCandidate.placeId) !== null && _defaultCandidate$pla !== void 0 ? _defaultCandidate$pla : null;
};
const Workbench = lazy(() => import("/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-workbench.tsx.js"));
// Keep the full site-plan route validator with the atlas chunk. The illustrated
// homepage needs neither the plan catalogue nor the map renderer to open.
export function AtlasRoute({
  hash
}) {
  var _hash$split$;
  const route = explorerFromHash(hash, primaryPlace);
  const legacyDossier = (route === null || route === void 0 ? void 0 : route.mode) === 'dossier' && !route.workbench;
  const entryId = route === null || route === void 0 ? void 0 : route.entryId;
  const routePlace = route === null || route === void 0 ? void 0 : route.placeId;
  const routeInspection = route === null || route === void 0 ? void 0 : route.inspection,
    routeRecord = route === null || route === void 0 ? void 0 : route.recordId;
  const explicitPlace = new URLSearchParams((_hash$split$ = hash.split('?')[1]) !== null && _hash$split$ !== void 0 ? _hash$split$ : '').has('place');
  useEffect(() => {
    var _window$history$state;
    if (!legacyDossier || !entryId) return;
    const saved = (_window$history$state = window.history.state) === null || _window$history$state === void 0 ? void 0 : _window$history$state.atlas;
    const placeId = explicitPlace ? routePlace : (saved === null || saved === void 0 ? void 0 : saved.entryId) === entryId && saved.mode === 'dossier' && byPlace[saved.placeId] ? automaticSelection(saved).placeId : routePlace !== null && routePlace !== void 0 ? routePlace : primaryPlace(entryId);
    window.location.replace(contextHash(entryId, routeInspection !== null && routeInspection !== void 0 ? routeInspection : 'dossier', placeId, routeRecord));
  }, [legacyDossier, entryId, routePlace, explicitPlace, routeInspection, routeRecord]);
  if (legacyDossier) return /*#__PURE__*/_jsx("main", {
    className: "atlas-startup",
    "aria-live": "polite",
    children: "Opening site evidence\u2026"
  });
  if (!route) return /*#__PURE__*/_jsxs("main", {
    children: [/*#__PURE__*/_jsx(AtlasSiteNav, {
      entry: "25",
      active: "map"
    }), /*#__PURE__*/_jsxs("section", {
      className: "atlas-route-error",
      children: [/*#__PURE__*/_jsx("h1", {
        children: "This atlas view is unavailable."
      }), /*#__PURE__*/_jsx("p", {
        children: "The link does not match an entry, site plan or saved view. Choose a section above to continue."
      }), /*#__PURE__*/_jsx("a", {
        href: "#entry-21/2d",
        children: "Open map"
      }), /*#__PURE__*/_jsx("a", {
        href: "#entry-25/scroll",
        children: "Open scroll"
      })]
    })]
  });
  return /*#__PURE__*/_jsx(Atlas, {});
}
function automaticSelection(state) {
  var _entries$find2;
  if (state.explicitPlace || !((_entries$find2 = entries.find(e => e.id === state.entryId)) !== null && _entries$find2 !== void 0 && _entries$find2.candidates.some(c => c.placeId === state.placeId && c.status === "eliminated"))) return state;
  return {
    ...state,
    placeId: primaryPlace(state.entryId),
    planId: null,
    featureId: null,
    modelCamera: undefined
  };
}
export default function Atlas() {
  var _entries$find3, _byPlace$state$placeI, _sitePlans$find;
  const [state, setState] = useState(() => {
    var _window$history$state2, _explorerFromHash;
    if (typeof window === "undefined") return initialExplorer;
    const saved = (_window$history$state2 = window.history.state) === null || _window$history$state2 === void 0 ? void 0 : _window$history$state2.atlas;
    if (saved && window.history.state.atlasVersion !== 2 && ["2d", "3d"].includes(saved.mode)) return automaticSelection(archaeologyForPlace(saved.entryId, saved.placeId));
    return saved && explorerHash(saved) === location.hash ? automaticSelection(saved) : (_explorerFromHash = explorerFromHash(location.hash, primaryPlace)) !== null && _explorerFromHash !== void 0 ? _explorerFromHash : initialExplorer;
  });
  const current = useRef(state);
  const [depth, setDepth] = useState(() => {
    var _window$history$state3, _window$history$state4;
    return typeof window !== "undefined" && ((_window$history$state3 = window.history.state) === null || _window$history$state3 === void 0 ? void 0 : _window$history$state3.atlasVersion) === 2 && explorerHash(state) === location.hash ? (_window$history$state4 = window.history.state.atlasDepth) !== null && _window$history$state4 !== void 0 ? _window$history$state4 : 0 : 0;
  });
  const [mapRestore, setMapRestore] = useState(() => ({
    camera: state.camera,
    nonce: 0
  }));
  const [focusNonce, setFocusNonce] = useState(0);
  const entry = (_entries$find3 = entries.find(e => e.id === state.entryId)) !== null && _entries$find3 !== void 0 ? _entries$find3 : entries[0];
  const place = state.placeId ? (_byPlace$state$placeI = byPlace[state.placeId]) !== null && _byPlace$state$placeI !== void 0 ? _byPlace$state$placeI : null : null;
  const plan = (_sitePlans$find = sitePlans.find(p => p.id === state.planId)) !== null && _sitePlans$find !== void 0 ? _sitePlans$find : plansForPlace(state.placeId)[0];
  const saveSnapshot = useCallback(patch => {
    current.current = {
      ...current.current,
      ...patch
    };
    const h = window.history.state;
    if (h !== null && h !== void 0 && h.atlas) window.history.replaceState({
      ...h,
      atlas: current.current,
      atlasVersion: 2
    }, "", location.href);
  }, []);
  const navigate = useCallback((patch, replace = false) => {
    var _h$atlasDepth, _h$atlasDepth2, _h$atlasDepth3;
    const prev = current.current;
    const next = {
      ...prev,
      ...patch
    };
    if (explorerHash(next) === explorerHash(prev) && JSON.stringify(next) === JSON.stringify(prev)) return;
    const h = window.history.state;
    window.history.replaceState({
      ...h,
      atlas: prev,
      atlasDepth: (_h$atlasDepth = h === null || h === void 0 ? void 0 : h.atlasDepth) !== null && _h$atlasDepth !== void 0 ? _h$atlasDepth : 0,
      atlasVersion: 2
    }, "", location.href);
    const nextDepth = replace ? (_h$atlasDepth2 = h === null || h === void 0 ? void 0 : h.atlasDepth) !== null && _h$atlasDepth2 !== void 0 ? _h$atlasDepth2 : 0 : ((_h$atlasDepth3 = h === null || h === void 0 ? void 0 : h.atlasDepth) !== null && _h$atlasDepth3 !== void 0 ? _h$atlasDepth3 : 0) + 1;
    window.history[replace ? "replaceState" : "pushState"]({
      atlas: next,
      atlasDepth: nextDepth,
      atlasVersion: 2
    }, "", explorerHash(next));
    current.current = next;
    setState(next);
    setDepth(nextDepth);
    if (next.entryId !== prev.entryId || next.placeId !== prev.placeId) setFocusNonce(n => n + 1);
    if (next.mode !== prev.mode || next.scrollPhoto !== prev.scrollPhoto || next.scroll3d !== prev.scroll3d) window.dispatchEvent(new Event("atlas:modechange"));
  }, []);
  useEffect(() => {
    const existing = window.history.state;
    if (!(existing !== null && existing !== void 0 && existing.atlas) || existing.atlasVersion !== 2 || explorerHash(existing.atlas) !== location.hash) window.history.replaceState({
      atlas: current.current,
      atlasDepth: 0,
      atlasVersion: 2
    }, "", explorerHash(current.current));
    function restore() {
      var _h$atlasDepth4;
      const h = window.history.state;
      const restored = h !== null && h !== void 0 && h.atlas && explorerHash(h.atlas) === location.hash ? automaticSelection(h.atlas) : explorerFromHash(location.hash, primaryPlace);
      if (!restored) return;
      if (!(h !== null && h !== void 0 && h.atlas)) window.history.replaceState({
        atlas: restored,
        atlasDepth: 0,
        atlasVersion: 2
      }, "", location.href);
      current.current = restored;
      setState(restored);
      setDepth((_h$atlasDepth4 = h === null || h === void 0 ? void 0 : h.atlasDepth) !== null && _h$atlasDepth4 !== void 0 ? _h$atlasDepth4 : 0);
      setMapRestore(old => ({
        camera: restored.camera,
        nonce: old.nonce + 1
      }));
    }
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);
  function back() {
    var _window$history$state5, _window$history$state6;
    if (((_window$history$state5 = (_window$history$state6 = window.history.state) === null || _window$history$state6 === void 0 ? void 0 : _window$history$state6.atlasDepth) !== null && _window$history$state5 !== void 0 ? _window$history$state5 : 0) > 0) window.history.back();else if (state.enlarged) navigate({
      enlarged: false
    }, true);else if (state.siteView === "photo") navigate({
      siteView: "plan",
      highlightId: null
    }, true);else if (state.featureId) navigate({
      featureId: null
    }, true);else {
      navigate({
        mode: "2d",
        workbench: null,
        featureId: null
      }, true);
      window.dispatchEvent(new Event("atlas:overview"));
    }
  }
  function changeMode(mode) {
    navigate({
      mode,
      workbench: null,
      scrollPhoto: false,
      scroll3d: false,
      explicitPlace: mode === 'scroll' ? !!current.current.placeId : current.current.explicitPlace,
      inspection: null,
      recordId: null,
      enlarged: false
    });
  }
  function inspect(view, record) {
    const mode = state.mode === 'scroll' && ['compare', 'assessment', 'dossier'].includes(view) ? '2d' : state.mode;
    navigate({
      mode,
      workbench: null,
      inspection: view,
      recordId: record !== null && record !== void 0 ? record : view === 'impact' ? state.recordId : null,
      scrollPhoto: mode === 'scroll' ? state.scrollPhoto : false,
      scroll3d: mode === 'scroll' ? state.scroll3d : false
    });
  }
  // Search is also available over the photo, model, sources and workbench.
  // Start a clean selection there, preserving the previous view in history.
  function openResult({
    entryId,
    placeId,
    mode
  }) {
    var _plansForPlace$0$id, _plansForPlace$;
    const site = placeId !== null && placeId !== void 0 ? placeId : primaryPlace(entryId);
    if (mode === "2d" && entryId === state.entryId && site === state.placeId) setFocusNonce(n => n + 1);
    window.dispatchEvent(new Event("atlas:found"));
    navigate({
      ...initialExplorer,
      entryId,
      placeId: site,
      explicitPlace: !!placeId,
      mode,
      planId: mode === '2d' ? (_plansForPlace$0$id = (_plansForPlace$ = plansForPlace(site)[0]) === null || _plansForPlace$ === void 0 ? void 0 : _plansForPlace$.id) !== null && _plansForPlace$0$id !== void 0 ? _plansForPlace$0$id : null : null,
      inspection: null,
      scroll3d: false,
      scrollColumn: undefined,
      highlightId: null,
      siloamReading: undefined,
      siloamSubject: undefined,
      representation: undefined,
      enlarged: false,
      viewport: undefined,
      photoViewport: undefined,
      modelCamera: undefined
    });
    if (mode === 'scroll') window.dispatchEvent(new Event("atlas:modechange"));
  }
  function chooseEntry(id, placeId) {
    var _ref, _defaultCandidate2, _plansForPlace$0$id2, _plansForPlace$2;
    const e = entries.find(e => e.id === id);
    if (!e) return;
    const focused = (_ref = placeId !== null && placeId !== void 0 ? placeId : (_defaultCandidate2 = defaultCandidate(e.candidates)) === null || _defaultCandidate2 === void 0 ? void 0 : _defaultCandidate2.placeId) !== null && _ref !== void 0 ? _ref : null;
    navigate({
      entryId: id,
      placeId: focused,
      explicitPlace: !!placeId,
      mode: state.mode === "scroll" ? "scroll" : state.mode === "3d" ? "3d" : "2d",
      workbench: null,
      planId: state.mode === "scroll" ? null : (_plansForPlace$0$id2 = (_plansForPlace$2 = plansForPlace(focused)[0]) === null || _plansForPlace$2 === void 0 ? void 0 : _plansForPlace$2.id) !== null && _plansForPlace$0$id2 !== void 0 ? _plansForPlace$0$id2 : null,
      featureId: null,
      highlightId: null,
      recordId: null,
      inspection: state.inspection === 'record' || state.inspection === 'impact' ? null : state.inspection,
      viewport: undefined,
      photoViewport: undefined,
      modelCamera: undefined,
      representation: "model",
      enlarged: false
    });
  }
  function choosePlace(id) {
    const linked = entry.candidates.some(c => c.placeId === id && c.status !== "eliminated") ? entry : entries.find(e => e.candidates.some(c => c.placeId === id && c.status !== "eliminated"));
    if (linked) chooseEntry(linked.id, id);
  }
  function exploreCandidate(id = state.placeId) {
    var _p$id;
    const p = plansForPlace(id)[0];
    navigate({
      placeId: id,
      mode: "2d",
      planId: (_p$id = p === null || p === void 0 ? void 0 : p.id) !== null && _p$id !== void 0 ? _p$id : null,
      featureId: null,
      highlightId: null,
      recordId: null,
      inspection: state.inspection === 'record' || state.inspection === 'impact' ? null : state.inspection,
      viewport: undefined,
      photoViewport: undefined,
      modelCamera: undefined,
      representation: "model",
      siteView: "plan",
      workbench: null,
      enlarged: false
    });
    setFocusNonce(n => n + 1);
  }
  function selectScrollEntry(id) {
    const e = entries.find(e => e.id === id);
    if (!e) return;
    const same = e.candidates.some(c => c.placeId === state.placeId && c.status !== "eliminated");
    navigate({
      entryId: id,
      scrollColumn: undefined,
      inspection: null,
      recordId: null,
      ...(same ? {} : {
        placeId: primaryPlace(id),
        planId: null,
        featureId: null,
        highlightId: null
      })
    });
  }
  function read(id = entry.id) {
    navigate({
      entryId: id,
      mode: "scroll",
      workbench: null,
      scrollPhoto: false,
      scroll3d: false,
      scrollColumn: undefined,
      explicitPlace: !!state.placeId,
      inspection: null,
      recordId: null,
      enlarged: false
    });
  }
  useEffect(() => {
    const context = document.modelContext;
    if (!(context !== null && context !== void 0 && context.registerTool)) return;
    const controller = new AbortController();
    try {
      void Promise.resolve(context.registerTool({
        name: "navigate_scroll_entry",
        title: "Explore a Copper Scroll entry",
        description: "Select an entry and its candidate sites.",
        inputSchema: {
          type: "object",
          properties: {
            entryId: {
              type: "string",
              enum: entries.map(e => e.id)
            }
          },
          required: ["entryId"],
          additionalProperties: false
        },
        execute: async input => {
          var _plansForPlace$0$id3, _plansForPlace$3;
          const e = entries.find(e => e.id === input.entryId);
          if (!e) throw Error("Unknown entry");
          navigate({
            entryId: e.id,
            placeId: primaryPlace(e.id),
            mode: "site",
            workbench: null,
            planId: (_plansForPlace$0$id3 = (_plansForPlace$3 = plansForPlace(primaryPlace(e.id))[0]) === null || _plansForPlace$3 === void 0 ? void 0 : _plansForPlace$3.id) !== null && _plansForPlace$0$id3 !== void 0 ? _plansForPlace$0$id3 : null,
            featureId: null
          });
          return {
            entryId: e.id,
            title: e.title
          };
        }
      }, {
        signal: controller.signal
      })).catch(() => {});
    } catch {}
    return () => controller.abort();
  }, [navigate]);
  const canBack = depth > 0 || !["2d", "3d"].includes(state.mode) || !!state.featureId || !!state.workbench;
  return /*#__PURE__*/_jsx(SiloamNavigation, {
    state: state,
    navigate: navigate,
    children: /*#__PURE__*/_jsxs("main", {
      className: "atlas-shell unified-atlas",
      "data-mode": state.mode,
      children: [/*#__PURE__*/_jsx("a", {
        className: "skip-link",
        href: "#explore-surface",
        onClick: event => {
          var _document$getElementB;
          event.preventDefault();
          (_document$getElementB = document.getElementById("explore-surface")) === null || _document$getElementB === void 0 || _document$getElementB.focus();
        },
        children: "Skip to exploration"
      }), /*#__PURE__*/_jsx(AtlasSiteNav, {
        entry: entry.id,
        active: ['scroll', 'scene'].includes(state.mode) ? 'scroll' : 'map',
        record: state.recordId,
        place: state.placeId,
        onSelect: openResult
      }), /*#__PURE__*/_jsxs("div", {
        id: "explore-surface",
        tabIndex: -1,
        className: "unified-surface",
        children: [state.workbench ? /*#__PURE__*/_jsx(Suspense, {
          fallback: /*#__PURE__*/_jsx("p", {
            children: "Opening research tools\u2026"
          }),
          children: /*#__PURE__*/_jsx(Workbench, {
            moduleId: state.workbench,
            onModule: id => navigate({
              workbench: id
            }),
            onClose: back
          })
        }) : /*#__PURE__*/_jsx(_Fragment, {
          children: /*#__PURE__*/_jsx(AtlasMap, {
            onChoose: chooseEntry,
            onBack: canBack ? back : undefined,
            representation: state.representation,
            planId: plan === null || plan === void 0 ? void 0 : plan.id,
            featureId: state.featureId,
            onFeature: id => navigate({
              featureId: id
            }),
            onPlan: id => navigate({
              planId: id,
              featureId: null
            }),
            entry: entry,
            places: places,
            entries: entries,
            focusId: state.placeId,
            focusNonce: focusNonce,
            visibleIds: visibleIds,
            mode: state.mode,
            onMode: changeMode,
            onPlace: choosePlace,
            onEntry: selectScrollEntry,
            mobileView: "map",
            onText: () => read(),
            onExploreSite: () => exploreCandidate(),
            onCamera: camera => saveSnapshot({
              camera
            }),
            restoreCamera: mapRestore.camera,
            restoreNonce: mapRestore.nonce,
            onRecord: id => inspect('record', id),
            recordId: state.recordId,
            inspection: state.inspection,
            onInspect: inspect,
            scrollPhoto: state.scrollPhoto,
            scrollColumn: state.scrollColumn,
            onScrollColumn: column => navigate({
              scrollColumn: column
            }),
            onScrollPhoto: (show, id) => navigate({
              scrollPhoto: show,
              scroll3d: false,
              entryId: id !== null && id !== void 0 ? id : entry.id
            }),
            scroll3d: state.scroll3d,
            onScroll3d: show => navigate({
              scroll3d: show,
              scrollPhoto: false
            })
          })
        }), state.inspection && /*#__PURE__*/_jsx(ContextSheet, {
          entryId: entry.id,
          entryTitle: entry.title,
          placeId: state.placeId,
          placeName: place === null || place === void 0 ? void 0 : place.shortName,
          view: state.inspection,
          record: state.recordId,
          onView: view => inspect(view),
          onRecord: key => inspect('record', key),
          onClose: () => navigate({
            inspection: null,
            recordId: null
          })
        })]
      })]
    })
  });
}

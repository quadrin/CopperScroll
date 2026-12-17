import { isSiloamReading, isSiloamSubject } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-siloam-reading.ts.js";
import planData from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-site-plans.json.js";
import atlasData from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-data.json.js";
import { entryHash, parseAtlasHash } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-navigation.ts.js";
import { isInspectionView } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-context-routes.ts.js';

// A traced plan can be shown as excavated remains or as a published reconstruction of one phase.

export const sitePlans = planData;
export const plansForPlace = id => sitePlans.filter(p => id && p.placeIds.includes(id));
export function modelHash(entryId, plan, placeId) {
  const alternate = placeId && plan.placeIds.slice(1).includes(placeId);
  return `#entry-${entryId}/site/${plan.id}/model` + (alternate ? "?place=" + encodeURIComponent(placeId) : "");
}
export const initialExplorer = {
  entryId: "21",
  placeId: "kh_qumran",
  mode: "site",
  planId: "qumran-settlement",
  featureId: null,
  siteView: "plan",
  scrollPhoto: false,
  workbench: null,
  recordId: null
};
export function archaeologyForPlace(entryId, placeId) {
  var _plansForPlace$0$id, _plansForPlace$;
  return {
    ...initialExplorer,
    entryId,
    placeId,
    mode: "site",
    planId: (_plansForPlace$0$id = (_plansForPlace$ = plansForPlace(placeId)[0]) === null || _plansForPlace$ === void 0 ? void 0 : _plansForPlace$.id) !== null && _plansForPlace$0$id !== void 0 ? _plansForPlace$0$id : null,
    featureId: null
  };
}
export function explorerHash(s) {
  var _sitePlans$find, _s$placeId;
  if (s.workbench) return `#workbench/${s.workbench}?entry=${s.entryId}`;
  const base = s.mode === "site" && s.planId ? `#entry-${s.entryId}/site/${s.planId}${s.featureId ? `/${s.featureId}` : ""}${s.siteView === "photo" ? "/photo" : s.representation ? "/" + s.representation : ""}` : entryHash(s.entryId, s.mode) + (s.mode === 'scroll' && s.scrollPhoto ? '/photo' : s.mode === 'scroll' && s.scroll3d ? '/3d' : '');
  const params = new URLSearchParams();
  const alternateModel = s.mode === "site" && s.representation === "model" && ((_sitePlans$find = sitePlans.find(p => p.id === s.planId)) === null || _sitePlans$find === void 0 ? void 0 : _sitePlans$find.placeIds.slice(1).includes((_s$placeId = s.placeId) !== null && _s$placeId !== void 0 ? _s$placeId : ""));
  if (s.explicitPlace && s.placeId && (alternateModel || ["2d", "3d", "landscape", "dossier", "ground", "scroll"].includes(s.mode) || s.inspection)) params.set('place', s.placeId);
  if (s.entryId === "49" && s.siloamReading && (s.mode === "scroll" || s.mode === "site" && s.planId === "siloam-receiver")) {
    var _sitePlans$find2;
    params.set("reading", s.siloamReading);
    if (s.siloamSubject) params.set("subject", s.siloamSubject);
    if (s.mode === "scroll" && s.featureId && (_sitePlans$find2 = sitePlans.find(p => p.id === "siloam-receiver")) !== null && _sitePlans$find2 !== void 0 && _sitePlans$find2.features.some(f => f.id === s.featureId)) params.set("feature", s.featureId);
  }
  if (s.inspection) {
    params.set('inspect', s.inspection);
    if (s.recordId) params.set('record', s.recordId);
  }
  return base + (params.size ? '?' + params.toString() : '');
}
export function explorerFromHash(hash, primaryPlace) {
  var _parsed$entryId, _parsed$mode;
  // Evidence links retain the chosen locality even when it has no source plan
  // or mapped coordinate. Reject unknown/repeated parameters and arbitrary IDs.
  if (hash.includes("?") && !hash.startsWith("#workbench")) {
    var _sitePlans$find3, _sitePlans$find4, _sitePlans$find5, _plansForPlace$0$id2, _plansForPlace$2;
    const parts = hash.split("?");
    if (parts.length !== 2) return null;
    const params = new URLSearchParams(parts[1]);
    const keys = [...params.keys()],
      placeId = params.get("place"),
      inspection = params.get('inspect'),
      record = params.get('record');
    if (!keys.length || new Set(keys).size !== keys.length || keys.some(key => !['place', 'inspect', 'record', 'reading', 'subject', 'feature'].includes(key))) return null;
    if (params.has('place') && (!placeId || !atlasData.places.some(place => place.id === placeId))) return null;
    if (params.has('inspect') && !isInspectionView(inspection)) return null;
    if (params.has('record') && (!inspection || !record)) return null;
    const parsed = explorerFromHash(parts[0], primaryPlace);
    if (!parsed) return null;
    const reading = params.get("reading"),
      subject = params.get("subject"),
      feature = params.get("feature");
    if (params.has("reading") && (!isSiloamReading(reading) || parsed.entryId !== "49" || placeId && placeId !== "jer_siloam" || !(parsed.mode === "scroll" || parsed.mode === "site" && parsed.planId === "siloam-receiver"))) return null;
    if (params.has("subject") && (!reading || !isSiloamSubject(subject))) return null;
    if (params.has("feature") && (!reading || parsed.mode !== "scroll" || !((_sitePlans$find3 = sitePlans.find(p => p.id === "siloam-receiver")) !== null && _sitePlans$find3 !== void 0 && _sitePlans$find3.features.some(f => f.id === feature)))) return null;
    // A model may have a second, explicit anchor. Keep it on reload and
    // reject unrelated entries and locations, including arbitrary source links.
    const alternateModel = parsed.mode === "site" && parsed.representation === "model" && placeId && ((_sitePlans$find4 = sitePlans.find(p => p.id === parsed.planId)) === null || _sitePlans$find4 === void 0 ? void 0 : _sitePlans$find4.placeIds.slice(1).includes(placeId)) && atlasData.entries.some(e => e.id === parsed.entryId && e.candidates.some(c => c.placeId === placeId && c.status !== "eliminated"));
    if (!reading && !inspection && !alternateModel && !["2d", "3d", "landscape", "dossier", "ground", "scroll"].includes(parsed.mode)) return null;
    if (placeId && parsed.mode === 'site' && !((_sitePlans$find5 = sitePlans.find(plan => plan.id === parsed.planId)) !== null && _sitePlans$find5 !== void 0 && _sitePlans$find5.placeIds.includes(placeId))) return null;
    return {
      ...parsed,
      ...(isSiloamReading(reading) ? {
        siloamReading: reading
      } : {}),
      ...(isSiloamSubject(subject) ? {
        siloamSubject: subject
      } : {}),
      ...(feature ? {
        featureId: feature
      } : {}),
      ...(placeId ? {
        placeId,
        explicitPlace: true,
        planId: parsed.mode === 'site' ? parsed.planId : (_plansForPlace$0$id2 = (_plansForPlace$2 = plansForPlace(placeId)[0]) === null || _plansForPlace$2 === void 0 ? void 0 : _plansForPlace$2.id) !== null && _plansForPlace$0$id2 !== void 0 ? _plansForPlace$0$id2 : null
      } : {}),
      inspection: isInspectionView(inspection) ? inspection : null,
      recordId: record
    };
  }
  const overview = hash.match(/^#entry-((?:[1-9]|[1-5]\d|60|12a))\/site$/);
  if (overview) return archaeologyForPlace(overview[1], primaryPlace(overview[1]));
  const site = hash.match(/^#entry-([\da-z]+)\/site\/([\w-]+)(?:\/([\w-]+))?(?:\/(photo|source|model|walk))?$/);
  if (site) {
    const [, entryId, planId, part, explicitView] = site;
    const views = ["photo", "source", "model", "walk"];
    if (explicitView && views.includes(part)) return null;
    const selectedView = explicitView !== null && explicitView !== void 0 ? explicitView : views.includes(part) ? part : undefined;
    if (!/^(?:[1-9]|[1-5]\d|60|12a)$/.test(entryId)) return null;
    const plan = sitePlans.find(p => p.id === planId);
    if (!plan) return null;
    const featureId = views.includes(part) ? null : part !== null && part !== void 0 ? part : null;
    if (featureId && !plan.features.some(f => f.id === featureId)) return null;
    return {
      ...initialExplorer,
      entryId,
      placeId: plan.placeIds[0],
      mode: "site",
      planId,
      featureId,
      siteView: selectedView === "photo" ? "photo" : "plan",
      representation: selectedView === "source" ? "source" : selectedView === "model" ? "model" : selectedView === "walk" ? "walk" : undefined
    };
  }
  const parsed = parseAtlasHash(hash);
  if (!parsed) return null;
  const id = (_parsed$entryId = parsed.entryId) !== null && _parsed$entryId !== void 0 ? _parsed$entryId : initialExplorer.entryId;
  if (/^#entry-(?:[1-9]|[1-5]\d|60|12a)$/.test(hash)) return archaeologyForPlace(id, primaryPlace(id));
  return {
    ...initialExplorer,
    entryId: id,
    placeId: primaryPlace(id),
    planId: null,
    mode: (_parsed$mode = parsed.mode) !== null && _parsed$mode !== void 0 ? _parsed$mode : initialExplorer.mode,
    workbench: parsed.workbench,
    scrollPhoto: /\/scroll\/photo$/.test(hash) || hash === "#scroll/photo",
    scroll3d: /\/scroll\/3d$/.test(hash) || hash === "#scroll/3d"
  };
}

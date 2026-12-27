/* atlas-explorer-model.ts */
import { isSiloamReading, isSiloamSubject } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-siloam-reading.ts.js";
import planData from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-site-plans.json.js";
import atlasData from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-data.json.js";
import { entryHash, parseAtlasHash } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-navigation.ts.js";
import { isInspectionView } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-context-routes.ts.js";
export const sitePlans = planData;
export const plansForPlace = (id) => sitePlans.filter((p) => id && p.placeIds.includes(id));
export function modelHash(entryId, plan, placeId) {
  const alternate = placeId && plan.placeIds.slice(1).includes(placeId);
  return `#entry-${entryId}/site/${plan.id}/model` + (alternate ? "?place=" + encodeURIComponent(placeId) : "");
}
export const initialExplorer = { entryId: "21", placeId: "kh_qumran", mode: "site", planId: "qumran-settlement", featureId: null, siteView: "plan", scrollPhoto: false, workbench: null, recordId: null };
export function archaeologyForPlace(entryId, placeId) {
  return { ...initialExplorer, entryId, placeId, mode: "site", planId: plansForPlace(placeId)[0]?.id ?? null, featureId: null };
}
export function explorerHash(s) {
  if (s.workbench) return `#workbench/${s.workbench}?entry=${s.entryId}`;
  const base = s.mode === "site" && s.planId ? `#entry-${s.entryId}/site/${s.planId}${s.featureId ? `/${s.featureId}` : ""}${s.siteView === "photo" ? "/photo" : s.representation ? "/" + s.representation : ""}` : entryHash(s.entryId, s.mode) + (s.mode === "scroll" && s.scrollPhoto ? "/photo" : s.mode === "scroll" && s.scroll3d ? "/3d" : "");
  const params = new URLSearchParams();
  const alternateModel = s.mode === "site" && s.representation === "model" && sitePlans.find((p) => p.id === s.planId)?.placeIds.slice(1).includes(s.placeId ?? "");
  if (s.explicitPlace && s.placeId && (alternateModel || ["2d", "3d", "landscape", "dossier", "ground", "scroll"].includes(s.mode) || s.inspection)) params.set("place", s.placeId);
  if (s.entryId === "49" && s.siloamReading && (s.mode === "scroll" || s.mode === "site" && s.planId === "siloam-receiver")) {
    params.set("reading", s.siloamReading);
    if (s.siloamSubject) params.set("subject", s.siloamSubject);
    if (s.mode === "scroll" && s.featureId && sitePlans.find((p) => p.id === "siloam-receiver")?.features.some((f) => f.id === s.featureId)) params.set("feature", s.featureId);
  }
  if (s.mode === "3d" && s.air) params.set("view", "air");
  if (s.inspection) {
    params.set("inspect", s.inspection);
    if (s.recordId) params.set("record", s.recordId);
  }
  const query = params.toString();
  return base + (query && "?" + query);
}
export function explorerFromHash(hash, primaryPlace) {
  if (hash.includes("?") && !hash.startsWith("#workbench")) {
    const parts = hash.split("?");
    if (parts.length !== 2) return null;
    const params = new URLSearchParams(parts[1]);
    const keys = [...params.keys()], placeId = params.get("place"), inspection = params.get("inspect"), record = params.get("record");
    if (!keys.length || new Set(keys).size !== keys.length || keys.some((key) => !["place", "inspect", "record", "reading", "subject", "feature", "view"].includes(key))) return null;
    if (params.has("place") && (!placeId || !atlasData.places.some((place) => place.id === placeId))) return null;
    if (params.has("inspect") && !isInspectionView(inspection)) return null;
    if (params.has("record") && (!inspection || !record)) return null;
    const parsed2 = explorerFromHash(parts[0], primaryPlace);
    if (!parsed2) return null;
    if (params.has("view") && (params.get("view") !== "air" || parsed2.mode !== "3d")) return null;
    const reading = params.get("reading"), subject = params.get("subject"), feature = params.get("feature");
    if (params.has("reading") && (!isSiloamReading(reading) || parsed2.entryId !== "49" || placeId && placeId !== "jer_siloam" || !(parsed2.mode === "scroll" || parsed2.mode === "site" && parsed2.planId === "siloam-receiver"))) return null;
    if (params.has("subject") && (!reading || !isSiloamSubject(subject))) return null;
    if (params.has("feature") && (!reading || parsed2.mode !== "scroll" || !sitePlans.find((p) => p.id === "siloam-receiver")?.features.some((f) => f.id === feature))) return null;
    const alternateModel = parsed2.mode === "site" && parsed2.representation === "model" && placeId && sitePlans.find((p) => p.id === parsed2.planId)?.placeIds.slice(1).includes(placeId) && atlasData.entries.some((e) => e.id === parsed2.entryId && e.candidates.some((c) => c.placeId === placeId && c.status !== "eliminated"));
    if (!reading && !inspection && !alternateModel && !["2d", "3d", "landscape", "dossier", "ground", "scroll"].includes(parsed2.mode)) return null;
    if (placeId && parsed2.mode === "site" && !sitePlans.find((plan) => plan.id === parsed2.planId)?.placeIds.includes(placeId)) return null;
    return { ...parsed2, ...isSiloamReading(reading) ? { siloamReading: reading } : {}, ...isSiloamSubject(subject) ? { siloamSubject: subject } : {}, ...feature ? { featureId: feature } : {}, ...params.has("view") ? { air: true } : {}, ...placeId ? { placeId, explicitPlace: true, planId: parsed2.mode === "site" ? parsed2.planId : plansForPlace(placeId)[0]?.id ?? null } : {}, inspection: isInspectionView(inspection) ? inspection : null, recordId: record };
  }
  const overview = hash.match(/^#entry-((?:[1-9]|[1-5]\d|60|12a))\/site$/);
  if (overview) return archaeologyForPlace(overview[1], primaryPlace(overview[1]));
  const site = hash.match(/^#entry-([\da-z]+)\/site\/([\w-]+)(?:\/([\w-]+))?(?:\/(photo|source|model|walk))?$/);
  if (site) {
    const [, entryId, planId, part, explicitView] = site;
    const views = ["photo", "source", "model", "walk"];
    if (explicitView && views.includes(part)) return null;
    const selectedView = explicitView ?? (views.includes(part) ? part : void 0);
    if (!/^(?:[1-9]|[1-5]\d|60|12a)$/.test(entryId)) return null;
    const plan = sitePlans.find((p) => p.id === planId);
    if (!plan) return null;
    const featureId = views.includes(part) ? null : part ?? null;
    if (featureId && !plan.features.some((f) => f.id === featureId)) return null;
    return { ...initialExplorer, entryId, placeId: plan.placeIds[0], mode: "site", planId, featureId, siteView: selectedView === "photo" ? "photo" : "plan", representation: selectedView === "source" ? "source" : selectedView === "model" ? "model" : selectedView === "walk" ? "walk" : void 0 };
  }
  const parsed = parseAtlasHash(hash);
  if (!parsed) return null;
  const id = parsed.entryId ?? initialExplorer.entryId;
  if (/^#entry-(?:[1-9]|[1-5]\d|60|12a)$/.test(hash)) return archaeologyForPlace(id, primaryPlace(id));
  return { ...initialExplorer, entryId: id, placeId: primaryPlace(id), planId: null, mode: parsed.mode ?? initialExplorer.mode, workbench: parsed.workbench, scrollPhoto: /\/scroll\/photo$/.test(hash) || hash === "#scroll/photo", scroll3d: /\/scroll\/3d$/.test(hash) || hash === "#scroll/3d" };
}

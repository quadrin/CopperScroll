/* atlas-home.tsx */
const sheets=new Map();
const surfaces={"map":["map","evidence"],"home":["home"],"film":["film"],"notes":["notes"],"workbench":["evidence","workbench"]};
function openPage(page,load){
  if(typeof askFor==="function")askFor(page==="map"&&location.hash.includes("/scroll")?"scroll":page);
  const pending=surfaces[page].map(name=>{
    if(!sheets.has(name))sheets.set(name,new Promise(done=>{
      const link=document.createElement("link");
      link.rel="stylesheet";link.href="/CopperScroll/atlas-site/assets/ui-cc5a8fc57fdb/"+name+".css";
      link.onload=link.onerror=done;document.head.append(link);
    }));
    return sheets.get(name);
  });
  return Promise.all([load(),...pending]).then(([module])=>module);
}
"use client";
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { lazy, Suspense, useEffect, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { isKBRoute } from "/CopperScroll/atlas-site/assets/ui-cc5a8fc57fdb/app/atlas-kb-model.ts.js";
import { installPageLoading } from "/CopperScroll/atlas-site/assets/ui-cc5a8fc57fdb/app/atlas-page-loading.js.js";
import { parseAtlasHash } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-navigation.ts.js";
import AtlasSiteNav, { FIELD_NOTES, PROTECTED_BUILD } from "/CopperScroll/atlas-site/assets/ui-cc5a8fc57fdb/app/atlas-site-nav.tsx.js";
import Boundary, { Reload } from "/CopperScroll/atlas-site/assets/ui-cc5a8fc57fdb/app/atlas-boundary.tsx.js";
const Atlas = lazy(() => openPage("map",()=>import("/CopperScroll/atlas-site/assets/ui-cc5a8fc57fdb/app/atlas.tsx.js")).then((module) => ({ default: module.AtlasRoute })));
const Research = lazy(() => openPage("workbench",()=>import("/CopperScroll/atlas-site/assets/atlas-B3uib6px.js")).then((module) => ({ default: module.AtlasRoute })));
const LegacyEvidence = lazy(() => import("/CopperScroll/atlas-site/assets/atlas-legacy-evidence-B5IjC4Pa.js"));
const Landing = lazy(() => openPage("home",()=>import("/CopperScroll/atlas-site/assets/ui-cc5a8fc57fdb/app/atlas-landing.tsx.js")));
const Introduction = lazy(() => PROTECTED_BUILD ? import("/CopperScroll/atlas-site/assets/atlas-introduction-C6Ge_G5b.js") : openPage("film",()=>import("/CopperScroll/atlas-site/assets/ui-cc5a8fc57fdb/app/atlas-film.tsx.js")));
const FieldNotes = lazy(() => openPage("notes",()=>import("/CopperScroll/atlas-site/assets/atlas-field-notes-C1P0cTa4.js")));
const Changelog = lazy(() => openPage("notes",()=>import("/CopperScroll/atlas-site/assets/atlas-changelog-B6iuoUOS.js")));
const isHome = (hash) => !hash || hash === "#" || hash === "#home";
function Opening({ hash, failed, children = "Opening the atlas…" }) {
  const route = parseAtlasHash(hash.startsWith("#workbench") ? hash : hash.split("?")[0]);
  const active = isHome(hash) ? "home" : hash === "#what-is-the-copper-scroll" ? "introduction" : hash === "#changelog" || hash === "#field-notes" ? "notes" : route?.mode === "scroll" || route?.mode === "scene" ? "scroll" : "map";
  return /* @__PURE__ */ jsxs("div", { className: "atlas-opening" + (active === "home" ? " on-copper" : ""), children: [
    /* @__PURE__ */ jsx(AtlasSiteNav, { entry: route?.entryId ?? "25", active, opening: true }),
    /* @__PURE__ */ jsx("main", { className: "atlas-startup", role: failed ? "alert" : void 0, "aria-live": "polite", children })
  ] });
}
export default function AtlasHome() {
  useEffect(() => {
    try {
      return installPageLoading();
    } catch {
    }
  }, []);
  useEffect(() => {
    let gone = false, stop;
    void import("/CopperScroll/atlas-site/assets/ui-cc5a8fc57fdb/app/atlas-tab-sound.js.js").then(({ mountTabSound }) => {
      if (!gone) stop = mountTabSound();
    }).catch(() => {
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  const [hash, setHash] = useState(null);
  useEffect(() => {
    const restore = () => setHash(location.hash);
    restore();
    window.addEventListener("hashchange", restore);
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("hashchange", restore);
      window.removeEventListener("popstate", restore);
    };
  }, []);
  useEffect(() => {
    if (!hash?.startsWith("#workbench/")) return;
    const { pushState, replaceState } = window.history;
    const watch = (method) => function(...args) {
      method.apply(window.history, args);
      if (!location.hash.startsWith("#workbench/")) setHash(location.hash);
    };
    window.history.pushState = watch(pushState);
    window.history.replaceState = watch(replaceState);
    return () => {
      window.history.pushState = pushState;
      window.history.replaceState = replaceState;
    };
  }, [hash]);
  useEffect(() => {
    if (hash === "#field-notes" && FIELD_NOTES !== "#field-notes") location.replace(FIELD_NOTES);
  }, [hash]);
  if (hash === null) return /* @__PURE__ */ jsx("main", { className: "atlas-startup", "aria-live": "polite", children: "Opening the atlas…" });
  return /* @__PURE__ */ jsx(Boundary, { at: hash, fallback: /* @__PURE__ */ jsx(Opening, { hash, failed: true, children: /* @__PURE__ */ jsx(Reload, { children: "This page could not load." }) }), children: /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx(Opening, { hash }), children: hash === "#what-is-the-copper-scroll" ? /* @__PURE__ */ jsx(Introduction, {}) : hash === "#field-notes" ? FIELD_NOTES === "#field-notes" ? /* @__PURE__ */ jsx(FieldNotes, {}) : /* @__PURE__ */ jsx(Opening, { hash, children: "Opening the field notes on the access-controlled site…" }) : hash === "#changelog" ? /* @__PURE__ */ jsx(Changelog, {}) : isHome(hash) ? /* @__PURE__ */ jsx(Landing, {}) : isKBRoute(hash) ? /* @__PURE__ */ jsx(LegacyEvidence, { hash }) : hash.startsWith("#workbench/") ? /* @__PURE__ */ jsx(Research, { hash }) : /* @__PURE__ */ jsx(Atlas, { hash }) }) });
}

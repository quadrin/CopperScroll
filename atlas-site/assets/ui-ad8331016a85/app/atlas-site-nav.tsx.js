/* atlas-site-nav.tsx */
"use client";
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import options from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-view-options.json.js";
import { lazy, Suspense, useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import { useSiloamNavigation } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-siloam-navigation.tsx.js";
import { entryHash } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-navigation.ts.js";
import { contextHash, inspectionLabels, isInspectionView } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-context-routes.ts.js";
import Boundary, { Reload } from "/CopperScroll/atlas-site/assets/ui-ad8331016a85/app/atlas-boundary.tsx.js";
const AtlasFinder = lazy(() => import("/CopperScroll/atlas-site/assets/ui-ad8331016a85/app/atlas-finder.tsx.js"));
const env = define_import_meta_env_default ?? {};
export const PROTECTED_BUILD = env.VITE_PROTECTED_BUILD === "1";
export const PHOTO_SITE = env.VITE_WSRP_PHOTO_SITE || "https://copper-scroll-photos.pages.dev/";
export const FIELD_NOTES = PROTECTED_BUILD ? "#field-notes" : PHOTO_SITE + "#field-notes";
export function sectionRoutes(entry, place) {
  const query = place ? "?" + new URLSearchParams({ place }).toString() : "";
  return { introduction: "#what-is-the-copper-scroll", map: entryHash(entry, "2d") + query, scroll: entryHash(entry, "scroll") + query, compare: contextHash(entry, "compare", place), notes: FIELD_NOTES };
}
const early = { search: false, menu: false };
function useSearch({ opening, front, ...props }) {
  const [open, setOpen] = useState(() => !opening && early.search);
  const show = () => {
    front();
    setOpen(true);
  };
  useEffect(() => {
    early.search = !!opening && open;
  }, [open]);
  useEffect(() => {
    const shortcut = (event) => {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey) return;
      if (event.key !== "/" && !(event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey))) return;
      if (event.target?.closest?.("input,textarea,select,[contenteditable]") || document.querySelector('dialog[open],[aria-modal="true"],[data-walking="true"]')) return;
      event.preventDefault();
      show();
    };
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  const sheet = open && /* @__PURE__ */ jsx(Boundary, { fallback: /* @__PURE__ */ jsx("p", { className: "atlas-search-failed", role: "alert", children: /* @__PURE__ */ jsx(Reload, { children: "Search could not load." }) }), children: /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: "Opening search…" }), children: /* @__PURE__ */ jsx(AtlasFinder, { ...props, onClose: () => setOpen(false) }) }) });
  return { show, sheet };
}
const Roll = () => /* @__PURE__ */ jsx("svg", { viewBox: "0 0 34 32", fill: "none", stroke: "currentColor", strokeWidth: "2.3", strokeLinecap: "round", "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { d: "M16 16a2.5 2.5 0 0 1 5 0a5 5 0 0 1-10 0a7.5 7.5 0 0 1 15 0a10 10 0 0 1-20 0A12.5 12.5 0 0 1 18.5 3.5H32" }) });
const tabs = { home: ["Menu", "10.6rem"], introduction: ["What is it?", "13.9rem"], map: ["Map", "9.4rem"], scroll: ["Scroll", "10.7rem"], notes: ["Field notes", "14.3rem"], tool: ["Research", "12.6rem"], missing: ["Menu", "10.6rem"] };
let folded = -Infinity;
let byKey = false;
if (typeof document !== "undefined") {
  document.addEventListener("keydown", () => {
    byKey = true;
  }, true);
  document.addEventListener("pointerdown", () => {
    byKey = false;
  }, true);
}
export default function AtlasSiteNav({ entry, active, record, place, onSelect, opening, missing }) {
  const siloam = useSiloamNavigation();
  const routes = sectionRoutes(entry, place), menu = useRef(null), bar = useRef(null);
  useEffect(() => {
    if (!opening && early.menu && menu.current) {
      menu.current.open = true;
      if (byKey) menu.current.querySelector("summary")?.focus({ preventScroll: true });
    }
    early.menu = false;
  }, []);
  useEffect(() => {
    if (!byKey || active === "introduction" || document.activeElement !== document.body) return;
    bar.current?.querySelector(active === "home" ? ".atlas-site-brand" : "summary")?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const close = (event) => {
      if (menu.current && !menu.current.contains(event.target)) menu.current.open = false;
    };
    const escape = (event) => {
      if (event.key === "Escape" && menu.current?.open) {
        event.preventDefault();
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const hash = typeof location === "undefined" ? "" : location.hash;
  const tool = hash === "#changelog" ? "changelog" : hash.startsWith("#workbench") ? "workbench" : new URLSearchParams(hash.split("?")[1]).get("inspect");
  const section = missing || tool && tool !== "compare" ? null : active;
  const here = (is) => is ? "page" : void 0;
  const view = tool === "workbench" ? "Feature workbench" : isInspectionView(tool) ? inspectionLabels[tool] : active === "map" ? "Map" : "Scroll";
  const title = missing ? "View unavailable · Copper Scroll Atlas" : active === "home" ? "The Copper Scroll Atlas" : active === "map" || active === "scroll" ? `${view}, entry ${entry} · Copper Scroll Atlas` : null;
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
  const limited = "limitedTools" in options && options.limitedTools === true;
  const tools = limited ? [["compare", "Compare candidates"], ["assessment", "Candidate assessment"], ["sources", "Survey evidence and sources"]] : [["graph", "Connection graph"], ["tests", "Saved tests"], ["impact", "Change impact"], ["sources", "Source catalogue"], ["names", "Names & attestations"]];
  const [label, width] = tabs[missing ? "missing" : tool && tool !== "compare" ? "tool" : active];
  const [listed, setListed] = useState(false);
  const [since] = useState(() => typeof performance === "undefined" ? Infinity : performance.now() - folded);
  const search = useSearch({ active, entry, place, onSelect, opening, front: () => {
    if (menu.current) menu.current.open = false;
    menu.current?.querySelector("summary")?.focus({ preventScroll: true });
  } });
  return /* @__PURE__ */ jsxs(
    "header",
    {
      ref: bar,
      className: "atlas-site-nav" + (active === "home" ? " landing-header" : ""),
      style: { "--tab-rem": width },
      "data-over": missing || opening && active !== "home" ? void 0 : active === "introduction" ? PROTECTED_BUILD ? void 0 : "film" : active === "home" || active === "map" ? active : void 0,
      children: [
        /* @__PURE__ */ jsxs("a", { className: "atlas-site-brand", href: "#home", "aria-label": "Copper Scroll home", children: [
          /* @__PURE__ */ jsx(Roll, {}),
          /* @__PURE__ */ jsxs("span", { children: [
            "Copper Scroll ",
            /* @__PURE__ */ jsx("span", { children: "Atlas" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("details", { ref: menu, className: "atlas-research-menu", onToggle: (event) => {
          const { open } = event.currentTarget;
          early.menu = !!opening && open;
          if (!open) setListed(false);
        }, children: [
          /* @__PURE__ */ jsxs("summary", { "aria-label": "Menu and research tools", "aria-current": tool && tool !== "compare" ? "true" : void 0, children: [
            /* @__PURE__ */ jsx("span", { children: label }),
            /* @__PURE__ */ jsx(Roll, {}),
            /* @__PURE__ */ jsx(X, { className: "atlas-menu-close", size: 30, "aria-hidden": true })
          ] }),
          /* @__PURE__ */ jsxs("div", { "data-tools": listed ? "" : void 0, onClick: (event) => {
            if (menu.current && event.target.closest("a")) {
              folded = performance.now();
              menu.current.open = false;
            }
          }, children: [
            /* @__PURE__ */ jsxs("nav", { "aria-label": "Atlas sections", children: [
              /* @__PURE__ */ jsx("a", { className: "atlas-intro-link", href: routes.introduction, title: "What is the Copper Scroll?", "aria-current": here(section === "introduction"), children: "What is it?" }),
              ["map", "scroll"].map((id) => /* @__PURE__ */ jsx("a", { href: siloam?.reading ? id === "map" ? siloam.mapHref : siloam.scrollHref : id === "scroll" && active === "home" ? entryHash("1", "scroll") : routes[id], onClick: (event) => {
                if (!siloam?.reading || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                if (id === "map") siloam.inspect();
                else siloam.read();
              }, "aria-current": here(section === id), children: id === "map" ? "Map" : "Scroll" }, id)),
              /* @__PURE__ */ jsx(
                "a",
                {
                  className: "atlas-notes-link",
                  href: routes.notes,
                  "aria-current": here(section === "notes"),
                  title: routes.notes.startsWith("#") ? void 0 : "Field notes require sign-in",
                  children: "Field notes"
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "atlas-menu-big", children: /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                className: "atlas-search-trigger",
                "aria-label": "Search entries and places",
                "aria-keyshortcuts": "/ Control+k Meta+k",
                "aria-haspopup": "dialog",
                onClick: search.show,
                children: "Search"
              }
            ) }),
            /* @__PURE__ */ jsx("button", { type: "button", className: "atlas-tools-key", "aria-expanded": listed, onClick: () => {
              setListed(true);
              requestAnimationFrame(() => menu.current?.querySelector(".atlas-menu-tools a")?.focus({ preventScroll: true }));
            }, children: "Research tools" }),
            /* @__PURE__ */ jsxs("div", { className: "atlas-menu-tools", hidden: !listed, children: [
              /* @__PURE__ */ jsx("strong", { children: "Research tools" }),
              tools.map(([view2, label2]) => /* @__PURE__ */ jsx("a", { href: contextHash(entry, view2, place, view2 === "impact" ? record : null, view2 === "names" ? "scroll" : active === "scroll" ? "scroll" : "2d"), "aria-current": here(tool === view2), children: label2 }, view2)),
              !limited && /* @__PURE__ */ jsx("a", { href: "#workbench/relationships?entry=" + entry, "aria-current": here(tool === "workbench"), children: "Feature workbench" }),
              !limited && /* @__PURE__ */ jsx("a", { href: "#changelog", "aria-current": here(tool === "changelog"), children: "Changelog" }),
              /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
                setListed(false);
                requestAnimationFrame(() => menu.current?.querySelector(".atlas-tools-key")?.focus({ preventScroll: true }));
              }, children: "Back to the menu" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("i", { className: "atlas-corner", "aria-hidden": true, "data-folding": since < 550 ? "" : void 0, style: since < 550 ? { "--since": `${-Math.round(since)}ms` } : void 0 }),
        search.sheet
      ]
    }
  );
}

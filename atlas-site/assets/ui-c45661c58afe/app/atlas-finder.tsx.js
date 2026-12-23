/* atlas-finder.tsx */
"use client";
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { defaultCandidate } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-selection.ts.js";
import { useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import { plansForPlace } from "/CopperScroll/atlas-site/assets/ui-c45661c58afe/app/atlas-explorer-model.ts.js";
import models from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-public-models.json.js";
import data from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-data.json.js";
import { entryHash } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-navigation.ts.js";
const spots = new Set(data.places.filter((p) => p.lat !== null && p.locationStatus !== "regional").map((p) => p.id));
const regions = [
  ["jericho", "Jericho & Qumran"],
  ["jerusalem", "Jerusalem"],
  ["region", "Judean hills & north"]
];
const regionNote = "Regions follow the editors’ placements and entry order. They are a model, not evidence.";
const places = data.places.map((place) => ({
  ...place,
  entries: data.entries.filter((e) => e.candidates.some((c) => c.placeId === place.id && c.status !== "eliminated"))
})).filter((p) => p.entries.length > 0).sort((a, b) => a.shortName.localeCompare(b.shortName));
const byPlace = Object.fromEntries(places.map((p) => [p.id, p]));
const locationNote = (p) => p.locationStatus === "historical" ? "Historical estimate" : p.locationStatus === "withheld" ? "Location withheld" : p.lat === null ? "Location unresolved" : p.locationStatus === "regional" ? "Shown only as an area" : "";
const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}|['’ʿ]/gu, "").trim();
export default function AtlasFinder({ active, entry, place, onSelect, onClose }) {
  const dialog = useRef(null);
  const input = useRef(null);
  const results = useRef(null);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");
  const [sites, setSites] = useState(false);
  const q = normalize(query);
  const number = q.match(/^(?:entry\s*|e|#)?(\d+a?)$/)?.[1];
  const includes = (text) => normalize(text).includes(q);
  const inRegion = (id) => region === "all" || region === id || region === "jericho" && id === "qumran";
  const allowed = models;
  const stands = (id, key) => spots.has(id) && plansForPlace(id).some((plan) => plan.id === key);
  const eligible = (id, placeId) => region !== "models" || !!allowed[id]?.some((key) => placeId ? stands(placeId, key) : !!data.entries.find((e) => e.id === id)?.candidates.some((c) => stands(c.placeId, key)));
  const matchingPlaces = places.filter((p) => (region === "models" ? p.entries.some((e) => eligible(e.id, p.id)) : inRegion(p.region)) && includes(p.name + " " + p.shortName));
  const entries = data.entries.filter((e) => {
    if (region === "models" ? !eligible(e.id) : !inRegion(e.region)) return false;
    if (number) return e.id.startsWith(number);
    return includes([e.title, e.hebrew, e.description, e.lines, ...e.candidates.flatMap((c) => [byPlace[c.placeId]?.name, byPlace[c.placeId]?.shortName])].join(" "));
  });
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    input.current?.focus();
    return () => el.close();
  }, []);
  useEffect(() => {
    results.current?.scrollTo(0, 0);
  }, [sites, q, region]);
  function dismiss() {
    dialog.current?.close();
    onClose();
  }
  function select(target) {
    dismiss();
    if (onSelect) onSelect(target);
    else window.location.assign(entryHash(target.entryId, target.mode) + (target.placeId ? "?" + new URLSearchParams({ place: target.placeId }) : ""));
  }
  const count = sites ? matchingPlaces.length : entries.length;
  const here = active === "map" || active === "scroll";
  return /* @__PURE__ */ jsx(
    "dialog",
    {
      ref: dialog,
      className: "atlas-finder",
      "aria-label": "Find an entry or place",
      onCancel: (event) => {
        event.preventDefault();
        dismiss();
      },
      onKeyDown: (event) => {
        if (event.key === "Escape") event.stopPropagation();
      },
      onClick: (event) => {
        if (event.target !== event.currentTarget) return;
        dismiss();
        document.elementFromPoint(event.clientX, event.clientY)?.closest(".atlas-site-nav a,.atlas-site-nav summary")?.dispatchEvent(new MouseEvent("click", event.nativeEvent));
      },
      children: /* @__PURE__ */ jsxs("div", { className: "finder-inner", children: [
        /* @__PURE__ */ jsxs("div", { className: "finder-input", children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              ref: input,
              "aria-label": "Search entries and places",
              placeholder: "Entry number, name or place…",
              value: query,
              onChange: (e) => setQuery(e.target.value),
              onKeyDown: (e) => {
                if (e.nativeEvent.isComposing) return;
                const first = results.current?.querySelector(":scope > button");
                if (e.key === "Enter") {
                  e.preventDefault();
                  first?.click();
                }
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  first?.focus();
                }
              }
            }
          ),
          /* @__PURE__ */ jsx("button", { className: "at-key", "aria-label": "Close search", onClick: dismiss, children: /* @__PURE__ */ jsx(X, { size: 20 }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "finder-controls", children: [
          /* @__PURE__ */ jsxs("div", { className: "at-tabs", children: [
            /* @__PURE__ */ jsxs("button", { "aria-pressed": !sites, onClick: () => setSites(false), children: [
              "Entries ",
              /* @__PURE__ */ jsx("span", { children: entries.length })
            ] }),
            /* @__PURE__ */ jsxs("button", { "aria-pressed": sites, onClick: () => {
              setSites(true);
              if (region === "unplaced") setRegion("all");
            }, children: [
              "Places ",
              /* @__PURE__ */ jsx("span", { children: matchingPlaces.length })
            ] })
          ] }),
          /* @__PURE__ */ jsxs(
            "select",
            {
              "aria-label": sites ? "Filter places by region" : "Filter by the editors’ region (a model, not evidence)",
              title: sites ? "Filter places by region" : regionNote,
              "data-filtered": region === "all" ? void 0 : "",
              value: region,
              onChange: (e) => setRegion(e.target.value),
              children: [
                /* @__PURE__ */ jsx("option", { value: "all", children: "All regions" }),
                /* @__PURE__ */ jsx("option", { value: "models", children: "With 3D views" }),
                /* @__PURE__ */ jsx("optgroup", { label: sites ? "Regions" : "Editors’ regions", children: regions.map(([id, label]) => /* @__PURE__ */ jsx("option", { value: id, children: label }, id)) }),
                !sites && /* @__PURE__ */ jsx("option", { value: "unplaced", children: "Unplaced" })
              ]
            }
          )
        ] }),
        !sites && region !== "all" && region !== "models" && /* @__PURE__ */ jsx("p", { className: "at-note finder-note", children: regionNote }),
        /* @__PURE__ */ jsxs("span", { className: "sr-only", role: "status", children: [
          count,
          " results"
        ] }),
        /* @__PURE__ */ jsxs("nav", { ref: results, "aria-label": sites ? "Place results" : "Entry results", "data-query": q ? "" : void 0, onKeyDown: (e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
          const next = buttons.indexOf(e.target) + (e.key === "ArrowUp" ? -1 : 1);
          if (next < 0) input.current?.focus();
          else buttons[next]?.focus();
        }, children: [
          sites ? matchingPlaces.map((p) => {
            const linked = p.entries.find((e) => eligible(e.id, p.id) && e.id === entry) ?? p.entries.find((e) => eligible(e.id, p.id)) ?? p.entries[0];
            const note = locationNote(p);
            return /* @__PURE__ */ jsxs("button", { className: "finder-place", "aria-current": here && p.id === place ? "true" : void 0, onClick: () => select({ entryId: linked.id, placeId: p.id, mode: "2d" }), children: [
              /* @__PURE__ */ jsx("strong", { children: p.shortName }),
              /* @__PURE__ */ jsxs("small", { children: [
                note && /* @__PURE__ */ jsx("span", { className: "finder-where", children: note }),
                " ",
                /* @__PURE__ */ jsxs("span", { className: "finder-lines", children: [
                  p.entries.length > 1 ? "Entries" : "Entry",
                  " ",
                  p.entries.map((e) => e.id).join(", ")
                ] })
              ] })
            ] }, p.id);
          }) : entries.map((e) => {
            const match = q && !number ? e.candidates.find((c) => matchingPlaces.some((p) => p.id === c.placeId)) : void 0;
            const candidate = defaultCandidate(e.candidates, region === "models" ? e.candidates.find((c) => eligible(e.id, c.placeId))?.placeId : match?.placeId ?? place);
            const target = candidate ? byPlace[candidate.placeId] : void 0;
            return /* @__PURE__ */ jsxs("button", { className: "finder-entry", "aria-current": here && e.id === entry ? "true" : void 0, onClick: () => select({ entryId: e.id, placeId: candidate?.placeId, mode: active === "map" ? "2d" : "scroll" }), children: [
              /* @__PURE__ */ jsx("span", { className: "finder-number", children: e.id }),
              /* @__PURE__ */ jsx("strong", { children: e.title }),
              /* @__PURE__ */ jsxs("small", { children: [
                /* @__PURE__ */ jsx("span", { className: "finder-lines", children: e.lines }),
                " ",
                /* @__PURE__ */ jsx("span", { className: "finder-where", children: target?.shortName ?? "Location unresolved" })
              ] })
            ] }, e.id);
          }),
          !count && /* @__PURE__ */ jsxs("div", { className: "finder-empty", children: [
            /* @__PURE__ */ jsxs("p", { children: [
              "No matching ",
              sites ? "places" : "entries",
              "."
            ] }),
            /* @__PURE__ */ jsx("button", { className: "at-link", onClick: () => {
              setQuery("");
              setRegion("all");
              input.current?.focus();
            }, children: "Clear search and filters" })
          ] })
        ] })
      ] })
    }
  );
}

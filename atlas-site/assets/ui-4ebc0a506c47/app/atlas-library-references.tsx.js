/* atlas-library-references.tsx */
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import catalogue from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-library-references.json.js";
const planReferences = catalogue.planReferences;
const placeReferences = catalogue.placeReferences;
const missing = catalogue.missingPlanReferences;
const sources = catalogue.sources;
function Work({ title }) {
  const cut = title.match(/^(.+?\d{4}(?:[-–]\d{4})?) [–-] (.+)$/);
  return cut ? /* @__PURE__ */ jsxs(Fragment, { children: [
    cut[1],
    ", ",
    /* @__PURE__ */ jsx("cite", { children: cut[2] })
  ] }) : /* @__PURE__ */ jsx("cite", { children: title });
}
export default function LibraryReferences({ planIds, placeId, compact = false }) {
  if (!catalogue.libraryUrl) return null;
  const refs = [...planIds.flatMap((id) => planReferences[id] ?? []), ...placeId ? placeReferences[placeId] ?? [] : []];
  const distinct = refs.filter((ref, index) => refs.findIndex((other) => other.sourceId === ref.sourceId && other.locator === ref.locator) === index);
  const gaps = planIds.flatMap((id) => missing[id] ? [missing[id]] : []);
  return /* @__PURE__ */ jsxs("section", { className: `library-references ${compact ? "library-references-compact" : ""}`, "aria-label": "Google Drive references", children: [
    !compact && /* @__PURE__ */ jsx("h3", { children: "Copper Scroll library references" }),
    distinct.map((ref) => /* @__PURE__ */ jsxs("p", { className: "library-reference", children: [
      /* @__PURE__ */ jsx("a", { href: `https://drive.google.com/file/d/${sources[ref.sourceId].driveId}/view`, target: "_blank", rel: "noreferrer", children: compact ? "Google Drive reference" : /* @__PURE__ */ jsx(Work, { title: sources[ref.sourceId].title }) }),
      " ",
      /* @__PURE__ */ jsx("span", { children: ref.locator })
    ] }, `${ref.sourceId}:${ref.locator}`)),
    gaps.map((gap) => /* @__PURE__ */ jsx("p", { className: "library-reference-gap", children: gap }, gap)),
    !compact && /* @__PURE__ */ jsx("p", { children: "Library copies of the cited works. Original captions, page references and source credits remain attached to the plans." }),
    /* @__PURE__ */ jsxs("nav", { "aria-label": "Copper Scroll library", children: [
      /* @__PURE__ */ jsx("a", { href: catalogue.libraryUrl, target: "_blank", rel: "noreferrer", children: "Open Copper Scroll library" }),
      !compact && catalogue.collections.map((collection) => /* @__PURE__ */ jsx("a", { href: collection.url, target: "_blank", rel: "noreferrer", children: collection.title }, collection.url))
    ] })
  ] });
}

import catalogue from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-library-references.json.js";

import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const planReferences = catalogue.planReferences;
const placeReferences = catalogue.placeReferences;
const missing = catalogue.missingPlanReferences;
const sources = catalogue.sources;
export default function LibraryReferences({
  planIds,
  placeId,
  compact = false
}) {
  var _placeReferences$plac;
  if (!catalogue.libraryUrl) return null;
  const refs = [...planIds.flatMap(id => {
    var _planReferences$id;
    return (_planReferences$id = planReferences[id]) !== null && _planReferences$id !== void 0 ? _planReferences$id : [];
  }), ...(placeId ? (_placeReferences$plac = placeReferences[placeId]) !== null && _placeReferences$plac !== void 0 ? _placeReferences$plac : [] : [])];
  const distinct = refs.filter((ref, index) => refs.findIndex(other => other.sourceId === ref.sourceId && other.locator === ref.locator) === index);
  const gaps = planIds.flatMap(id => missing[id] ? [missing[id]] : []);
  return /*#__PURE__*/_jsxs("section", {
    className: `library-references ${compact ? "library-references-compact" : ""}`,
    "aria-label": "Google Drive references",
    children: [!compact && /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx("h3", {
        children: "Copper Scroll library references"
      }), /*#__PURE__*/_jsx("p", {
        children: "Library copies of the cited works. Original captions, page references and source credits remain attached to the plans."
      })]
    }), distinct.map(ref => /*#__PURE__*/_jsxs("div", {
      className: "library-reference",
      children: [/*#__PURE__*/_jsx("a", {
        href: `https://drive.google.com/file/d/${sources[ref.sourceId].driveId}/view`,
        target: "_blank",
        rel: "noreferrer",
        children: compact ? "Google Drive reference" : sources[ref.sourceId].title
      }), /*#__PURE__*/_jsx("span", {
        children: ref.locator
      })]
    }, `${ref.sourceId}:${ref.locator}`)), gaps.map(gap => /*#__PURE__*/_jsx("p", {
      className: "library-reference-gap",
      children: gap
    }, gap)), /*#__PURE__*/_jsxs("nav", {
      "aria-label": "Copper Scroll library",
      children: [/*#__PURE__*/_jsx("a", {
        href: catalogue.libraryUrl,
        target: "_blank",
        rel: "noreferrer",
        children: "Open Copper Scroll library"
      }), !compact && catalogue.collections.map(collection => /*#__PURE__*/_jsx("a", {
        href: collection.url,
        target: "_blank",
        rel: "noreferrer",
        children: collection.title
      }, collection.url))]
    })]
  });
}

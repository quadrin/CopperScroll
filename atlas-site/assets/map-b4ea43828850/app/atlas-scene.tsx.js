"use client";

import { modelHash, plansForPlace } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-explorer-model.ts.js";
import publicModels from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-public-models.json.js";
import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
export default function SceneView({
  entry,
  placeId,
  onText
}) {
  const approved = publicModels;
  const plan = plansForPlace(placeId).find(plan => {
    var _approved$entry$id;
    return (_approved$entry$id = approved[entry.id]) === null || _approved$entry$id === void 0 ? void 0 : _approved$entry$id.includes(plan.id);
  });
  return /*#__PURE__*/_jsxs("section", {
    className: "scene-view",
    children: [/*#__PURE__*/_jsxs("h2", {
      children: ["Entry ", entry.id, " \xB7 Site view"]
    }), plan ? /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx("p", {
        children: plan.source
      }), /*#__PURE__*/_jsxs("a", {
        href: modelHash(entry.id, plan, placeId),
        children: ["Open ", plan.label]
      })]
    }) : /*#__PURE__*/_jsx("p", {
      children: "3D view unavailable for this comparison."
    }), /*#__PURE__*/_jsx("button", {
      onClick: onText,
      children: "Read entry"
    })]
  });
}

/* atlas-scene.tsx */
"use client";
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { modelHash, plansForPlace } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-explorer-model.ts.js";
import publicModels from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-public-models.json.js";
export default function SceneView({ entry, placeId, onText }) {
  const approved = publicModels;
  const plan = plansForPlace(placeId).find((plan2) => approved[entry.id]?.includes(plan2.id));
  return /* @__PURE__ */ jsxs("section", { className: "scene-view", children: [
    /* @__PURE__ */ jsxs("h2", { children: [
      "Entry ",
      entry.id,
      " · Site view"
    ] }),
    plan ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("p", { children: plan.source }),
      /* @__PURE__ */ jsxs("a", { className: "at-key-primary", href: modelHash(entry.id, plan, placeId), children: [
        "Open ",
        plan.label
      ] })
    ] }) : /* @__PURE__ */ jsx("p", { children: "3D view unavailable for this comparison." }),
    /* @__PURE__ */ jsx("button", { className: "at-key", onClick: onText, children: "Read entry" })
  ] });
}

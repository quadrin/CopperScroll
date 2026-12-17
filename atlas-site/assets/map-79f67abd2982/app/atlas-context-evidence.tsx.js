import data from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-data.json.js";
import register from "/CopperScroll/atlas-site/assets/map-79f67abd2982/data/register-v102.json.js";
import { modelHash, plansForPlace } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-explorer-model.ts.js";
import models from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-public-models.json.js";
import SurveyEvidence from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-survey-evidence.tsx.js";
import { jsx as _jsx, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
export default function ReviewedEvidence({
  entryId,
  placeId,
  view
}) {
  var _import$meta$env$BASE, _import$meta$env;
  const entry = data.entries.find(e => e.id === entryId);
  const row = register.entries.find(e => e.entry === entryId);
  const permitted = models;
  const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";
  if (!entry || !row) return /*#__PURE__*/_jsx("p", {
    children: "Entry unavailable."
  });
  return /*#__PURE__*/_jsxs("article", {
    className: "flow-evidence",
    children: [!["compare", "assessment", "sources", "dossier"].includes(view) && /*#__PURE__*/_jsxs("p", {
      children: ["The full ", view, " view is unavailable in the reviewed edition. The public comparison follows."]
    }), /*#__PURE__*/_jsx("p", {
      children: "A candidate match leaves the identity open. Register v102 scores run in this order \u2014 R (reading), P (place), F (feature), D (date). Each runs from 0 (contradiction) to 3 (strongest support). \u201Cu\u201D means unknown, distinct from zero."
    }), !row.candidates.length && /*#__PURE__*/_jsx("p", {
      children: "Location unresolved. No candidate assigned. 3D site view unavailable."
    }), row.candidates.map(c => {
      const place = data.places.find(p => p.id === c.placeId);
      const candidate = entry.candidates.find(p => p.placeId === c.placeId);
      const plans = (candidate === null || candidate === void 0 ? void 0 : candidate.status) === "eliminated" ? [] : plansForPlace(c.placeId).filter(p => {
        var _permitted$entryId;
        return (_permitted$entryId = permitted[entryId]) === null || _permitted$entryId === void 0 ? void 0 : _permitted$entryId.includes(p.id);
      });
      const status = (place === null || place === void 0 ? void 0 : place.locationStatus) === "historical" ? "Earlier Atlas estimate" : (place === null || place === void 0 ? void 0 : place.locationStatus) === "withheld" ? "Location withheld" : (place === null || place === void 0 ? void 0 : place.lat) == null ? "Location unresolved" : place.locationStatus === "regional" ? "Regional locator" : "Public anchor";
      return /*#__PURE__*/_jsxs("section", {
        children: [/*#__PURE__*/_jsxs("strong", {
          children: [place === null || place === void 0 ? void 0 : place.shortName, " ", placeId === c.placeId ? "· Selected" : ""]
        }), /*#__PURE__*/_jsxs("p", {
          children: [status, " \xB7 ", candidate === null || candidate === void 0 ? void 0 : candidate.status, " \xB7 ", c.label, " \xB7 ", c.components]
        }), (candidate === null || candidate === void 0 ? void 0 : candidate.status) !== "eliminated" && /*#__PURE__*/_jsx("a", {
          href: `#entry-${entryId}/2d?place=${c.placeId}`,
          children: placeId === c.placeId ? "Return to map" : "Select on map"
        }), plans.length ? plans.map(plan => /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("a", {
            href: modelHash(entryId, plan, c.placeId),
            children: plan.supplementary ? "Supplementary 3D comparison · " + plan.label : "3D view"
          }), /*#__PURE__*/_jsxs("details", {
            children: [/*#__PURE__*/_jsx("summary", {
              children: "Model source and limits"
            }), /*#__PURE__*/_jsx("p", {
              children: plan.source
            }), /*#__PURE__*/_jsx("p", {
              children: plan.limit
            })]
          })]
        }, plan.id)) : /*#__PURE__*/_jsx("small", {
          children: "3D unavailable"
        })]
      }, c.placeId);
    }), /*#__PURE__*/_jsxs("details", {
      children: [/*#__PURE__*/_jsx("summary", {
        children: "Entry sources"
      }), /*#__PURE__*/_jsx("p", {
        children: entry.sources
      })]
    }), /*#__PURE__*/_jsx(SurveyEvidence, {
      entryId: entryId,
      placeId: placeId !== null && placeId !== void 0 ? placeId : null
    }), /*#__PURE__*/_jsx("a", {
      href: base + "candidate-register.html",
      children: "Review the standalone register"
    })]
  });
}

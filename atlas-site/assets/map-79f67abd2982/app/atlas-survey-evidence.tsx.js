import screens from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-pair-screens.json.js";
import inventory from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-inventory-counts.json.js";
import review from "/CopperScroll/atlas-site/assets/map-79f67abd2982/data/register-v102.json.js";
import { jsxs as _jsxs, jsx as _jsx } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
export default function SurveyEvidence({
  entryId,
  placeId
}) {
  var _review$entries$find, _BASE_URL, _import$meta$env, _tags$entryId, _byEntry$entryId;
  const checks = screens;
  const pair = placeId ? checks[entryId + "|" + placeId] : undefined;
  const excluded = (_review$entries$find = review.entries.find(e => e.entry === entryId)) === null || _review$entries$find === void 0 ? void 0 : _review$entries$find.candidates.some(c => c.placeId === placeId && "decision" in c);
  const extents = review.extentAudit.polygonsByPlaceId;
  const tags = review.asiScreen.recordsExplicitlyTaggedByEntry;
  const count = placeId ? extents[placeId] : undefined;
  const base = (_BASE_URL = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _BASE_URL !== void 0 ? _BASE_URL : "/";
  const byEntry = inventory;
  const notes = review.entryNotes;
  const decisions = review.locationReview;
  return /*#__PURE__*/_jsxs("div", {
    className: "flow-survey",
    children: [/*#__PURE__*/_jsxs("h3", {
      children: ["Survey evidence \xB7 E", entryId]
    }), /*#__PURE__*/_jsxs("p", {
      children: ["Project register v102 \xB7 ", review.date, ". ", notes[entryId]]
    }), ["12", "12a", "21"].includes(entryId) && /*#__PURE__*/_jsx("p", {
      children: "Score disputed. The register reports F1 and the Atlas evidence table reports F2 for affected pairs. Both retain weak overall."
    }), /*#__PURE__*/_jsxs("p", {
      children: ["The 19 November 2026 ASI screen tagged ", (_tags$entryId = tags[entryId]) !== null && _tags$entryId !== void 0 ? _tags$entryId : 0, " of 210 descriptions for this entry. Tags may overlap and do not establish identity, date or field coverage."]
    }), /*#__PURE__*/_jsxs("a", {
      href: base + "inventory.html?entry=" + encodeURIComponent(entryId),
      children: ["Map and survey inventory for E", entryId]
    }), pair && /*#__PURE__*/_jsxs("details", {
      children: [/*#__PURE__*/_jsx("summary", {
        children: "Report checks for this candidate"
      }), excluded && /*#__PURE__*/_jsx("p", {
        children: "Excluded for this entry. Earlier checks are retained for review."
      }), Object.entries(pair).map(([source, n]) => {
        var _n$reported, _n$silent;
        return /*#__PURE__*/_jsxs("p", {
          children: [source, " \xB7 ", (_n$reported = n.reported) !== null && _n$reported !== void 0 ? _n$reported : 0, " reported \xB7 ", (_n$silent = n.silent) !== null && _n$silent !== void 0 ? _n$silent : 0, " silent"]
        }, source);
      }), /*#__PURE__*/_jsx("p", {
        children: "These counts come from feature checks in looks_asi.csv, looks_haesi.csv and looks_haesi_phase2.csv. A report can recur. A mention cannot confirm identity, and silence cannot establish absence or field coverage."
      })]
    }), /*#__PURE__*/_jsxs("details", {
      children: [/*#__PURE__*/_jsxs("summary", {
        children: ["Source records linked to E", entryId]
      }), /*#__PURE__*/_jsx("p", {
        children: "Counts include repeated observations and comparison leads. A linked record need not identify a site. Untagged records are available in the full inventory."
      }), Object.entries((_byEntry$entryId = byEntry[entryId]) !== null && _byEntry$entryId !== void 0 ? _byEntry$entryId : {}).map(([family, counts]) => /*#__PURE__*/_jsxs("p", {
        children: [/*#__PURE__*/_jsx("strong", {
          children: family
        }), /*#__PURE__*/_jsx("br", {}), Object.entries(counts).map(([label, n]) => label + " · " + n).join(", ")]
      }, family)), /*#__PURE__*/_jsx("a", {
        href: base + "inventory.html",
        children: "Browse all source families"
      })]
    }), /*#__PURE__*/_jsxs("details", {
      children: [/*#__PURE__*/_jsx("summary", {
        children: "Location review and survey limits"
      }), placeId && decisions[placeId] && /*#__PURE__*/_jsx("p", {
        children: decisions[placeId].reason
      }), /*#__PURE__*/_jsxs("p", {
        children: [count === undefined ? "No result for this selection in the 34-anchor audit sample." : count ? "The historical anchor intersects one source extent." : "The historical anchor falls outside the indexed extents.", " ", "The 17 November 2026 audit used the historical anchors and the", " ", /*#__PURE__*/_jsx("a", {
          href: "https://doi.org/10.5281/zenodo.17285091",
          children: "Villages to Empires v1.2 index"
        }), ". Its polygons do not measure field coverage."]
      })]
    }), /*#__PURE__*/_jsxs("details", {
      children: [/*#__PURE__*/_jsx("summary", {
        children: "Historical survey inventories"
      }), /*#__PURE__*/_jsx("p", {
        children: "The regional cave table lists 635 individual units and 30 clusters. Only 405 units and 14 clusters carry the exact status \u201Csurveyed\u201D. Other descriptions include qualifications and missing data. Three rows have adopted comparisons across E25 and E26. All three locations are withheld."
      }), /*#__PURE__*/_jsx("p", {
        children: "De Vaux, RB 60 (1953), pl. XX, and DJD III (1962), pp. 6\u201312: 27 legible numbered observations in the digitized layer, with varying label confidence. The later IAA comparison uses its own identifiers and uncertainty."
      }), /*#__PURE__*/_jsx("p", {
        children: "Register B01: 216 of 226 positions in the original tomb-sector join were linked. Several sectors lay outside the sample. Neither inventory establishes a scroll identification."
      })]
    })]
  });
}

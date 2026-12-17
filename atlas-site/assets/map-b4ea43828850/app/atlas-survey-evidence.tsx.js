import screens from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-pair-screens.json.js";
import { jsxs as _jsxs, jsx as _jsx } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
export default function SurveyEvidence({
  entryId,
  placeId
}) {
  const checks = screens;
  const pair = placeId ? checks[entryId + "|" + placeId] : undefined;
  return /*#__PURE__*/_jsxs("div", {
    className: "flow-survey",
    children: [/*#__PURE__*/_jsxs("h3", {
      children: ["Survey evidence \xB7 E", entryId]
    }), pair && /*#__PURE__*/_jsxs("details", {
      children: [/*#__PURE__*/_jsx("summary", {
        children: "Report checks for this candidate"
      }), Object.entries(pair).map(([source, n]) => {
        var _n$reported, _n$silent;
        return /*#__PURE__*/_jsxs("p", {
          children: [source, " \xB7 ", (_n$reported = n.reported) !== null && _n$reported !== void 0 ? _n$reported : 0, " reported \xB7 ", (_n$silent = n.silent) !== null && _n$silent !== void 0 ? _n$silent : 0, " silent"]
        }, source);
      }), /*#__PURE__*/_jsx("p", {
        children: "These counts come from feature checks in looks_asi.csv, looks_haesi.csv and looks_haesi_phase2.csv. A report can recur. A mention cannot confirm identity, and silence cannot establish absence or field coverage."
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

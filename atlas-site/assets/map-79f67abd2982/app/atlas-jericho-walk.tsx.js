
import { jsx as _jsx, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
export default function JerichoWalk({
  layer,
  onLayer,
  open,
  setOpen
}) {
  var _import$meta$env$BASE, _import$meta$env;
  const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";
  const image = base + "dossiers/trumper2018-fig22-p286.jpg";
  return /*#__PURE__*/_jsxs("details", {
    className: "jericho-walk",
    open: open,
    onToggle: event => setOpen(event.currentTarget.open),
    children: [/*#__PURE__*/_jsx("summary", {
      children: "Compare pool phases"
    }), /*#__PURE__*/_jsxs("div", {
      className: "jericho-walk-card",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "jericho-walk-phases",
        role: "group",
        "aria-label": "Pools Complex phase",
        children: [/*#__PURE__*/_jsx("button", {
          "aria-pressed": layer === "stage6",
          onClick: () => onLayer("stage6"),
          children: "Stage 6 \xB7 two pools"
        }), /*#__PURE__*/_jsx("button", {
          "aria-pressed": layer === "herodian",
          onClick: () => onLayer("herodian"),
          children: "Herodian \xB7 joined basin"
        })]
      }), /*#__PURE__*/_jsx("p", {
        children: layer === "herodian" ? "Netzer records the loss of the plaza strip and the upper northern stair when the two basins were joined. The date of the alteration at the northern channel mouth remains unknown." : "Follow the northern branch from settling tank A(B)99 toward the pool. On folded Plan 15 the paired edges give way to a single line about 2.1 m from the wall. The walk trims the final stretch of channel to that limit. The receiving opening remains unrecorded."
      }), /*#__PURE__*/_jsxs("figure", {
        children: [/*#__PURE__*/_jsxs("svg", {
          viewBox: "355 470 325 305",
          role: "img",
          "aria-label": "Stage 6 plan detail showing the northern channel. A circle marks the approximate limit of its paired edges transferred from Plan 15.",
          children: [/*#__PURE__*/_jsx("image", {
            href: image,
            width: "1039",
            height: "896"
          }), /*#__PURE__*/_jsx("circle", {
            cx: "530.8",
            cy: "669.7",
            r: "8",
            fill: "none",
            stroke: "white",
            strokeWidth: "5"
          }), /*#__PURE__*/_jsx("circle", {
            cx: "530.8",
            cy: "669.7",
            r: "8",
            fill: "none",
            stroke: "#963d1b",
            strokeWidth: "3"
          })]
        }), /*#__PURE__*/_jsx("figcaption", {
          children: "Stage 6 detail. The circle marks the approximate end of the paired edges on Plan 15, transferred to the Stage 6 drawing."
        })]
      }), /*#__PURE__*/_jsxs("p", {
        className: "jericho-walk-citations",
        children: [/*#__PURE__*/_jsx("a", {
          href: image,
          target: "_blank",
          rel: "noreferrer",
          children: "Full Stage 6 plan"
        }), " \xB7 Tr\xFCmper 2018, fig. 22 after Netzer, Plan 20 \xB7 ", /*#__PURE__*/_jsx("a", {
          href: "https://creativecommons.org/licenses/by-nc/3.0/",
          target: "_blank",
          rel: "noreferrer",
          children: "CC BY-NC 3.0"
        })]
      }), /*#__PURE__*/_jsxs("p", {
        className: "jericho-walk-citations",
        children: ["Netzer 2001, pp. 76\u201385, 99\u2013100 \xB7 ", /*#__PURE__*/_jsx("a", {
          href: "https://drive.google.com/file/d/1ozeSGXTBAoxosjkd_Gl1Rwrod3Pf7Pww/view",
          target: "_blank",
          rel: "noreferrer",
          children: "Folded Plan 15"
        })]
      })]
    })]
  });
}

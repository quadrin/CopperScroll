/* atlas-jericho-walk.tsx */
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
export default function JerichoWalk({ layer, onLayer, open, setOpen }) {
  const base = define_import_meta_env_default?.BASE_URL ?? "/";
  const image = base + "dossiers/trumper2018-fig22-p286.jpg";
  return /* @__PURE__ */ jsxs("details", { className: "jericho-walk", open, onToggle: (event) => setOpen(event.currentTarget.open), children: [
    /* @__PURE__ */ jsx("summary", { children: "Compare pool phases" }),
    /* @__PURE__ */ jsxs("div", { className: "jericho-walk-card", children: [
      /* @__PURE__ */ jsxs("div", { className: "jericho-walk-phases at-set", role: "group", "aria-label": "Pools Complex phase", children: [
        /* @__PURE__ */ jsx("button", { "aria-pressed": layer === "stage6", onClick: () => onLayer("stage6"), children: "Stage 6 · two pools" }),
        /* @__PURE__ */ jsx("button", { "aria-pressed": layer === "herodian", onClick: () => onLayer("herodian"), children: "Herodian · joined basin" })
      ] }),
      /* @__PURE__ */ jsx("p", { children: layer === "herodian" ? "Netzer records the loss of the plaza strip and the upper northern stair when the two basins were joined. The date of the alteration at the northern channel mouth remains unknown." : "Follow the northern branch from settling tank A(B)99 toward the pool. On folded Plan 15 the paired edges give way to a single line about 2.1 m from the wall. The walk trims the final stretch of channel to that limit. The receiving opening remains unrecorded." }),
      /* @__PURE__ */ jsxs("figure", { children: [
        /* @__PURE__ */ jsxs("svg", { viewBox: "355 470 325 305", role: "img", "aria-label": "Stage 6 plan detail showing the northern channel. A circle marks the approximate limit of its paired edges transferred from Plan 15.", children: [
          /* @__PURE__ */ jsx("image", { href: image, width: "1039", height: "896" }),
          /* @__PURE__ */ jsx("circle", { cx: "530.8", cy: "669.7", r: "8", fill: "none", stroke: "white", strokeWidth: "5" }),
          /* @__PURE__ */ jsx("circle", { cx: "530.8", cy: "669.7", r: "8", fill: "none", stroke: "#8a4018", strokeWidth: "3" })
        ] }),
        /* @__PURE__ */ jsx("figcaption", { children: "Stage 6 detail. The circle marks the approximate end of the paired edges on Plan 15, transferred to the Stage 6 drawing." })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "jericho-walk-citations", children: [
        /* @__PURE__ */ jsx("a", { href: image, target: "_blank", rel: "noreferrer", children: "Full Stage 6 plan" }),
        " · Trümper 2018, fig. 22 after Netzer, Plan 20 · ",
        /* @__PURE__ */ jsx("a", { href: "https://creativecommons.org/licenses/by-nc/3.0/", target: "_blank", rel: "noreferrer", children: "CC BY-NC 3.0" })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "jericho-walk-citations", children: [
        "Netzer 2001, pp. 76–85, 99–100 · ",
        /* @__PURE__ */ jsx("a", { href: "https://drive.google.com/file/d/1ozeSGXTBAoxosjkd_Gl1Rwrod3Pf7Pww/view", target: "_blank", rel: "noreferrer", children: "Folded Plan 15" })
      ] })
    ] })
  ] });
}

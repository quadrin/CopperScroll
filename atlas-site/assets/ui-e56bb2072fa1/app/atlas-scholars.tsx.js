/* atlas-scholars.tsx */
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { scholars } from "/CopperScroll/atlas-site/assets/ui-e56bb2072fa1/app/atlas-scholars-data.ts.js";
import { circleOf, spokenPlace, tally } from "/CopperScroll/atlas-site/assets/ui-e56bb2072fa1/app/atlas-scholars-model.ts.js";
export default function FourScholars({ entry, entries, onEntry }) {
  const here = entries.findIndex((e) => e.id === entry.id);
  return /* @__PURE__ */ jsxs("div", { className: "scholars", children: [
    /* @__PURE__ */ jsxs("p", { children: [
      "Where four scholars place the entries, often after reading different words. All four name the same place only for entries 20 to 23, at Qumran. A circle grows with the number of entries in its area; without a number it holds one. One with a point lies farther off, that way. The copper circle holds entry ",
      entry.id,
      "."
    ] }),
    /* @__PURE__ */ jsx("div", { className: "scholars-maps", children: scholars.map(({ id, name, year, at }) => {
      const { drawn, temple, placed, rest } = tally(at), mine = at[here];
      return /* @__PURE__ */ jsxs("figure", { children: [
        /* @__PURE__ */ jsxs("h3", { children: [
          name,
          " ",
          /* @__PURE__ */ jsx("small", { children: year })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "scholars-land", "aria-hidden": true, children: drawn.map((area) => /* @__PURE__ */ jsxs(
          "span",
          {
            className: "scholars-area",
            "data-area": area.id,
            "data-mine": circleOf(mine?.[0] ?? null) === area.id || void 0,
            "data-far": area.turn !== null || void 0,
            style: { "--x": area.left, "--y": area.top, "--root": Math.sqrt(area.count), "--turn": `${area.turn ?? 0}deg` },
            children: [
              /* @__PURE__ */ jsx("i", { children: area.count > 5 ? area.count : "" }),
              /* @__PURE__ */ jsxs("b", { children: [
                area.name,
                area.count > 1 && area.count < 6 && ` ${area.count}`,
                area.id === "jerusalem" && /* @__PURE__ */ jsxs("small", { children: [
                  temple,
                  " at or near",
                  /* @__PURE__ */ jsx("br", {}),
                  "the Temple"
                ] })
              ] })
            ]
          },
          area.id
        )) }),
        /* @__PURE__ */ jsxs("figcaption", { children: [
          /* @__PURE__ */ jsxs("p", { children: [
            /* @__PURE__ */ jsxs("strong", { children: [
              "Entry ",
              entry.id
            ] }),
            " ",
            mine && spokenPlace(mine)
          ] }),
          /* @__PURE__ */ jsxs("p", { children: [
            /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
              placed,
              " "
            ] }),
            rest
          ] })
        ] })
      ] }, id);
    }) }),
    /* @__PURE__ */ jsxs("details", { className: "at-group", children: [
      /* @__PURE__ */ jsxs("summary", { children: [
        "All ",
        entries.length,
        " entries"
      ] }),
      /* @__PURE__ */ jsx("div", { className: "scholars-table", role: "region", "aria-label": "All entries in four columns", tabIndex: 0, children: /* @__PURE__ */ jsxs("table", { children: [
        /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
          /* @__PURE__ */ jsx("th", { scope: "col", children: "Entry" }),
          scholars.map((s) => /* @__PURE__ */ jsx("th", { scope: "col", children: s.name }, s.id))
        ] }) }),
        /* @__PURE__ */ jsx("tbody", { children: entries.map((e, i) => /* @__PURE__ */ jsxs("tr", { "aria-current": i === here || void 0, children: [
          /* @__PURE__ */ jsx("th", { scope: "row", children: /* @__PURE__ */ jsx("button", { type: "button", className: "at-link", title: e.title, "aria-label": `Entry ${e.id}, ${e.title}`, onClick: () => onEntry(e.id), children: e.id }) }),
          scholars.map((s) => /* @__PURE__ */ jsx(Cell, { at: s.at[i] }, s.id))
        ] }, e.id)) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "scholars-source", children: "Drawn from the Atlas’s own notes on Allegro 1960, Milik 1960 and 1962, Pixner 1983, and Puech 2006 and 2015. They have not been checked against the printed books for these maps. Land: Mapterhorn and OpenStreetMap." })
  ] });
}
function Cell({ at }) {
  return /* @__PURE__ */ jsx("td", { "data-open": !at[0] || void 0, children: spokenPlace(at) });
}

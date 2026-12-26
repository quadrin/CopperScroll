/* atlas-entry-page.tsx */
"use client";
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { Fragment as Fragment2, useEffect, useMemo, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { EDITORS, entryPage, sharers, signed } from "/CopperScroll/atlas-site/assets/ui-9621a9400e06/app/atlas-entry-page-model.ts.js";
import { departures, plain, ReadingCard, script, Segments, Translation } from "/CopperScroll/atlas-site/assets/ui-9621a9400e06/app/atlas-text.tsx.js";
const SIGNS = [
  ["r", "[ ] restored"],
  ["c", "⟨ ⟩ supplied"],
  ["x", "{ } struck out by the editor"],
  ["d", "{{ }} cancelled on the scroll"],
  ["u", "° damaged"],
  ["s", "raised: written above the line"],
  ["n", "framed: a number in the scroll’s own signs"],
  ["o", "◦ a letter that cannot be read"]
];
const MARKED = [".page-seat", ".page-shared", ".page-atlas"].map((part) => part + " [data-lit=held]").join(", ");
const OPENED = ".page-general[data-lit=held]";
export default function EntryPage({ data, entry, english, sel, teach, onSelect, onClose, notesFor, lineWords, children }) {
  const page = useMemo(() => entryPage(data, entry.id, notesFor), [data, entry.id, notesFor]);
  const [near, setNear] = useState([]);
  const frame = useRef(null), [beyond, setBeyond] = useState({ remarks: false, notes: false });
  useEffect(() => {
    const outside = (parts) => {
      const found = [...frame.current?.querySelectorAll(parts) ?? []].map((part) => part.getBoundingClientRect());
      return found.length > 0 && found.every((r) => r.bottom < 130 || r.top > window.innerHeight - 40);
    };
    setBeyond({ remarks: outside(MARKED), notes: outside(OPENED) });
  }, [sel]);
  if (!page) return null;
  const held = !sel ? [] : sel.note ? [sel.note] : notesFor(sel.line, sel.word);
  const inside = page.lines.flatMap((l) => l.w.slice(l.from, l.to));
  const present = new Set(inside.flatMap((w) => [...w.h.map((s) => s[1]), ...w.n != null ? ["n"] : [], ...plain(w).includes("◦") ? ["o"] : []]));
  const everyone = [...EDITORS.flatMap((name) => page.seats[name]), ...page.shared, ...page.others];
  const longest = Math.max(...page.lines.map((l) => l.w.slice(l.from, l.to).reduce((sum, w) => sum + (w.n != null ? 1.5 : 0.6 + 0.42 * signed([w]).length), 0)));
  const speakers = [...new Set(everyone.filter((r) => held.includes(r.note)).map((r) => r.name)), ...[...page.project, ...page.checks].some((r) => held.includes(r.note)) ? ["the Atlas"] : []];
  const opened = page.general.filter((note) => held.includes(note)).map((note) => data.notes[note].label);
  function choose(next, from) {
    if (next.note ? sel?.note === next.note : sel?.line === next.line && sel?.word === next.word) onClose();
    else onSelect(next, from);
  }
  const preview = (notes) => ({
    onPointerEnter: (event) => {
      if (event.pointerType === "mouse") setNear(notes);
    },
    onPointerLeave: () => setNear([])
  });
  function along(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const words = [...event.currentTarget.querySelectorAll("button")], at = words.indexOf(event.target);
    const next = words[at + (event.key === "ArrowLeft" ? 1 : -1)];
    if (at < 0 || !next) return;
    event.preventDefault();
    next.focus();
  }
  function goTo(parts) {
    const first = frame.current?.querySelector(parts);
    first?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    first?.querySelector("button, summary")?.focus({ preventScroll: true });
  }
  const lineOf = (note) => data.notes[note].at[0]?.[0] ?? page.lines[0].ref;
  const lit = (note) => held.includes(note) ? "held" : near.includes(note) ? "near" : held.length ? "dim" : void 0;
  const remarkProps = (note) => ({
    ...preview([note]),
    "data-lit": lit(note),
    onClick: (event) => {
      if (window.getSelection()?.isCollapsed === false) return;
      const key = event.currentTarget.querySelector("button") ?? event.currentTarget;
      key.focus({ preventScroll: true });
      choose({ line: lineOf(note), note }, key);
    }
  });
  function opening(note, words, label, asks) {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("button", { type: "button", className: "page-opening", "aria-pressed": held.includes(note), children: /* @__PURE__ */ jsx("bdi", { lang: "he", children: words.length ? words.map((w, i) => /* @__PURE__ */ jsxs(Fragment2, { children: [
        i > 0 && " ",
        /* @__PURE__ */ jsx("span", { className: w.h.some((s) => s[1] === "u") ? "ringed" : void 0, children: w.n != null && !w.h.length ? w.n : /* @__PURE__ */ jsx(Segments, { w }) })
      ] }, i)) : label }) }),
      " ",
      asks && /* @__PURE__ */ jsxs("b", { className: "page-asks", children: [
        asks,
        ": "
      ] })
    ] });
  }
  function remark(r, i, all, speaker = r.name) {
    const same = !!r.reading && r.reading.replace(/\s+/g, " ").trim() === (r.words.length ? signed(r.words) : r.opening);
    return /* @__PURE__ */ jsxs("p", { className: r.secondHand ? "second-hand" : void 0, ...remarkProps(r.note), children: [
      speaker && (i === 0 || all[i - 1].name !== speaker) && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("strong", { className: "speaker", children: speaker }),
        " "
      ] }),
      (!i || all[i - 1].note !== r.note || all[i - 1].name !== r.name) && opening(r.note, r.words, r.opening, r.asks),
      r.reading && !same && /* @__PURE__ */ jsxs(Fragment, { children: [
        "reads ",
        /* @__PURE__ */ jsx("bdi", { className: "page-reads", ...script(r.reading), children: r.reading }),
        r.meaning ? ", " : " "
      ] }),
      r.meaning ? r.meaning + " " : same && "reads the same ",
      /* @__PURE__ */ jsx("cite", { children: r.source })
    ] }, i);
  }
  const seat = (name) => /* @__PURE__ */ jsx("section", { className: `page-seat page-${name.toLowerCase()}`, "aria-label": name, children: page.seats[name].length ? page.seats[name].map((r, i, all) => remark(r, i, all)) : /* @__PURE__ */ jsxs("p", { className: "silent", children: [
    /* @__PURE__ */ jsx("strong", { className: "speaker", children: name }),
    " ",
    sharers(page, name).length ? `with ${sharers(page, name).join(" and ")}, below the text` : "no reading of this entry noted"
  ] }) });
  const changed = page.lines.find((l) => departures[l.ref]?.words.some((i) => i >= l.from && i < l.to));
  return /* @__PURE__ */ jsxs("article", { ref: frame, className: "entry-page", "data-starts": entry.id, "aria-labelledby": "entry-page-title", children: [
    /* @__PURE__ */ jsxs("header", { children: [
      /* @__PURE__ */ jsx("span", { children: entry.lines.replace(/\s*-\s*/g, "–") }),
      /* @__PURE__ */ jsx("h2", { id: "entry-page-title", tabIndex: -1, children: entry.title }),
      /* @__PURE__ */ jsxs("span", { children: [
        "Entry ",
        /* @__PURE__ */ jsx("span", { className: "entry-number", children: entry.id })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "page-field", "data-voices": !page.others.length ? "none" : page.others.length > 4 ? "many" : void 0, children: [
      /* @__PURE__ */ jsxs("section", { className: "page-text", "aria-label": changed ? `Abegg’s text, changed at ${changed.ref}` : "Abegg’s text", children: [
        /* @__PURE__ */ jsxs("strong", { className: "speaker", children: [
          "Abegg’s text",
          changed && `, changed at ${changed.ref}`
        ] }),
        /* @__PURE__ */ jsx("div", { className: "page-he", lang: "he", dir: "rtl", style: { "--longest": longest }, onKeyDown: along, children: page.lines.map((line) => /* @__PURE__ */ jsxs("p", { children: [
          /* @__PURE__ */ jsxs("span", { className: "page-no", lang: "en", dir: "ltr", children: [
            /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Line " }),
            line.no
          ] }),
          line.w.map((w, i) => {
            if (i < line.from || i >= line.to) return null;
            const notes = notesFor(line.ref, i), chosen = sel?.line === line.ref && sel.word === i;
            const on = chosen || notes.some((note) => held.includes(note)), hint = notes.some((note) => near.includes(note));
            return /* @__PURE__ */ jsxs(Fragment2, { children: [
              i > line.from && " ",
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  "data-word": `${line.ref}#${i}`,
                  className: ["st-w", w.n != null ? "st-num" : "", w.greek ? "st-greek" : "", notes.length ? "has-note" : "", on ? "on" : hint ? "near" : ""].filter(Boolean).join(" "),
                  "aria-label": w.n != null ? `numeral ${w.n}` : plain(w),
                  "aria-pressed": on || void 0,
                  ...preview(notes),
                  onClick: (event) => choose({ line: line.ref, word: i }, event.currentTarget),
                  children: w.n != null ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    w.n,
                    w.h.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
                      " ",
                      /* @__PURE__ */ jsx(Segments, { w })
                    ] })
                  ] }) : /* @__PURE__ */ jsx(Segments, { w })
                }
              )
            ] }, i);
          })
        ] }, line.ref)) }),
        changed && /* @__PURE__ */ jsxs("p", { className: "st-small", children: [
          "Two words at ",
          changed.ref,
          " are not Abegg’s: they follow ",
          departures[changed.ref].who,
          ", “in the court of Zadok”."
        ] }),
        english && /* @__PURE__ */ jsx("p", { className: "page-en", children: /* @__PURE__ */ jsx(Translation, { tr: page.english, on: (note) => held.includes(note), onPhrase: (note, from) => choose({ line: lineOf(note), note }, from) }) }),
        /* @__PURE__ */ jsxs("div", { "aria-live": "polite", children: [
          sel && /* @__PURE__ */ jsxs(ReadingCard, { around: true, data, line: { ref: sel.line, w: lineWords[sel.line] ?? [] }, sel, notesFor, lineWords, onClose, children: [
            speakers.length > 0 && /* @__PURE__ */ jsxs("p", { className: "page-marked", "data-beyond": beyond.remarks || void 0, children: [
              "Marked on the page: remarks by ",
              speakers.join(", "),
              ". ",
              /* @__PURE__ */ jsx("button", { type: "button", className: "at-link", onClick: () => goTo(MARKED), children: "Go to the first" })
            ] }),
            opened.length > 0 && /* @__PURE__ */ jsxs("p", { className: "page-marked page-opened", "data-beyond": beyond.notes || void 0, children: [
              "Opened below the text: ",
              opened.join("; "),
              ". ",
              /* @__PURE__ */ jsx("button", { type: "button", className: "at-link", onClick: () => goTo(OPENED), children: "Go there" })
            ] })
          ] }),
          !sel && teach && /* @__PURE__ */ jsx("p", { className: "page-hint", children: "Choose a Hebrew word. Its parts appear here, and every remark about it lights up. A dotted line marks a word with remarks." })
        ] }),
        children,
        page.shared.length > 0 && /* @__PURE__ */ jsx("div", { className: "page-shared", children: page.shared.map((r, i, all) => remark(r, i, all)) }),
        page.general.map((id) => {
          const n = data.notes[id];
          return /* @__PURE__ */ jsxs("details", { className: "at-group page-general", "data-lit": lit(id), open: held.includes(id) || void 0, children: [
            /* @__PURE__ */ jsx("summary", { children: n.label }),
            (n.readings ?? []).map((r, i) => /* @__PURE__ */ jsxs("p", { className: /\bvia\b/.test(r.ref) ? "second-hand" : void 0, children: [
              /* @__PURE__ */ jsx("strong", { children: r.who }),
              " ",
              r.reading && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("bdi", { ...script(r.reading), children: r.reading }),
                r.meaning && ", "
              ] }),
              r.meaning,
              " ",
              /* @__PURE__ */ jsx("cite", { children: r.ref })
            ] }, i))
          ] }, id);
        }),
        /* @__PURE__ */ jsxs("p", { className: "page-signs", children: [
          SIGNS.filter(([kind]) => present.has(kind)).map(([, said]) => said).join(" · "),
          SIGNS.some(([kind]) => present.has(kind)) && ". ",
          "The English and the short remarks are this Atlas’s.",
          everyone.some((r) => r.secondHand) && " Italic remarks are known through another scholar."
        ] })
      ] }),
      seat("Milik"),
      seat("Puech"),
      seat("Lefkovits"),
      page.others.length > 0 && /* @__PURE__ */ jsx("section", { className: "page-seat page-others", "aria-label": "Other readers", children: [...new Set(page.others.map((r) => r.name))].map((name) => /* @__PURE__ */ jsx("div", { children: page.others.filter((r) => r.name === name).map((r, i, all) => remark(r, i, all)) }, name)) })
    ] }),
    (page.titles.length > 0 || page.project.length > 0 || page.checks.length > 0) && /* @__PURE__ */ jsxs("section", { className: "page-atlas", "aria-label": "The Atlas", children: [
      /* @__PURE__ */ jsx("strong", { className: "speaker", children: "The Atlas" }),
      /* @__PURE__ */ jsxs("div", { children: [
        page.titles.map((said) => /* @__PURE__ */ jsx("p", { children: said }, said)),
        page.project.map((r, i, all) => remark(r, i, all)),
        page.checks.map((check, i) => /* @__PURE__ */ jsxs("p", { ...remarkProps(check.note), children: [
          opening(check.note, check.words, check.opening, check.asks),
          check.said,
          " ",
          /* @__PURE__ */ jsxs("cite", { children: [
            "Image check, exploratory: ",
            check.made,
            "."
          ] })
        ] }, i)),
        page.checks.length > 0 && /* @__PURE__ */ jsxs("details", { className: "at-group page-how", children: [
          /* @__PURE__ */ jsx("summary", { children: "How the images were checked" }),
          [...new Set(page.checks.map((check) => check.how))].map((how) => /* @__PURE__ */ jsxs("p", { children: [
            how,
            "."
          ] }, how))
        ] })
      ] })
    ] })
  ] });
}

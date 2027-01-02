/* atlas-text.tsx */
"use client";
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { Fragment as Fragment2, useEffect, useMemo, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import { imageChecks, noteIndex } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-entry-page-model.ts.js";
export const departed = (ref) => `${departures[ref].words.length === 1 ? "One word at " + ref + " is" : "Two words at " + ref + " are"} not Abegg’s: ${departures[ref].how}.`;
export const departures = {
  "IX 12": { words: [0, 1], who: "Puech 2015", how: "they follow the letters on the metal, as Puech reads them, without the letter that Abegg adds to give “on the east, facing them”" },
  "IX 15": { words: [1, 2], who: "Puech 2015; Qumran-Digital (Göttingen)", how: "they follow the letters on the metal, as Puech reads them, “in the rocky ground of the limestone(?)”; Abegg has “at the outlet of the Valley”" },
  "X 8": { words: [3, 5], who: "this project", how: "the valley’s name is left unread, and “beside its(?) spring” follows an alternative that Puech lists (2015 p. 88)" },
  "X 17": { words: [0, 1], who: "Puech 2015", how: "they follow Puech’s reading, “in the court of Zadok”" },
  "XI 15": { words: [1], who: "Abegg; at XI 15 the ן follows the metal", how: "it ends in ן, as on the metal, in Milik’s drawing and in Puech; Abegg has אצלם, with the same sense, “beside them”" },
  "XII 3": { words: [0], who: "Puech 2015", how: "it follows Puech’s letters, “the burial niche(?)”; or, correcting the last letter, “the cistern”, as Abegg reads" },
  "XII 8": { words: [3, 5], who: "Puech 2015", how: "they follow Puech’s letters, “the Bezek(?)” and “the burial niche(?)”; or, correcting letters, “the cistern” twice, as Abegg reads" }
};
const research = "https://github.com/quadrin/CopperScroll/blob/main/";
let loaded = null;
let pending = null;
function loadText() {
  pending ?? (pending = import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-text.json.js").then((m) => loaded = m.default ?? m));
  return pending;
}
const segClass = { r: "st-r", u: "st-u", x: "st-x", d: "st-x", c: "st-c", s: "st-s", g: "st-g" };
const segWrap = { r: ["[", "]"], x: ["{", "}"], d: ["{{", "}}"], c: ["⟨", "⟩"] };
const sigla = {
  r: "Letters in square brackets are lost and restored by the editor.",
  u: "A circle above a letter marks it as damaged; the reading is not certain.",
  x: "Letters in braces are struck out by the editor as an engraver's error.",
  d: "Letters in double braces were cancelled on the scroll itself.",
  c: "Letters in angle brackets are supplied or corrected by the editor.",
  s: "A raised letter is written above the line on the scroll."
};
const marks = [
  ["◦", "A small circle in place of a letter marks one that cannot be read."],
  ["…", "Dots mark a gap in the text."]
];
export function script(reading) {
  if (/[\u0590-\u05FF]/.test(reading)) return /[a-z]/i.test(reading) ? { dir: "ltr" } : { lang: "he", dir: "rtl" };
  return { lang: /[\u0370-\u03FF]/.test(reading) ? "grc" : "he-Latn", dir: "ltr" };
}
export function plain(w) {
  return w.h.filter((s) => s[1] !== "x" && s[1] !== "d").map((s) => s[0]).join("");
}
export function runs(words) {
  const line = [];
  function add(text, read) {
    const last = line[line.length - 1];
    if (last && last[1] === read) last[0] += text;
    else line.push([text, read]);
  }
  for (const w of words) {
    const letters = w.h.filter((s) => s[1] !== "x" && s[1] !== "d");
    if (w.n == null && !letters.length) continue;
    if (line.length) add(" ", line[line.length - 1][1]);
    if (w.n != null) add(`${w.n}${letters.length ? " " : ""}`, true);
    for (const [text, kind] of letters) add(text, kind !== "r" && kind !== "c");
  }
  return line;
}
export function Segments({ w }) {
  return /* @__PURE__ */ jsx(Fragment, { children: w.h.map((s, i) => {
    const k = s[1];
    if (!k) return /* @__PURE__ */ jsx(Fragment2, { children: s[0] }, i);
    const wrap = segWrap[k];
    return /* @__PURE__ */ jsx("span", { className: segClass[k], children: wrap ? wrap[0] + s[0] + wrap[1] : s[0] }, i);
  }) });
}
export function Translation({ tr, on, onPhrase }) {
  return /* @__PURE__ */ jsx(Fragment, { children: tr.map((s, i) => typeof s === "string" ? /* @__PURE__ */ jsx(Fragment2, { children: s }, i) : /* @__PURE__ */ jsx("span", { role: "button", tabIndex: 0, "aria-pressed": on(s[1]) || void 0, className: on(s[1]) ? "st-nt on" : "st-nt", onClick: (event) => onPhrase(s[1], event.currentTarget), onKeyDown: (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) onPhrase(s[1], event.currentTarget);
  }, children: s[0] }, i)) });
}
export function Signs({ data }) {
  const kinds = useMemo(() => {
    const used = new Set(Object.values(data.entries).flatMap((lines) => lines.flatMap((l) => l.w.flatMap((w) => w.h.map((s) => s[1])))));
    return Object.keys(sigla).filter((k) => used.has(k));
  }, [data]);
  const sign = (k) => /* @__PURE__ */ jsx("span", { lang: "he", dir: "rtl", children: /* @__PURE__ */ jsx(Segments, { w: { h: [["א", k]] } }) });
  return /* @__PURE__ */ jsxs("details", { className: "at-group st-signs", children: [
    /* @__PURE__ */ jsxs("summary", { children: [
      "Signs in the text",
      /* @__PURE__ */ jsx("span", { className: "at-value", "aria-hidden": "true", children: kinds.map((k) => /* @__PURE__ */ jsxs(Fragment2, { children: [
        sign(k),
        " "
      ] }, k)) })
    ] }),
    /* @__PURE__ */ jsxs("dl", { children: [
      kinds.map((k) => /* @__PURE__ */ jsxs(Fragment2, { children: [
        /* @__PURE__ */ jsx("dt", { children: sign(k) }),
        /* @__PURE__ */ jsx("dd", { children: sigla[k] })
      ] }, k)),
      marks.map(([mark, meaning]) => /* @__PURE__ */ jsxs(Fragment2, { children: [
        /* @__PURE__ */ jsx("dt", { lang: "he", dir: "rtl", children: /* @__PURE__ */ jsx("span", { className: "st-w", children: mark }) }),
        /* @__PURE__ */ jsx("dd", { children: meaning })
      ] }, mark)),
      /* @__PURE__ */ jsx("dt", { children: /* @__PURE__ */ jsx("span", { className: "st-w st-num", children: "42" }) }),
      /* @__PURE__ */ jsx("dd", { children: "A framed figure is a numeral, written with signs on the scroll." }),
      /* @__PURE__ */ jsx("dt", { lang: "he", dir: "rtl", children: /* @__PURE__ */ jsx("span", { className: "st-w has-note", children: "אבג" }) }),
      /* @__PURE__ */ jsx("dd", { children: "A dotted line marks a word or phrase with a note." })
    ] })
  ] });
}
export function useScrollText() {
  const [data, setData] = useState(() => loaded);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    if (!loaded) loadText().then((d) => {
      if (live) setData(d);
    }, () => {
      if (live) setFailed(true);
    });
    return () => {
      live = false;
    };
  }, []);
  const index = useMemo(() => noteIndex(data), [data]);
  return { data, failed, ...index };
}
export default function EntryText({ entryId, onOpenScroll }) {
  const { data, failed, lineWords, notesFor } = useScrollText();
  const [sel, setSel] = useState(null);
  if (failed) return null;
  const lines = data?.entries[entryId];
  if (!data || !lines) return /* @__PURE__ */ jsx("section", { className: "scroll-text", "aria-busy": "true", children: /* @__PURE__ */ jsx("p", { className: "st-loading", children: "Loading the lines of the scroll…" }) });
  const marked = /* @__PURE__ */ new Set();
  if (sel?.note) for (const [line, words] of data.notes[sel.note]?.at ?? []) for (const i of words) marked.add(`${line}#${i}`);
  if (sel?.word !== void 0) marked.add(`${sel.line}#${sel.word}`);
  const first = lines[0].ref, last = lines[lines.length - 1].ref;
  const span = first === last ? first : first.split(" ")[0] === last.split(" ")[0] ? `${first}–${last.split(" ")[1]}` : `${first}–${last}`;
  return /* @__PURE__ */ jsxs("section", { className: "scroll-text", "aria-label": `The text of entry ${entryId}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "st-head", children: [
      /* @__PURE__ */ jsx("span", { children: span }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "at-link", onClick: onOpenScroll, children: "Read in context" })
    ] }),
    /* @__PURE__ */ jsx("ol", { className: "st-lines", children: lines.map((l) => {
      const lineNo = l.ref.split(" ")[1];
      return /* @__PURE__ */ jsxs("li", { className: sel?.line === l.ref ? "st-line active" : "st-line", children: [
        /* @__PURE__ */ jsx("span", { className: "st-no", "aria-label": `Line ${l.ref}`, children: lineNo }),
        /* @__PURE__ */ jsx("p", { className: "st-he", lang: "he", dir: "rtl", children: l.w.map((w, i) => {
          const inside = i >= l.from && i < l.to;
          const key = `${l.ref}#${i}`;
          const cls = ["st-w", w.n != null ? "st-num" : "", w.greek ? "st-greek" : "", notesFor(l.ref, i).length ? "has-note" : "", marked.has(key) ? "on" : "", inside ? "" : "outside"].filter(Boolean).join(" ");
          return /* @__PURE__ */ jsxs(Fragment2, { children: [
            i > 0 && " ",
            /* @__PURE__ */ jsx("button", { type: "button", className: cls, "aria-label": w.n != null ? `numeral ${w.n}` : plain(w), title: inside ? void 0 : "Part of the neighbouring entry", onClick: () => setSel(sel?.line === l.ref && sel.word === i ? null : { line: l.ref, word: i }), children: w.n != null ? /* @__PURE__ */ jsxs(Fragment, { children: [
              w.n,
              w.h.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
                " ",
                /* @__PURE__ */ jsx(Segments, { w })
              ] })
            ] }) : /* @__PURE__ */ jsx(Segments, { w }) })
          ] }, i);
        }) }),
        /* @__PURE__ */ jsx("p", { className: "st-en", children: /* @__PURE__ */ jsx(Translation, { tr: l.tr, on: (note) => sel?.note === note, onPhrase: (note) => setSel(sel?.note === note ? null : { line: l.ref, note }) }) }),
        sel?.line === l.ref && /* @__PURE__ */ jsx(ReadingCard, { data, line: l, sel, notesFor, lineWords, onClose: () => setSel(null) })
      ] }, l.ref);
    }) }),
    /* @__PURE__ */ jsxs("p", { className: "st-credit", children: [
      "Hebrew: M. G. Abegg Jr.’s transcription, ETCBC Dead Sea Scrolls dataset, ",
      /* @__PURE__ */ jsx("a", { href: "https://creativecommons.org/licenses/by-nc/4.0/", target: "_blank", rel: "noreferrer", children: "CC BY-NC 4.0" }),
      ".",
      lines.filter((l) => departures[l.ref]?.words.some((i) => i >= l.from && i < l.to)).map((l) => ` ${departed(l.ref)}`),
      " Translation and notes written for this project. Select a word or an underlined phrase for the editions’ readings."
    ] })
  ] });
}
export function ReadingCard({ data, line, sel, notesFor, lineWords, onClose, around, children }) {
  const w = sel.word !== void 0 ? line.w[sel.word] : null;
  const ids = sel.note ? [sel.note] : w ? notesFor(line.ref, sel.word) : [];
  const kinds = w ? Array.from(new Set(w.h.map((s) => s[1]).filter((k) => sigla[k]))) : [];
  return /* @__PURE__ */ jsxs("div", { className: "st-card", role: "region", "aria-label": "Word and readings", "aria-live": around ? void 0 : "polite", children: [
    onClose && /* @__PURE__ */ jsx("button", { type: "button", className: "st-close", "aria-label": "Close", onClick: onClose, children: /* @__PURE__ */ jsx(X, { size: 18, "aria-hidden": "true" }) }),
    w && (w.n != null ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { className: "st-card-word st-card-num", children: w.n }),
      /* @__PURE__ */ jsxs("p", { children: [
        "A numeral written with signs. In this transcription: ",
        w.ns?.split("+").join(" + "),
        " (a stroke is 1; the other signs are 10, 20 and 100)."
      ] })
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { className: "st-card-word", lang: w.greek ? "grc" : "he", dir: w.greek ? "ltr" : "rtl", children: /* @__PURE__ */ jsx(Segments, { w }) }),
      kinds.map((k) => /* @__PURE__ */ jsx("p", { className: "st-sign", children: sigla[k] }, k)),
      w.greek ? /* @__PURE__ */ jsx("p", { children: "Greek letters engraved at the end of an entry. Seven such groups stand in columns I–IV; their meaning is unknown." }) : w.m && /* @__PURE__ */ jsx("dl", { className: "st-parts", children: w.m.map((m, i) => {
        const form = m[1].replace(/_\d+$|#/g, "").trim();
        return /* @__PURE__ */ jsxs(Fragment2, { children: [
          /* @__PURE__ */ jsx("dt", { lang: "he", dir: "rtl", children: m[0] || plain(w) }),
          /* @__PURE__ */ jsxs("dd", { children: [
            form && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("span", { lang: "he", dir: "rtl", children: form }),
              " "
            ] }),
            data.gloss[m[1]] ?? ""
          ] })
        ] }, i);
      }) })
    ] })),
    children,
    ids.map((id) => {
      const n = data.notes[id];
      if (!n) return null;
      const shown = n.at.map(([ln, words]) => words.map((i) => {
        const x = lineWords[ln]?.[i];
        return x ? x.n != null ? String(x.n) : plain(x) : "";
      }).join(" ")).join(" … ");
      const other = n.at.map(([ln, words]) => departures[ln]?.words.some((i) => words.includes(i)) ? departures[ln].who : "").find(Boolean);
      const said = around ? imageChecks(n.note).rest : n.note;
      return /* @__PURE__ */ jsxs("section", { className: "st-note", children: [
        /* @__PURE__ */ jsx("h4", { children: n.label ?? id }),
        !around && /* @__PURE__ */ jsxs("ul", { className: "st-readings", children: [
          shown && /* @__PURE__ */ jsxs("li", { className: "shown", children: [
            /* @__PURE__ */ jsxs("span", { className: "who", children: [
              "Text shown ",
              /* @__PURE__ */ jsx("em", { children: other ?? "Abegg" })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "rd", lang: "he", dir: "rtl", children: shown })
          ] }),
          (n.readings ?? []).map((r, i) => /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsxs("span", { className: "who", children: [
              r.who,
              r.ref && /* @__PURE__ */ jsxs("em", { children: [
                " ",
                r.ref
              ] })
            ] }),
            r.reading && /* @__PURE__ */ jsx("span", { className: "rd", ...script(r.reading), children: r.reading }),
            r.meaning && /* @__PURE__ */ jsx("span", { className: "mn", children: r.meaning })
          ] }, i))
        ] }),
        said && /* @__PURE__ */ jsx("p", { children: said }),
        n.src && n.src.length > 0 && /* @__PURE__ */ jsxs("p", { className: "st-small", children: [
          "Research files: ",
          n.src.map((f, i) => /* @__PURE__ */ jsxs(Fragment2, { children: [
            i > 0 && ", ",
            /* @__PURE__ */ jsx("a", { href: research + f, target: "_blank", rel: "noreferrer", children: f.split("/").pop() })
          ] }, f))
        ] })
      ] }, id);
    }),
    w && !ids.length && !w.greek && /* @__PURE__ */ jsx("p", { className: "st-small", children: "The editions are not reported to differ on this word." })
  ] });
}

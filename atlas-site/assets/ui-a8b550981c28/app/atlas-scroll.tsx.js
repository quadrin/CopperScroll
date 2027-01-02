/* atlas-scroll.tsx */
"use client";
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { Fragment as Fragment2, lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import PhotoReader from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-photo.tsx.js";
import photo from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-photo-data.json.js";
import { useSiloamNavigation } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-siloam-navigation.tsx.js";
import ReaderBranches from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-reader-branches.tsx.js";
import { isPhotographHash, mappedWordsForEntry, PHOTO_COLUMN, photoTarget } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-reader-model.ts.js";
import Boundary, { Reload } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-boundary.tsx.js";
import { plain, ReadingCard, runs, Segments, Signs, Translation, useScrollText } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-text.tsx.js";
import EntryPage from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-entry-page.tsx.js";
import { ownLine } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-entry-page-model.ts.js";
import { ROMAN } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-strip-model.ts.js";
const Scroll3d = lazy(() => import("/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-scroll-3d.tsx.js"));
const transcriptionCredit = /* @__PURE__ */ jsxs(Fragment, { children: [
  "Modern Hebrew transcription by M. G. Abegg Jr. (ETCBC, ",
  /* @__PURE__ */ jsx("a", { href: "https://creativecommons.org/licenses/by-nc/4.0/", target: "_blank", rel: "noreferrer", children: "CC BY-NC 4.0" }),
  "). Twelve words are changed from it. At IX 12 two follow the letters on the metal, as Puech reads them, “at a wide place(?) by their mouth”, without the letter that Abegg adds to give “on the east, facing them”. At IX 15 two follow the letters on the metal, as Puech reads them, “in the rocky ground of the limestone(?)”, in place of “at the outlet of the Valley”. Two at X 17 follow Puech’s reading, “in the court of Zadok”. At X 8 the valley’s name is left unread, and “beside its(?) spring” follows an alternative that Puech lists. At XII 3 and XII 8 three words end in a long final letter, ך, and follow Puech’s letters: “the burial niche(?)” twice and “the Bezek(?)” once, in place of “the cistern”. At XI 15 one word ends in ן, “beside them”, as on the metal and in Milik’s drawing, not in ם; the sense is the same. At IX 6 the word “and a half” is kept, but its ו is marked as an editors’ correction of ר. Translation and notes by this project."
] });
const FACING = "(min-width: 900px), print", ENGLISH = "atlas-scroll-english";
const watchFacing = (changed) => {
  const query = window.matchMedia(FACING);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
const useFacing = () => useSyncExternalStore(watchFacing, () => window.matchMedia(FACING).matches, () => false);
function useEnglish(facing) {
  const [choice, setChoice] = useState(() => {
    try {
      const kept = sessionStorage.getItem(ENGLISH);
      return kept === null ? null : kept === "shown";
    } catch {
      return null;
    }
  });
  const shown = choice ?? facing;
  return [shown, () => {
    setChoice(!shown);
    try {
      sessionStorage.setItem(ENGLISH, shown ? "hidden" : "shown");
    } catch {
    }
  }];
}
let instructed = false;
function entryHeads(rows, carried) {
  const heads = {};
  let before = carried;
  rows.forEach((r, ri) => {
    heads[r.ref] = [];
    r.owner.forEach((id, i) => {
      const prev = i === 0 ? before : r.owner[i - 1];
      if (id && id !== prev) heads[r.ref].push({ id, continued: false, midLine: i > 0 });
      else if (id && ri === 0 && i === 0) heads[r.ref].push({ id, continued: true, midLine: false });
    });
    before = r.owner[r.owner.length - 1];
  });
  return heads;
}
let byKeyboard = false;
if (typeof window !== "undefined") for (const press of ["keydown", "pointerdown"])
  window.addEventListener(press, () => {
    byKeyboard = press === "keydown";
  }, true);
export default function ScrollView({ entry, entries, onEntry, photograph: photoOpen, onPhotograph, column: externalColumn, onColumn, onView, again, object3d, onObject3d, onInspect }) {
  const siloam = useSiloamNavigation();
  const { data, failed, lineWords, notesFor } = useScrollText();
  const [localPhoto, setPhotograph] = useState(() => typeof window !== "undefined" && isPhotographHash(window.location.hash));
  const photograph = photoOpen ?? localPhoto;
  function showPhotograph(show) {
    const target = show && data ? photoTarget(data, entry.id) : null;
    if (target && target.entryId !== entry.id && !onPhotograph) onEntry(target.entryId);
    setPhotograph(show);
    setSel(null);
    if (target) setChosen({ entry: target.entryId, col: PHOTO_COLUMN });
    if (onPhotograph) onPhotograph(show, target?.entryId ?? entry.id);
    else history.pushState(null, "", `#entry-${target?.entryId ?? entry.id}/scroll${show ? "/photo" : ""}`);
  }
  const [chosen, setChosen] = useState(null);
  const [sel, setSel] = useState(null);
  const wide = useFacing();
  const [english, toggleEnglish] = useEnglish(wide);
  const [teaching] = useState(() => !instructed);
  const [sources, setSources] = useState(false);
  const [stripFailed, setStripFailed] = useState(false);
  const body = useRef(null);
  const columnChoice = useRef(null);
  const opener = useRef(null);
  const sourcePanel = useRef(null);
  const passageOffset = useRef(0);
  const anchor = useRef(null);
  const turned = useRef(false);
  function rememberLine() {
    const pane = textPane();
    if (!body.current || !pane?.scrollTop) return;
    const frame = pane.getBoundingClientRect();
    for (const element of body.current.querySelectorAll(".scroll-entry, .scroll-row")) {
      const { top, bottom } = element.getBoundingClientRect();
      if (bottom <= frame.top + 16 || top >= frame.bottom) continue;
      anchor.current = { element, top };
      break;
    }
  }
  function keep(element, place) {
    anchor.current = { element, place, top: element.getBoundingClientRect().top, focused: element === document.activeElement };
  }
  function toggleSources() {
    const pane = textPane();
    if (pane === body.current) rememberLine();
    else if (!sources) passageOffset.current = pane?.scrollTop ?? 0;
    setSources(!sources);
  }
  useEffect(() => {
    if (!sourcePanel.current) return;
    if (!sources) {
      const pane = textPane();
      if (pane !== body.current) pane?.scrollTo({ top: passageOffset.current });
      return;
    }
    sourcePanel.current.scrollTo({ top: 0 });
    sourcePanel.current.parentElement?.scrollTo({ top: 0 });
  }, [sources]);
  const fromScroll = useRef(false);
  useEffect(() => {
    function restoreSubview() {
      setPhotograph(isPhotographHash(window.location.hash));
      setChosen(null);
      setSel(null);
    }
    window.addEventListener("hashchange", restoreSubview);
    window.addEventListener("popstate", restoreSubview);
    window.addEventListener("atlas:modechange", restoreSubview);
    return () => {
      window.removeEventListener("hashchange", restoreSubview);
      window.removeEventListener("popstate", restoreSubview);
      window.removeEventListener("atlas:modechange", restoreSubview);
    };
  }, []);
  function textPane() {
    const pane = body.current;
    return pane && window.getComputedStyle(pane).overflowY === "visible" ? pane.parentElement : pane;
  }
  function resetTextScroll() {
    const pane = textPane(), text = body.current;
    if (pane && text) pane.scrollTo({ top: pane === text ? 0 : pane.scrollTop + text.getBoundingClientRect().top - pane.getBoundingClientRect().top });
  }
  const columns = useMemo(() => {
    var _a;
    if (!data) return null;
    const rows2 = {};
    for (const [id, lines] of Object.entries(data.entries)) for (const l of lines) {
      const row2 = rows2[_a = l.ref] ?? (rows2[_a] = { ref: l.ref, no: +l.ref.split(" ")[1], w: l.w, tr: l.tr, owner: [] });
      for (let i = l.from; i < l.to; i++) row2.owner[i] = id;
    }
    return ROMAN.map((r) => Object.values(rows2).filter((x) => x.ref.split(" ")[0] === r).sort((a, b) => a.no - b.no));
  }, [data]);
  const lines3d = useMemo(() => columns && columns.map((rows2) => rows2.map((r) => ({ ref: r.ref, no: r.no, runs: runs(r.w) }))), [columns]);
  const entryCol = data?.entries[entry.id]?.[0] ? ROMAN.indexOf(data.entries[entry.id][0].ref.split(" ")[0]) : 0;
  const col = externalColumn ?? (chosen && chosen.entry === entry.id ? chosen.col : entryCol);
  const lastCol = useRef(col);
  useEffect(() => {
    if (columns) onView?.(col);
  }, [col, columns, onView]);
  const [said, setSaid] = useState("");
  const told = useRef({ id: entry.id, col });
  useEffect(() => {
    const last = told.current;
    told.current = { id: entry.id, col };
    if (last.id === entry.id && last.col === col) return;
    setSaid(!document.activeElement?.closest(".scroll-road") ? "" : last.id === entry.id ? `Column ${ROMAN[col]} is open.` : `Entry ${entry.id}, ${entry.title}, is open.`);
  }, [entry.id, entry.title, col]);
  useLayoutEffect(() => {
    if (lastCol.current === col) return;
    lastCol.current = col;
    passageOffset.current = 0;
    if (!anchor.current) resetTextScroll();
    if (!turned.current) return;
    turned.current = false;
    const chooser = columnChoice.current;
    (chooser?.offsetParent ? chooser : body.current?.querySelector(".entry-page h2, .scroll-entry"))?.focus({ preventScroll: true });
  }, [col]);
  function chooseColumn(next) {
    setChosen({ entry: entry.id, col: next });
    setSel(null);
    onColumn?.(next);
  }
  function turnTo(next) {
    turned.current = true;
    chooseColumn(next);
  }
  function select(next, from) {
    opener.current = from;
    instructed = true;
    keep(from, next?.word === void 0 ? ".entry-page .st-nt.on" : `[data-word="${next.line}#${next.word}"]`);
    setSel(next);
  }
  function closeNote() {
    if (opener.current?.isConnected) keep(opener.current);
    setSel(null);
    opener.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    const saved = anchor.current;
    if (!saved) return;
    anchor.current = null;
    const now = saved.element.isConnected ? saved.element : saved.place ? body.current?.querySelector(saved.place) : null;
    if (!now) return;
    textPane()?.scrollBy({ top: now.getBoundingClientRect().top - saved.top });
    if (now === saved.element) return;
    if (opener.current === saved.element) opener.current = now;
    if (saved.focused) (now.matches("article") ? now.querySelector("h2") : now)?.focus({ preventScroll: true });
  }, [english, sources, sel, entry.id, col]);
  function leaveNote(event) {
    if (event.key !== "Escape" || !sel || event.defaultPrevented) return;
    event.preventDefault();
    closeNote();
  }
  const view = object3d ? "object" : photograph ? "photograph" : "text";
  const lastView = useRef(view), lastAgain = useRef(again);
  useEffect(() => {
    const pane = textPane();
    const target = body.current?.querySelector(`[data-starts="${entry.id}"]`);
    const local = fromScroll.current;
    fromScroll.current = false;
    if (!pane || !target || local) return;
    const called = lastAgain.current !== again;
    lastAgain.current = again;
    if (byKeyboard && lastView.current === view && (called || document.activeElement === document.body))
      (target.querySelector("h2") ?? target).focus({ preventScroll: true });
    const top = pane.scrollTop + target.getBoundingClientRect().top - pane.getBoundingClientRect().top;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pane.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, [entry.id, col, columns, photograph, object3d, again, view]);
  useEffect(() => {
    if (lastView.current === view) return;
    lastView.current = view;
    if (!byKeyboard) return;
    let timer = 0, tries = 0;
    const carry = () => {
      if (document.activeElement && document.activeElement !== document.body) return;
      const back = document.querySelector(".reader-leave");
      if (back) back.focus({ preventScroll: true });
      else if (++tries < 80) timer = window.setTimeout(carry, 100);
    };
    carry();
    return () => clearTimeout(timer);
  }, [view]);
  useLayoutEffect(() => {
    const pane = textPane(), card = sel && body.current?.querySelector(".st-card");
    if (!pane || !card) return;
    const frame = pane.getBoundingClientRect(), note = card.getBoundingClientRect();
    const overflow = note.top + Math.min(note.height, 200, frame.height / 2) - frame.bottom;
    if (overflow > 0) pane.scrollBy({ top: overflow + 12 });
  }, [sel]);
  if (failed) return /* @__PURE__ */ jsx("div", { className: "scroll-view", children: /* @__PURE__ */ jsx("p", { className: "scroll-status", role: "alert", children: /* @__PURE__ */ jsx(Reload, { children: "The text of the scroll could not load." }) }) });
  if (!data || !columns) return /* @__PURE__ */ jsx("div", { className: "scroll-view", children: /* @__PURE__ */ jsx("p", { className: "scroll-status", role: "status", children: "Loading the text of the scroll…" }) });
  const no3d = /* @__PURE__ */ jsx("div", { className: "scroll-view", children: /* @__PURE__ */ jsxs("p", { className: "scroll-status", role: "alert", children: [
    /* @__PURE__ */ jsx(Reload, { children: "The 3D object could not load." }),
    " ",
    /* @__PURE__ */ jsx("button", { type: "button", className: "at-key", onClick: () => onObject3d?.(false), children: "Text view" })
  ] }) });
  if (object3d && lines3d) return /* @__PURE__ */ jsx(Boundary, { fallback: no3d, children: /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx("div", { className: "scroll-view", children: /* @__PURE__ */ jsx("p", { className: "scroll-status", role: "status", children: "Loading the 3D object…" }) }), children: /* @__PURE__ */ jsx(Scroll3d, { columns: lines3d, column: col, onColumn: (next) => {
    setChosen({ entry: entry.id, col: next });
    onColumn?.(next);
  }, onClose: () => onObject3d?.(false) }) }) });
  if (photograph) return /* @__PURE__ */ jsx(PhotoReader, { entryId: entry.id, onEntry: (id) => {
    onEntry(id);
    if (onPhotograph) onPhotograph(true, id);
    else history.pushState(null, "", `#entry-${id}/scroll/photo`);
  }, onText: () => {
    setChosen({ entry: entry.id, col: PHOTO_COLUMN });
    showPhotograph(false);
  }, onUnavailable: () => showPhotograph(false) });
  const rows = columns[col];
  const mapped = mappedWordsForEntry(data, entry.id);
  const hasPhotograph = col === PHOTO_COLUMN && mapped.length > 0;
  const base = define_import_meta_env_default?.BASE_URL ?? "/";
  const byId = Object.fromEntries(entries.map((e) => [e.id, e]));
  const marked = /* @__PURE__ */ new Set();
  if (sel?.note) for (const [line, words] of data.notes[sel.note]?.at ?? []) for (const i of words) marked.add(`${line}#${i}`);
  if (sel?.word !== void 0) marked.add(`${sel.line}#${sel.word}`);
  const open = new Set(!sel ? [] : sel.note ? [sel.note] : notesFor(sel.line, sel.word));
  const paged = wide && col === entryCol;
  function pick(id, from, word = false) {
    const start = ROMAN.indexOf(data.entries[id][0].ref.split(" ")[0]), to = wide ? start : col;
    setChosen({ entry: id, col: to });
    setSel(null);
    fromScroll.current = (id !== entry.id || to !== col) && (word || to === col);
    if (to === col) keep(from, `[data-starts="${id}"]`);
    onEntry(id);
  }
  const branches = col === entryCol && ["31", "49"].includes(entry.id) && /* @__PURE__ */ jsx(ReaderBranches, { entryId: entry.id, open: entry.id === "49" && siloam?.reading ? true : void 0 }, entry.id);
  function heading({ id, continued, midLine }) {
    const e = byId[id];
    if (!e) return null;
    const here = id === entry.id;
    const teach = teaching && !paged && id === (owners.has(entry.id) ? entry.id : rows[0].owner.find(Boolean));
    return /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsxs("div", { className: "scroll-head", children: [
        /* @__PURE__ */ jsx("h2", { children: /* @__PURE__ */ jsxs("button", { type: "button", "data-starts": continued ? void 0 : id, className: `scroll-entry ${here ? "selected" : ""}`, "aria-current": here ? "true" : void 0, title: continued ? `Continued from ${e.lines.split("-")[0]}` : midLine ? "Begins in the middle of this line" : void 0, onClick: (event) => pick(id, event.currentTarget), children: [
          /* @__PURE__ */ jsxs("span", { className: "reader-entry-label", children: [
            "Entry ",
            /* @__PURE__ */ jsx("span", { className: "entry-number", children: id }),
            continued && /* @__PURE__ */ jsx(Fragment, { children: " continued" })
          ] }),
          /* @__PURE__ */ jsx("span", { className: "entry-text", children: /* @__PURE__ */ jsx("strong", { children: e.title }) }),
          /* @__PURE__ */ jsx("span", { className: "reader-entry-lines", children: e.lines.replace(/\s*-\s*/g, "–") })
        ] }) }),
        teach && /* @__PURE__ */ jsx("p", { className: `reader-hint ${sel || instructed ? "read" : ""}`, children: "Select a Hebrew word for its parts and the editions’ readings. A dotted line marks a word with a note." })
      ] }),
      here && branches
    ] }, `h-${id}`);
  }
  function row(r, from = 0, to = r.w.length) {
    return /* @__PURE__ */ jsxs("div", { className: `scroll-row ${r.owner.includes(entry.id) && !paged ? "in-entry" : ""} ${sel?.line === r.ref && !paged ? "active" : ""}`, children: [
      /* @__PURE__ */ jsxs("span", { className: "scroll-no", children: [
        /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
          "Line ",
          r.ref.split(" ")[0],
          " "
        ] }),
        r.no
      ] }),
      /* @__PURE__ */ jsx("p", { className: "scroll-he", lang: "he", dir: "rtl", children: r.w.map((w, i) => {
        if (i < from || i >= to) return null;
        const key = `${r.ref}#${i}`;
        const cls = ["st-w", w.n != null ? "st-num" : "", w.greek ? "st-greek" : "", notesFor(r.ref, i).length ? "has-note" : "", marked.has(key) ? "on" : ""].filter(Boolean).join(" ");
        const mid = i > from && r.owner[i] !== r.owner[i - 1];
        return /* @__PURE__ */ jsxs(Fragment2, { children: [
          i > from && " ",
          mid && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsxs("span", { className: "scroll-mid", title: `Entry ${r.owner[i]} begins here`, children: [
              "Entry ",
              r.owner[i]
            ] }),
            " "
          ] }),
          /* @__PURE__ */ jsx("button", { type: "button", "data-word": key, className: cls, "aria-label": w.n != null ? `numeral ${w.n}` : plain(w), "aria-pressed": marked.has(key) || void 0, onClick: (event) => {
            if (sel?.line === r.ref && sel.word === i) return setSel(null);
            if (wide || r.owner[i] && r.owner[i] !== entry.id) pick(r.owner[i], event.currentTarget, true);
            select({ line: r.ref, word: i }, event.currentTarget);
          }, children: w.n != null ? /* @__PURE__ */ jsxs(Fragment, { children: [
            w.n,
            w.h.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
              " ",
              /* @__PURE__ */ jsx(Segments, { w })
            ] })
          ] }) : /* @__PURE__ */ jsx(Segments, { w }) })
        ] }, i);
      }) }),
      /* @__PURE__ */ jsx("p", { className: "scroll-en", hidden: !english, children: /* @__PURE__ */ jsx(Translation, { tr: ownLine({ ...r, from, to }).tr, on: (note) => sel?.line === r.ref && open.has(note), onPhrase: (note, phrase) => {
        if (sel?.note === note) return setSel(null);
        const owner = data.notes[note].entry || r.owner[from];
        if (wide) pick(owner, phrase, true);
        select({ line: r.ref, note }, phrase);
      } }) }),
      sel?.line === r.ref && !wide && /* @__PURE__ */ jsx(ReadingCard, { data, line: r, sel, notesFor, lineWords, onClose: closeNote })
    ] });
  }
  const owners = new Set(rows.flatMap((r) => r.owner));
  const lastRow = col > 0 ? columns[col - 1][columns[col - 1].length - 1] : void 0;
  const heads = entryHeads(rows, lastRow ? lastRow.owner[lastRow.owner.length - 1] : void 0);
  const research = onInspect && /* @__PURE__ */ jsxs("nav", { className: "reader-context-links", "aria-label": `Research for passage ${entry.id}`, children: [
    /* @__PURE__ */ jsxs("h3", { children: [
      "Research on entry ",
      entry.id
    ] }),
    /* @__PURE__ */ jsx("button", { type: "button", className: "at-link", onClick: () => onInspect("readings"), children: "Reading alternatives" }),
    /* @__PURE__ */ jsx("button", { type: "button", className: "at-link", onClick: () => onInspect("names"), children: "Names & attestations" }),
    /* @__PURE__ */ jsx("button", { type: "button", className: "at-link", onClick: () => onInspect("sources"), children: "Passage sources" }),
    /* @__PURE__ */ jsx("button", { type: "button", className: "at-link", onClick: () => onInspect("compare"), children: "View proposed locations" })
  ] });
  return /* @__PURE__ */ jsxs("div", { className: `scroll-view reading-desk ${english ? "with-english" : ""} ${sources ? "with-sources" : ""} ${paged ? "with-page" : ""}`, children: [
    /* @__PURE__ */ jsx("p", { className: "sr-only", role: "status", children: said }),
    /* @__PURE__ */ jsxs("header", { className: "scroll-heading reader-bar", "aria-label": "Scroll reader tools", children: [
      /* @__PURE__ */ jsxs("div", { className: "reader-columns", children: [
        /* @__PURE__ */ jsx("button", { type: "button", className: "reader-step", "aria-label": "Previous column", title: col > 0 ? `Column ${ROMAN[col - 1]}` : void 0, "aria-disabled": col === 0, onClick: () => {
          if (col > 0) chooseColumn(col - 1);
        }, children: /* @__PURE__ */ jsx(ChevronLeft, { size: 20, "aria-hidden": "true" }) }),
        /* @__PURE__ */ jsxs("span", { className: "reader-column", children: [
          /* @__PURE__ */ jsx("select", { ref: columnChoice, className: "reader-column-choice", "aria-label": "Select scroll column", value: col, onChange: (event) => chooseColumn(+event.target.value), children: columns.map((_, i) => /* @__PURE__ */ jsxs("option", { value: i, children: [
            "Column ",
            ROMAN[i]
          ] }, i)) }),
          /* @__PURE__ */ jsxs("span", { "aria-hidden": "true", children: [
            /* @__PURE__ */ jsx("span", { className: "reader-action-wide", children: "Column " }),
            ROMAN[col]
          ] }),
          /* @__PURE__ */ jsx(ChevronDown, { size: 16, "aria-hidden": "true" })
        ] }),
        /* @__PURE__ */ jsx("button", { type: "button", className: "reader-step", "aria-label": "Next column", title: col < ROMAN.length - 1 ? `Column ${ROMAN[col + 1]}` : void 0, "aria-disabled": col === ROMAN.length - 1, onClick: () => {
          if (col < ROMAN.length - 1) chooseColumn(col + 1);
        }, children: /* @__PURE__ */ jsx(ChevronRight, { size: 20, "aria-hidden": "true" }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "reader-head-actions", children: [
        /* @__PURE__ */ jsx("button", { type: "button", className: "reader-toggle", "aria-pressed": english, "aria-label": "English translation", onClick: () => {
          rememberLine();
          toggleEnglish();
        }, children: "English" }),
        /* @__PURE__ */ jsxs("button", { type: "button", className: "reader-toggle", "aria-expanded": sources, "aria-label": "Image & sources", "aria-controls": "reader-image-sources", onClick: toggleSources, children: [
          /* @__PURE__ */ jsx("span", { className: "reader-action-wide", children: "Image & sources" }),
          /* @__PURE__ */ jsx("span", { className: "reader-action-short", children: "Sources" })
        ] }),
        onObject3d && /* @__PURE__ */ jsxs("button", { type: "button", className: "reader-leave", "aria-label": "3D object", onClick: () => onObject3d(true), children: [
          /* @__PURE__ */ jsx("span", { className: "reader-action-wide", children: "3D object" }),
          /* @__PURE__ */ jsx("span", { className: "reader-action-short", children: "3D" }),
          /* @__PURE__ */ jsx(ArrowRight, { size: 16, "aria-hidden": "true" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "reader-desk-body", children: [
      /* @__PURE__ */ jsxs("aside", { ref: sourcePanel, id: "reader-image-sources", className: "reader-desk-image", hidden: !sources, "aria-label": "Original image and coverage", children: [
        /* @__PURE__ */ jsx("p", { className: "reader-transcription-source", children: "3Q15 · Edition-based transcription in modern Hebrew type." }),
        !hasPhotograph && research,
        hasPhotograph ? /* @__PURE__ */ jsxs("section", { className: "reader-desk-photograph", children: [
          /* @__PURE__ */ jsx("figure", { children: stripFailed ? /* @__PURE__ */ jsxs("p", { role: "alert", children: [
            "The image could not load. ",
            /* @__PURE__ */ jsx("button", { type: "button", className: "at-key", onClick: () => setStripFailed(false), children: "Retry" })
          ] }) : /* @__PURE__ */ jsx("svg", { viewBox: `0 0 ${photo.width} ${photo.height}`, role: "img", "aria-label": "Original curved copper strip 13 in the Jordan Museum; engraved Hebrew with corrosion and changing surface light.", children: /* @__PURE__ */ jsx("image", { href: `${base}${photo.image}`, width: photo.width, height: photo.height, onError: () => setStripFailed(true) }) }) }),
          /* @__PURE__ */ jsx("h3", { children: "Original photograph, strip 13" }),
          /* @__PURE__ */ jsxs("p", { children: [
            "Column VII · eight mapped words in VII 7–11. Entry ",
            entry.id,
            " has ",
            mapped.length,
            " mapped ",
            mapped.length === 1 ? "word" : "words",
            ". The remaining surface is unaligned."
          ] }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "at-key", onClick: () => showPhotograph(true), children: "Inspect the words · zoom and pan" }),
          /* @__PURE__ */ jsxs("p", { className: "at-note", children: [
            /* @__PURE__ */ jsxs("a", { href: photo.source, target: "_blank", rel: "noreferrer", children: [
              photo.author,
              ", 2020"
            ] }),
            " · ",
            /* @__PURE__ */ jsx("a", { href: photo.licenseUrl, target: "_blank", rel: "noreferrer", children: photo.license })
          ] })
        ] }) : /* @__PURE__ */ jsxs("section", { className: "reader-desk-coverage", children: [
          /* @__PURE__ */ jsx("h3", { children: "The text is available. Its image alignment is pending." }),
          /* @__PURE__ */ jsxs("p", { children: [
            col === PHOTO_COLUMN ? `Entry ${entry.id} has no mapped words on the available strip 13 photograph.` : `Column ${ROMAN[col]} has no aligned photograph in this reader.`,
            " The full twelve-column transcription and word apparatus remain available."
          ] }),
          /* @__PURE__ */ jsx("p", { children: "The photographed example contains eight mapped words from entries 29–31 in column VII. Opening it also selects the corresponding entry." }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "at-key", onClick: () => showPhotograph(true), children: "Open photographed example · entry 30" })
        ] }),
        hasPhotograph && research,
        /* @__PURE__ */ jsxs("details", { className: "at-group reader-desk-source-types", children: [
          /* @__PURE__ */ jsx("summary", { children: "Image sources & limits" }),
          /* @__PURE__ */ jsxs("dl", { children: [
            /* @__PURE__ */ jsx("dt", { children: "Original" }),
            /* @__PURE__ */ jsx("dd", { children: "The surviving metal photographed in the museum. This is the default image." }),
            /* @__PURE__ */ jsx("dt", { children: "Radiograph" }),
            /* @__PURE__ */ jsx("dd", { children: "A separately acquired X-ray image, used to inform dashed tracing strokes." }),
            /* @__PURE__ */ jsx("dt", { children: "Facsimile" }),
            /* @__PURE__ */ jsx("dd", { children: "A copy of the scroll’s surface. It can clarify shapes but is a different object." })
          ] }),
          /* @__PURE__ */ jsx("p", { children: "Puech 2006, vol. II: p. 385, pl. CCCXLVI (radiograph); p. 413, pl. CCCLXXII (facsimile). The copyrighted plates are cited, not displayed." })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "scroll-body", ref: body, onKeyDown: leaveNote, children: /* @__PURE__ */ jsxs("div", { className: "copper-sheet", children: [
        rows.map((r) => {
          const from = paged ? r.owner.indexOf(entry.id) : -1, to = r.owner.lastIndexOf(entry.id) + 1;
          if (from < 0) return /* @__PURE__ */ jsxs(Fragment2, { children: [
            heads[r.ref].map(heading),
            row(r)
          ] }, r.ref);
          return /* @__PURE__ */ jsxs(Fragment2, { children: [
            from > 0 && row(r, 0, from),
            r === rows.find((x) => x.owner.includes(entry.id)) && /* @__PURE__ */ jsx(
              EntryPage,
              {
                data,
                entry,
                english,
                sel,
                teach: teaching && !instructed,
                onSelect: select,
                onClose: closeNote,
                notesFor,
                lineWords,
                children: branches
              },
              entry.id
            ),
            to < r.w.length && /* @__PURE__ */ jsxs(Fragment, { children: [
              heads[r.ref].filter((h) => h.id !== entry.id).map(heading),
              row(r, to)
            ] })
          ] }, r.ref);
        }),
        /* @__PURE__ */ jsxs("footer", { className: "reader-foot", children: [
          /* @__PURE__ */ jsxs("div", { className: "reader-turn", children: [
            col > 0 && /* @__PURE__ */ jsxs("button", { type: "button", className: "at-key", onClick: () => turnTo(col - 1), children: [
              /* @__PURE__ */ jsx(ChevronLeft, { size: 16, "aria-hidden": "true" }),
              "Column ",
              ROMAN[col - 1]
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "reader-column-count", children: [
              col + 1,
              " of ",
              columns.length
            ] }),
            col < ROMAN.length - 1 && /* @__PURE__ */ jsxs("button", { type: "button", className: "at-key", onClick: () => turnTo(col + 1), children: [
              "Column ",
              ROMAN[col + 1],
              /* @__PURE__ */ jsx(ChevronRight, { size: 16, "aria-hidden": "true" })
            ] })
          ] }),
          /* @__PURE__ */ jsx(Signs, { data }),
          /* @__PURE__ */ jsx("p", { className: "reader-credit-line", children: transcriptionCredit })
        ] })
      ] }) })
    ] })
  ] });
}

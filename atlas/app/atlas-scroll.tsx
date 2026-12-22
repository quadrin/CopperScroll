"use client";

import { Fragment, lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import PhotoReader from "./atlas-photo";
import photo from "./atlas-photo-data.json";
import {useSiloamNavigation} from "./atlas-siloam-navigation";
import ReaderBranches from "./atlas-reader-branches";
import { isPhotographHash, mappedWordsForEntry, PHOTO_COLUMN, photoTarget } from "./atlas-reader-model";
import "./atlas-reader.css";
import type { Entry, Place } from "./atlas-types";
import Boundary, { Reload } from "./atlas-boundary";
import { plain, ReadingCard, runs, Segments, Signs, Translation, useScrollText, type Selection, type TrSeg, type Word } from "./atlas-text";
import type { Line3d } from "./atlas-scroll-3d";
import type { ContextEvidenceView } from "./atlas-context-evidence";

const Scroll3d = lazy(() => import("./atlas-scroll-3d"));

// The whole scroll, column by column, one line to a row. With the translation
// shown, the line numbers are a spine: the Hebrew runs left from it, the
// English right.
// A word's reading stands in the margin beside its line, or under it.

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const transcriptionCredit = <>Modern Hebrew transcription by M. G. Abegg Jr. (ETCBC, <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noreferrer">CC BY-NC 4.0</a>). Translation and notes by this project.</>;
type Row = { ref: string; no: number; w: Word[]; tr: TrSeg[]; owner: string[] };
type Props = { onInspect?: (view: ContextEvidenceView, record?: string) => void; entry: Entry; entries: Entry[]; places: Record<string, Place>; onEntry: (id: string) => void; photograph?: boolean; column?: number; onColumn?: (column: number) => void; onPhotograph?: (show: boolean, id?: string) => void; object3d?: boolean; onObject3d?: (show: boolean) => void };
type Head = { id: string; continued: boolean; midLine: boolean };

// Wide windows open with the translation beside the text; narrow ones keep the
// text compact. The reader's own choice wins and lasts for the session.
const FACING = "(min-width: 900px)", ENGLISH = "atlas-scroll-english";
const watchFacing = (changed: () => void) => {
  const query = window.matchMedia(FACING);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
function useEnglish(): [boolean, () => void] {
  const facing = useSyncExternalStore(watchFacing, () => window.matchMedia(FACING).matches, () => false);
  const [choice, setChoice] = useState<boolean | null>(() => {
    try { const kept = sessionStorage.getItem(ENGLISH); return kept === null ? null : kept === "shown"; } catch { return null; }
  });
  const shown = choice ?? facing;
  return [shown, () => {
    setChoice(!shown);
    try { sessionStorage.setItem(ENGLISH, shown ? "hidden" : "shown"); } catch {} // Private windows may refuse storage.
  }];
}
// Readers are told what a word does until they have opened one. A line of the
// instruction already on the page stays, so that the text does not jump.
let instructed = false;

// Where each entry begins in a column: at a line start, in mid-line, or carried
// over from the previous column.
function entryHeads(rows: Row[], carried: string | undefined) {
  const heads: Record<string, Head[]> = {};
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

export default function ScrollView({ entry, entries, onEntry, photograph: photoOpen, onPhotograph, column: externalColumn, onColumn, object3d, onObject3d, onInspect }: Props) {
  const siloam=useSiloamNavigation();
  const { data, failed, lineWords, notesFor } = useScrollText();
  const [localPhoto, setPhotograph] = useState(() => typeof window !== "undefined" && isPhotographHash(window.location.hash));
  const photograph = photoOpen ?? localPhoto;
  function showPhotograph(show: boolean) {
    const target = show && data ? photoTarget(data, entry.id) : null;
    // The page's own handler takes the entry along, in one step of the history.
    if (target && target.entryId !== entry.id && !onPhotograph) onEntry(target.entryId);
    setPhotograph(show);
    setSel(null);
    if (target) setChosen({ entry: target.entryId, col: PHOTO_COLUMN });
    if(onPhotograph)onPhotograph(show,target?.entryId ?? entry.id);
    else history.pushState(null, "", `#entry-${target?.entryId ?? entry.id}/scroll${show ? "/photo" : ""}`);
  }
  // A column chosen on the strip holds until another entry is selected.
  const [chosen, setChosen] = useState<{ entry: string; col: number } | null>(null);
  const [sel, setSel] = useState<Selection>(null);
  const [english, toggleEnglish] = useEnglish();
  const [teaching] = useState(() => !instructed);
  const [sources, setSources] = useState(false);
  const [stripFailed, setStripFailed] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const columnChoice = useRef<HTMLSelectElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const sourcePanel = useRef<HTMLElement>(null);
  const passageOffset = useRef(0);
  const anchor = useRef<{ element: HTMLElement; top: number } | null>(null);

  // A translation can double the height of all the preceding lines on a phone.
  // Keep the first visible line or heading in place as the text reflows.
  function rememberLine() {
    const pane = textPane();
    if (!body.current || !pane?.scrollTop) return;
    const frame = pane.getBoundingClientRect();
    for (const element of body.current.querySelectorAll<HTMLElement>(".scroll-entry, .scroll-row")) {
      const { top, bottom } = element.getBoundingClientRect();
      if (bottom <= frame.top + 16 || top >= frame.bottom) continue;
      anchor.current = { element, top };
      break;
    }
  }
  useLayoutEffect(() => {
    const saved = anchor.current;
    if (!saved) return;
    anchor.current = null;
    textPane()?.scrollBy({ top: saved.element.getBoundingClientRect().top - saved.top });
  }, [english, sources]);
  function toggleSources() {
    // On narrow screens the source panel shares the passage's scroll container.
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
    // Revealing sources above the text on phones must bring them into view;
    // otherwise browser scroll anchoring can keep the passage over the panel.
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
  function resetTextScroll() { textPane()?.scrollTo({ top: 0 }); }

  const columns = useMemo(() => {
    if (!data) return null;
    const rows: Record<string, Row> = {};
    for (const [id, lines] of Object.entries(data.entries)) for (const l of lines) {
      const row = rows[l.ref] ??= { ref: l.ref, no: +l.ref.split(" ")[1], w: l.w, tr: l.tr, owner: [] };
      for (let i = l.from; i < l.to; i++) row.owner[i] = id;
    }
    return ROMAN.map(r => Object.values(rows).filter(x => x.ref.split(" ")[0] === r).sort((a, b) => a.no - b.no));
  }, [data]);

  const lines3d = useMemo<Line3d[][] | null>(() => columns && columns.map(rows => rows.map(r => ({ ref: r.ref, no: r.no, runs: runs(r.w) }))), [columns]);

  const entryCol = data?.entries[entry.id]?.[0] ? ROMAN.indexOf(data.entries[entry.id][0].ref.split(" ")[0]) : 0;
  const col = externalColumn ?? (chosen && chosen.entry === entry.id ? chosen.col : entryCol);
  function chooseColumn(next: number) {
    setChosen({ entry: entry.id, col: next });
    setSel(null);
    passageOffset.current = 0;
    resetTextScroll();
    onColumn?.(next);
  }
  // From the foot of one column to the head of the next: focus goes there too.
  function turnTo(next: number) {
    chooseColumn(next);
    columnChoice.current?.focus({ preventScroll: true });
  }
  function select(next: Selection, from: HTMLElement) {
    opener.current = from;
    instructed = true;
    setSel(next);
  }
  function closeNote() {
    setSel(null);
    opener.current?.focus({ preventScroll: true });
  }
  function leaveNote(event: ReactKeyboardEvent) {
    if (event.key !== "Escape" || !sel || event.defaultPrevented) return;
    event.preventDefault();
    closeNote();
  }

  // Bring the selected entry into view when it changes, here or in the register.
  // Only the text pane scrolls; the atlas frame around it stays put.
  useEffect(() => {
    const pane = textPane();
    const target = body.current?.querySelector<HTMLElement>(`[data-starts="${entry.id}"]`);
    const local = fromScroll.current;
    fromScroll.current = false;
    if (!pane || !target || local) return;
    const top = pane.scrollTop + target.getBoundingClientRect().top - pane.getBoundingClientRect().top;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pane.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, [entry.id, col, columns, photograph, object3d]);

  // The key that was pressed leaves with its view. For a reader on the keyboard
  // the focus goes to the key that leads back, once the new view stands.
  const byKeyboard = useRef(false);
  useEffect(() => {
    const note = (event: Event) => { byKeyboard.current = event.type === "keydown"; };
    window.addEventListener("keydown", note, true);
    window.addEventListener("pointerdown", note, true);
    return () => { window.removeEventListener("keydown", note, true); window.removeEventListener("pointerdown", note, true); };
  }, []);
  const view = object3d ? "object" : photograph ? "photograph" : "text";
  const lastView = useRef(view);
  useEffect(() => {
    if (lastView.current === view) return;
    lastView.current = view;
    if (!byKeyboard.current) return;
    let timer = 0, tries = 0;
    const carry = () => {
      if (document.activeElement && document.activeElement !== document.body) return;
      const back = document.querySelector<HTMLElement>(".reader-leave");
      if (back) back.focus({ preventScroll: true });
      else if (++tries < 80) timer = window.setTimeout(carry, 100);
    };
    carry();
    return () => clearTimeout(timer);
  }, [view]);

  // A word near the bottom of the page can open a long note below the fold. In
  // the margin the note is raised to fit, so the text stays where it is. Under
  // the line, the page moves just enough to show the note's first lines.
  useLayoutEffect(() => {
    if (!sel) return;
    function show(opening: boolean) {
      const pane = textPane();
      const card = body.current?.querySelector<HTMLElement>(".scroll-row.active .st-card");
      if (!pane || !card) return;
      card.style.removeProperty("--raise");
      const frame = pane.getBoundingClientRect(), note = card.getBoundingClientRect();
      if (window.getComputedStyle(card).position === "absolute") {
        const raise = Math.min(note.bottom + 20 - frame.bottom, note.top - frame.top - 12);
        if (raise > 0) card.style.setProperty("--raise", `${Math.round(raise)}px`);
      } else if (opening) {
        const overflow = note.top + Math.min(note.height, 200, frame.height / 2) - frame.bottom;
        if (overflow > 0) pane.scrollBy({ top: overflow + 12 });
      }
    }
    show(true);
    const refit = () => show(false);
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, [sel, english, sources]);

  if (failed) return <div className="scroll-view"><p className="scroll-status" role="alert"><Reload>The text of the scroll could not load.</Reload></p></div>;
  if (!data || !columns) return <div className="scroll-view"><p className="scroll-status" role="status">Loading the text of the scroll…</p></div>;
  const no3d = <div className="scroll-view"><p className="scroll-status" role="alert"><Reload>The 3D object could not load.</Reload> <button type="button" className="at-key" onClick={() => onObject3d?.(false)}>Text view</button></p></div>;
  if (object3d && lines3d) return <Boundary fallback={no3d}><Suspense fallback={<div className="scroll-view"><p className="scroll-status" role="status">Loading the 3D object…</p></div>}><Scroll3d columns={lines3d} column={col} onColumn={next => { setChosen({ entry: entry.id, col: next }); onColumn?.(next); }} onClose={() => onObject3d?.(false)}/></Suspense></Boundary>;
  if (photograph) return <PhotoReader entryId={entry.id} onEntry={id => { onEntry(id); if(onPhotograph)onPhotograph(true,id);else history.pushState(null, "", `#entry-${id}/scroll/photo`); }} onText={() => { setChosen({ entry: entry.id, col: PHOTO_COLUMN }); showPhotograph(false); }} onUnavailable={() => showPhotograph(false)}/>;

  const rows = columns[col];
  const mapped = mappedWordsForEntry(data, entry.id);
  const hasPhotograph = col === PHOTO_COLUMN && mapped.length > 0;
  const base = import.meta.env?.BASE_URL ?? "/";
  const byId = Object.fromEntries(entries.map(e => [e.id, e]));
  const marked = new Set<string>();
  if (sel?.note) for (const [line, words] of data.notes[sel.note]?.at ?? []) for (const i of words) marked.add(`${line}#${i}`);
  if (sel?.word !== undefined) marked.add(`${sel.line}#${sel.word}`);
  // The note a selected word opens also belongs to a phrase in the translation.
  const open = new Set(!sel ? [] : sel.note ? [sel.note] : notesFor(sel.line, sel.word!));

  function pick(id: string) {
    // An entry can start in the previous column. Stay on the line that was picked.
    setChosen({ entry: id, col });
    setSel(null);
    fromScroll.current = id !== entry.id;
    onEntry(id);
  }
  function heading({ id, continued, midLine }: Head) {
    const e = byId[id]; if (!e) return null;
    const here = id === entry.id;
    const teach = teaching && id === (owners.has(entry.id) ? entry.id : rows[0].owner.find(Boolean));
    return <Fragment key={`h-${id}`}>
      <div className="scroll-head">
        <h2><button type="button" data-starts={continued ? undefined : id} className={`scroll-entry ${here ? "selected" : ""}`} aria-current={here ? "true" : undefined} title={continued ? `Continued from ${e.lines.split("-")[0]}` : midLine ? "Begins in the middle of this line" : undefined} onClick={() => pick(id)}>
          <span className="reader-entry-label">Entry <span className="entry-number">{id}</span>{continued && <> continued</>}</span>
          <span className="entry-text"><strong>{e.title}</strong></span>
          <span className="reader-entry-lines">{e.lines.replace(/\s*-\s*/g, "–")}</span>
        </button></h2>
        {teach && <p className={`reader-hint ${sel || instructed ? "read" : ""}`}>Select a Hebrew word for its parts and the editions’ readings. A dotted line marks a word with a note.</p>}
      </div>
      {here && col === entryCol && ["31", "49"].includes(id) && <ReaderBranches key={id} entryId={id} open={id === "49" && siloam?.reading ? true : undefined}/>}
    </Fragment>;
  }

  const owners = new Set(rows.flatMap(r => r.owner));
  const lastRow = col > 0 ? columns[col - 1][columns[col - 1].length - 1] : undefined;
  const heads = entryHeads(rows, lastRow ? lastRow.owner[lastRow.owner.length - 1] : undefined);
  const research = onInspect && <nav className="reader-context-links" aria-label={`Research for passage ${entry.id}`}>
    <h3>Research on entry {entry.id}</h3>
    <button type="button" className="at-link" onClick={() => onInspect("readings")}>Reading alternatives</button>
    <button type="button" className="at-link" onClick={() => onInspect("names")}>Names &amp; attestations</button>
    <button type="button" className="at-link" onClick={() => onInspect("sources")}>Passage sources</button>
    <button type="button" className="at-link" onClick={() => onInspect("compare")}>View proposed locations</button>
  </nav>;
  return <div className={`scroll-view reading-desk ${english ? "with-english" : ""} ${sources ? "with-sources" : ""}`}>
    <header className="scroll-heading reader-bar" aria-label="Scroll reader tools">
      <div className="reader-columns">
        <button type="button" className="reader-step" aria-label="Previous column" title={col > 0 ? `Column ${ROMAN[col - 1]}` : undefined} aria-disabled={col === 0} onClick={() => { if (col > 0) chooseColumn(col - 1); }}><ChevronLeft size={20} aria-hidden="true"/></button>
        <span className="reader-column">
          <select ref={columnChoice} className="reader-column-choice" aria-label="Select scroll column" value={col} onChange={event => chooseColumn(+event.target.value)}>
            {columns.map((_, i) => <option key={i} value={i}>Column {ROMAN[i]}</option>)}
          </select>
          <span aria-hidden="true"><span className="reader-action-wide">Column </span>{ROMAN[col]}</span>
          <ChevronDown size={16} aria-hidden="true"/>
        </span>
        <button type="button" className="reader-step" aria-label="Next column" title={col < ROMAN.length - 1 ? `Column ${ROMAN[col + 1]}` : undefined} aria-disabled={col === ROMAN.length - 1} onClick={() => { if (col < ROMAN.length - 1) chooseColumn(col + 1); }}><ChevronRight size={20} aria-hidden="true"/></button>
      </div>
      <div className="reader-head-actions">
        <button type="button" className="reader-toggle" aria-pressed={english} aria-label="English translation" onClick={() => { rememberLine(); toggleEnglish(); }}>English</button>
        <button type="button" className="reader-toggle" aria-expanded={sources} aria-label="Image & sources" aria-controls="reader-image-sources" onClick={toggleSources}>
          <span className="reader-action-wide">Image &amp; sources</span><span className="reader-action-short">Sources</span>
        </button>
        {onObject3d && <button type="button" className="reader-leave" aria-label="3D object" onClick={() => onObject3d(true)}>
          <span className="reader-action-wide">3D object</span><span className="reader-action-short">3D</span><ArrowRight size={16} aria-hidden="true"/>
        </button>}
      </div>
    </header>
    <div className="reader-desk-body">
      <aside ref={sourcePanel} id="reader-image-sources" className="reader-desk-image" hidden={!sources} aria-label="Original image and coverage">
        <p className="reader-transcription-source">3Q15 · Edition-based transcription in modern Hebrew type. Select a word for its parts and readings.</p>
        {/* Lead with what exists: the photograph for entries 29–31, the research links for the rest. */}
        {!hasPhotograph && research}
        {hasPhotograph ? <section className="reader-desk-photograph">
          <figure>{stripFailed ? <p role="alert">The image could not load. <button type="button" className="at-key" onClick={() => setStripFailed(false)}>Retry</button></p> : <svg viewBox={`0 0 ${photo.width} ${photo.height}`} role="img" aria-label="Original curved copper strip 13 in the Jordan Museum; engraved Hebrew with corrosion and changing surface light."><image href={`${base}${photo.image}`} width={photo.width} height={photo.height} onError={() => setStripFailed(true)}/></svg>}</figure>
          <h3>Original photograph, strip 13</h3>
          <p>Column VII · eight mapped words in VII 7–11. Entry {entry.id} has {mapped.length} mapped {mapped.length === 1 ? "word" : "words"}. The remaining surface is unaligned.</p>
          <button type="button" className="at-key" onClick={() => showPhotograph(true)}>Inspect the words · zoom and pan</button>
          <p className="at-note"><a href={photo.source} target="_blank" rel="noreferrer">{photo.author}, 2020</a> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a></p>
        </section> : <section className="reader-desk-coverage">
          <h3>The text is available. Its image alignment is pending.</h3>
          <p>{col === PHOTO_COLUMN ? `Entry ${entry.id} has no mapped words on the available strip 13 photograph.` : `Column ${ROMAN[col]} has no aligned photograph in this reader.`} The full twelve-column transcription and word apparatus remain available.</p>
          <p>The photographed example contains eight mapped words from entries 29–31 in column VII. Opening it also selects the corresponding entry.</p>
          <button type="button" className="at-key" onClick={() => showPhotograph(true)}>Open photographed example · entry 30</button>
        </section>}
        {hasPhotograph && research}
        <details className="at-group reader-desk-source-types"><summary>Image sources &amp; limits</summary>
          <dl>
            <dt>Original</dt><dd>The surviving metal photographed in the museum. This is the default image.</dd>
            <dt>Radiograph</dt><dd>A separately acquired X-ray image, used to inform dashed tracing strokes.</dd>
            <dt>Facsimile</dt><dd>A copy of the scroll’s surface. It can clarify shapes but is a different object.</dd>
          </dl>
          <p>Puech 2006, vol. II: p. 385, pl. CCCXLVI (radiograph); p. 413, pl. CCCLXXII (facsimile). The copyrighted plates are cited, not displayed.</p>
        </details>
      </aside>
      <div className="scroll-body" ref={body} onKeyDown={leaveNote}>
        <div className="copper-sheet">
          {rows.map(r => <Fragment key={r.ref}>
            {heads[r.ref].map(heading)}
            <div className={`scroll-row ${r.owner.includes(entry.id) ? "in-entry" : ""} ${sel?.line === r.ref ? "active" : ""}`}>
              <span className="scroll-no"><span className="sr-only">Line {r.ref.split(" ")[0]} </span>{r.no}</span>
              <p className="scroll-he" lang="he" dir="rtl">{r.w.map((w, i) => {
                const key = `${r.ref}#${i}`;
                const cls = ["st-w", w.n != null ? "st-num" : "", w.greek ? "st-greek" : "", notesFor(r.ref, i).length ? "has-note" : "", marked.has(key) ? "on" : ""].filter(Boolean).join(" ");
                const mid = i > 0 && r.owner[i] !== r.owner[i - 1];
                return <Fragment key={i}>{i > 0 && " "}{mid && <><span className="scroll-mid" title={`Entry ${r.owner[i]} begins here`}>Entry {r.owner[i]}</span>{" "}</>}<button type="button" className={cls} aria-label={w.n != null ? `numeral ${w.n}` : plain(w)} aria-pressed={marked.has(key) || undefined} onClick={event => {
                  if (sel?.line === r.ref && sel.word === i) return setSel(null);
                  if (r.owner[i] && r.owner[i] !== entry.id) pick(r.owner[i]);
                  select({ line: r.ref, word: i }, event.currentTarget);
                }}>{w.n != null ? <>{w.n}{w.h.length > 0 && <> <Segments w={w}/></>}</> : <Segments w={w}/>}</button></Fragment>;
              })}</p>
              <p className="scroll-en" hidden={!english}><Translation tr={r.tr} on={note => sel?.line === r.ref && open.has(note)} onPhrase={(note, from) => sel?.note === note ? setSel(null) : select({ line: r.ref, note }, from)}/></p>
              {sel?.line === r.ref && <ReadingCard data={data} line={r} sel={sel} notesFor={notesFor} lineWords={lineWords} onClose={closeNote}/>}
            </div>
          </Fragment>)}
          <footer className="reader-foot">
            <div className="reader-turn">
              {col > 0 && <button type="button" className="at-key" onClick={() => turnTo(col - 1)}><ChevronLeft size={16} aria-hidden="true"/>Column {ROMAN[col - 1]}</button>}
              <span className="reader-column-count">{col + 1} of {columns.length}</span>
              {col < ROMAN.length - 1 && <button type="button" className="at-key" onClick={() => turnTo(col + 1)}>Column {ROMAN[col + 1]}<ChevronRight size={16} aria-hidden="true"/></button>}
            </div>
            <Signs data={data}/>
            <p className="reader-credit-line">{transcriptionCredit}</p>
          </footer>
        </div>
      </div>
    </div>
  </div>;
}

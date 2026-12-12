"use client";

import { Fragment, lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Box, ChevronDown, ChevronLeft, ChevronRight, Images, Languages, MousePointerClick } from "lucide-react";
import PhotoReader from "./atlas-photo";
import photo from "./atlas-photo-data.json";
import {useSiloamNavigation} from "./atlas-siloam-navigation";
import ReaderBranches from "./atlas-reader-branches";
import { isPhotographHash, mappedWordsForEntry, PHOTO_COLUMN, photoTarget } from "./atlas-reader-model";
import "./atlas-reader.css";
import type { Entry, Place } from "./atlas-types";
import { plain, ReadingCard, Segments, useScrollText, type Selection, type TrSeg, type Word } from "./atlas-text";
import type { Line3d } from "./atlas-scroll-3d";
import type { ContextEvidenceView } from "./atlas-context-evidence";

const Scroll3d = lazy(() => import("./atlas-scroll-3d"));

// The whole scroll, column by column, in the map panel. The text runs right to
// left, from column I on the right; each entry heading opens that entry's places.

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const transcriptionCredit = <>Modern Hebrew transcription by M. G. Abegg Jr. (ETCBC, <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noreferrer">CC BY-NC 4.0</a>). Translation and notes by this project.</>;
type Row = { ref: string; no: number; w: Word[]; tr: TrSeg[]; owner: string[] };
type Props = { onInspect?: (view: ContextEvidenceView, record?: string) => void; entry: Entry; entries: Entry[]; places: Record<string, Place>; onEntry: (id: string) => void; photograph?: boolean; column?: number; onColumn?: (column: number) => void; onPhotograph?: (show: boolean, id?: string) => void; object3d?: boolean; onObject3d?: (show: boolean) => void };
type Head = { id: string; continued: boolean; midLine: boolean };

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
    if (target && target.entryId !== entry.id) onEntry(target.entryId);
    setPhotograph(show);
    setSel(null);
    if (target) setChosen({ entry: target.entryId, col: PHOTO_COLUMN });
    if(onPhotograph)onPhotograph(show,target?.entryId ?? entry.id);
    else history.pushState(null, "", `#entry-${target?.entryId ?? entry.id}/scroll${show ? "/photo" : ""}`);
  }
  // A column chosen on the strip holds until another entry is selected.
  const [chosen, setChosen] = useState<{ entry: string; col: number } | null>(null);
  const [sel, setSel] = useState<Selection>(null);
  const [english, setEnglish] = useState(false);
  const [sources, setSources] = useState(false);
  const body = useRef<HTMLDivElement>(null);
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

  const lines3d = useMemo<Line3d[][] | null>(() => columns && columns.map(rows => rows.map(r => ({ ref: r.ref, no: r.no, text: r.w.map(w => w.n != null ? [String(w.n), plain(w)].filter(Boolean).join(" ") : plain(w)).filter(Boolean).join(" ") }))), [columns]);

  const entryCol = data?.entries[entry.id]?.[0] ? ROMAN.indexOf(data.entries[entry.id][0].ref.split(" ")[0]) : 0;
  const col = externalColumn ?? (chosen && chosen.entry === entry.id ? chosen.col : entryCol);
  function chooseColumn(next: number) {
    setChosen({ entry: entry.id, col: next });
    setSel(null);
    passageOffset.current = 0;
    resetTextScroll();
    onColumn?.(next);
  }

  // Bring the selected entry into view when it changes, here or in the register.
  // Only the text pane scrolls; the atlas frame around it stays put.
  useEffect(() => {
    const pane = textPane();
    const target = body.current?.querySelector<HTMLElement>(`[data-starts="${entry.id}"]`);
    const local = fromScroll.current;
    fromScroll.current = false;
    if (!pane || !target || local) return;
    const top = pane.scrollTop + target.getBoundingClientRect().top - pane.getBoundingClientRect().top - 18;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pane.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, [entry.id, col, columns, photograph]);

  // A word near the bottom of the page can open a long note below the fold.
  // Keep its first lines in view without scrolling away from the selected word.
  useEffect(() => {
    if (!sel) return;
    const pane = textPane();
    const card = body.current?.querySelector<HTMLElement>(".scroll-row.active .st-card");
    if (!pane || !card) return;
    const frame = pane.getBoundingClientRect();
    const note = card.getBoundingClientRect();
    const reveal = Math.min(note.height, 160, frame.height / 2);
    const overflow = note.top + reveal - frame.bottom;
    if (overflow > 0) pane.scrollBy({ top: overflow + 12 });
  }, [sel]);

  if (failed) return <div className="scroll-view"><p className="scroll-status">The text of the scroll could not load. Reload the page to try again.</p></div>;
  if (!data || !columns) return <div className="scroll-view"><p className="scroll-status" role="status">Unrolling the scroll…</p></div>;
  if (object3d && lines3d) return <Suspense fallback={<div className="scroll-view"><p className="scroll-status" role="status">Opening the 3D scroll…</p></div>}><Scroll3d columns={lines3d} column={col} onColumn={next => { setChosen({ entry: entry.id, col: next }); onColumn?.(next); }} onClose={() => onObject3d?.(false)}/></Suspense>;
  if (photograph) return <PhotoReader entryId={entry.id} onEntry={id => { onEntry(id); if(onPhotograph)onPhotograph(true,id);else history.pushState(null, "", `#entry-${id}/scroll/photo`); }} onText={() => { setChosen({ entry: entry.id, col: PHOTO_COLUMN }); showPhotograph(false); }} onUnavailable={() => showPhotograph(false)}/>;

  const rows = columns[col];
  const mapped = mappedWordsForEntry(data, entry.id);
  const hasPhotograph = col === PHOTO_COLUMN && mapped.length > 0;
  const base = import.meta.env?.BASE_URL ?? "/";
  const byId = Object.fromEntries(entries.map(e => [e.id, e]));
  const marked = new Set<string>();
  if (sel?.note) for (const [line, words] of data.notes[sel.note]?.at ?? []) for (const i of words) marked.add(`${line}#${i}`);
  if (sel?.word !== undefined) marked.add(`${sel.line}#${sel.word}`);

  function pick(id: string) {
    // An entry can start in the previous column. Stay on the line that was picked.
    setChosen({ entry: id, col });
    setSel(null);
    fromScroll.current = id !== entry.id;
    onEntry(id);
  }
  function heading(id: string, continued: boolean, midLine: boolean) {
    const e = byId[id]; if (!e) return null;
    return <button type="button" key={`h-${id}`} data-starts={continued ? undefined : id} className={`scroll-entry ${id === entry.id ? "selected" : ""}`} aria-current={id === entry.id ? "true" : undefined} title={continued ? `Continued from ${e.lines.split("-")[0]}` : midLine ? "Begins in the middle of this line" : undefined} onClick={() => pick(id)}>
      <span className="reader-entry-label">Entry <span className="entry-number">{id.padStart(2, "0")}</span></span>
      <span className="entry-text"><strong>{e.title}</strong></span>
      <span className="reader-entry-lines">{e.lines.replace(/\s*-\s*/g, "–")}</span>
    </button>;
  }

  const lastRow = col > 0 ? columns[col - 1][columns[col - 1].length - 1] : undefined;
  const heads = entryHeads(rows, lastRow ? lastRow.owner[lastRow.owner.length - 1] : undefined);
  return <div className={`scroll-view reading-desk copper-reader ${english ? "with-english" : ""} ${sources ? "with-sources" : ""}`}>
    <header className="scroll-heading" aria-label="Scroll reader tools">
      <div className="reader-columns">
        <select className="reader-column-choice" aria-label="Select scroll column" value={col} onChange={event => chooseColumn(+event.target.value)}>
          {columns.map((_, i) => <option key={i} value={i}>Column {ROMAN[i]}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true"/>
      </div>
      <p className="copper-reader-caption"><MousePointerClick size={16} aria-hidden="true"/>Select a Hebrew word to see its reading.</p>
      <div className="reader-head-actions">
        <button type="button" className="reader-text-button" aria-pressed={english} aria-label={english ? "Hide English" : "English translation"} onClick={() => { rememberLine(); setEnglish(v => !v); }}>
          <Languages size={17} aria-hidden="true"/>
          <span className="reader-action-wide">{english ? "Hide English" : "English translation"}</span><span className="reader-action-short">English</span>
        </button>
        <button type="button" className="reader-text-button" aria-expanded={sources} aria-label="Image & sources" aria-controls="reader-image-sources" onClick={toggleSources}>
          <Images size={17} aria-hidden="true"/>
          <span className="reader-action-wide">Image &amp; sources</span><span className="reader-action-short">Sources</span>
        </button>
        {onObject3d && <button type="button" className="reader-text-button" aria-label="3D object" onClick={() => onObject3d(true)}>
          <Box size={17} aria-hidden="true"/>
          <span className="reader-action-wide">3D object</span><span className="reader-action-short">3D</span>
        </button>}
      </div>
    </header>
    <div className="reader-desk-body">
      <aside ref={sourcePanel} id="reader-image-sources" className="reader-desk-image" hidden={!sources} aria-label="Original image and coverage">
        <p className="reader-transcription-source">3Q15 · Edition-based transcription in modern Hebrew type.</p>
        {onInspect && <nav className="reader-context-links" aria-label={`Research for passage ${entry.id}`}>
          <strong>Entry {entry.id} · {entry.title}</strong>
          <button type="button" onClick={() => onInspect('readings')}>Reading alternatives</button>
          <button type="button" onClick={() => onInspect('names')}>Names &amp; attestations</button>
          <button type="button" onClick={() => onInspect('sources')}>Passage sources</button>
          <button type="button" onClick={() => onInspect('compare')}>View proposed locations</button>
        </nav>}
        {hasPhotograph ? <>
          <figure><svg viewBox={`0 0 ${photo.width} ${photo.height}`} role="img" aria-label="Original curved copper strip 13 in the Jordan Museum; engraved Hebrew with corrosion and changing surface light."><image href={`${base}${photo.image}`} width={photo.width} height={photo.height}/></svg></figure>
          <div className="reader-desk-image-caption"><span className="small-caps">Original photograph · strip 13</span><p>Column VII · eight mapped words in VII 7–11. Entry {entry.id} has {mapped.length} mapped {mapped.length === 1 ? "word" : "words"}. The remaining surface is unaligned.</p><button type="button" className="reader-text-button" onClick={() => showPhotograph(true)}>Inspect the words · zoom and pan</button><p><a href={photo.source} target="_blank" rel="noreferrer">{photo.author}, 2020</a> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a></p></div>
        </> : <div className="reader-desk-coverage"><span className="small-caps">Original image coverage</span><h3>The text is available. Its image alignment is pending.</h3><p>{col === PHOTO_COLUMN ? `Entry ${entry.id} has no mapped words on the available strip 13 photograph.` : `Column ${ROMAN[col]} has no aligned photograph in this reader.`} The full twelve-column transcription and word apparatus remain available.</p><p>The photographed example contains eight mapped words from entries 29–31 in column VII. Opening it also selects the corresponding entry.</p><button type="button" className="reader-text-button" onClick={() => showPhotograph(true)}>Open photographed example · entry 30</button></div>}
        <details className="reader-desk-source-types"><summary>Image sources &amp; limits</summary><p><strong>Original</strong> · the surviving metal photographed in the museum. This is the default image.</p><p><strong>Radiograph</strong> · a separately acquired X-ray image, used to inform dashed tracing strokes.</p><p><strong>Facsimile</strong> · a copy of the scroll’s surface. It can clarify shapes but is a different object.</p><p>Puech 2006, vol. II: p. 385, pl. CCCXLVI (radiograph); p. 413, pl. CCCLXXII (facsimile). The copyrighted plates are cited, not displayed.</p></details>
        <p className="reader-source-credit">{transcriptionCredit}</p>
      </aside>
    <div className="scroll-body" ref={body}>
      <div className="copper-sheet">
      {rows.map(r => {
        const selected = r.owner.includes(entry.id);
        return <Fragment key={r.ref}>
          {heads[r.ref].map(h => <Fragment key={`entry-${h.id}`}>{heading(h.id, h.continued, h.midLine)}{h.id === entry.id && col === entryCol && ["31", "49"].includes(entry.id) && <details className="reader-disclosure" open={entry.id==="49" && siloam?.reading ? true : undefined}><summary>Compare readings</summary><ReaderBranches key={entry.id} entryId={entry.id}/></details>}</Fragment>)}
          <div className={`scroll-row ${selected ? "in-entry" : ""} ${sel?.line === r.ref ? "active" : ""}`}>
            <p className="scroll-en" hidden={!english}>{r.tr.map((s, i) => typeof s === "string" ? <Fragment key={i}>{s}</Fragment> : <button key={i} type="button" className={sel?.note === s[1] ? "st-nt on" : "st-nt"} onClick={() => setSel(sel?.note === s[1] ? null : { line: r.ref, note: s[1] })}>{s[0]}</button>)}</p>
            <span className="scroll-no" aria-label={`Line ${r.ref}`}>{r.no}</span>
            <p className="scroll-he" lang="he" dir="rtl">{r.w.map((w, i) => {
              const key = `${r.ref}#${i}`;
              const cls = ["st-w", w.n != null ? "st-num" : "", w.greek ? "st-greek" : "", notesFor(r.ref, i).length ? "has-note" : "", marked.has(key) ? "on" : ""].filter(Boolean).join(" ");
              const mid = i > 0 && r.owner[i] !== r.owner[i - 1];
              return <Fragment key={i}>{i > 0 && " "}{mid && <span className="scroll-mid" title={`Entry ${r.owner[i]} begins here`}>{r.owner[i]}</span>}<button type="button" className={cls} aria-label={w.n != null ? `numeral ${w.n}` : plain(w)} onClick={() => { if (r.owner[i] && r.owner[i] !== entry.id) pick(r.owner[i]); setSel(sel?.line === r.ref && sel.word === i ? null : { line: r.ref, word: i }); }}>{w.n != null ? <>{w.n}{w.h.length > 0 && <> <Segments w={w}/></>}</> : <Segments w={w}/>}</button></Fragment>;
            })}</p>
            {sel?.line === r.ref && <ReadingCard data={data} line={r} sel={sel} notesFor={notesFor} lineWords={lineWords} onClose={() => setSel(null)}/>}
          </div>
        </Fragment>;
      })}
      </div>
    </div>
    </div>
    <footer className="scroll-foot">
      <button type="button" disabled={col === 0} onClick={() => chooseColumn(col-1)}><ChevronLeft size={16} aria-hidden="true"/>{col > 0 ? `Column ${ROMAN[col - 1]}` : "Column I"}</button>
      <span className="reader-credit-line">{transcriptionCredit}</span>
      <span className="reader-column-count" aria-label={`Column ${col + 1} of ${columns.length}`}>{col + 1} / {columns.length}</span>
      <button type="button" disabled={col === ROMAN.length - 1} onClick={() => chooseColumn(col+1)}>{col < ROMAN.length - 1 ? `Column ${ROMAN[col + 1]}` : "Column XII"}<ChevronRight size={16} aria-hidden="true"/></button>
    </footer>
  </div>;
}

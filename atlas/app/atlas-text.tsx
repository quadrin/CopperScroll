"use client";

import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { imageChecks, noteIndex } from "./atlas-entry-page-model";

// The entry's lines of 3Q15: Abegg's transcription (ETCBC dss 2.0.1, CC BY-NC 4.0),
// with the translation, glosses and reading notes written for the project.
// atlas-text.json is built by tools/build_scroll_notes.py.

type Seg = [string, string];
export type Word = { h: Seg[]; m?: [string, string, string][]; n?: number; ns?: string; greek?: number };
export type TrSeg = string | [string, string];
export type Line = { ref: string; w: Word[]; tr: TrSeg[]; from: number; to: number };
type Reading = { who: string; reading: string; meaning: string; ref: string };
type Note = { label?: string; readings?: Reading[]; note?: string; entry: string; at: [string, number[]][]; lemma?: string[]; src?: string[] };
export type TextData = { gloss: Record<string, string>; notes: Record<string, Note>; entries: Record<string, Line[]> };
/** Says which words of a line are not Abegg's, and why. */
export const departed = (ref: string) => `${departures[ref].words.length === 1 ? "One word at " + ref + " is" : "Two words at " + ref + " are"} not Abegg’s: ${departures[ref].how}.`;
// Words shown that are not Abegg's: tools/build_scroll_text.py replaces them (OVERRIDES).
export const departures: Record<string, { words: number[]; who: string; how: string }> = {
  "IX 12": { words: [0, 1], who: "Puech 2015", how: "they follow the letters on the metal, as Puech reads them, without the letter that Abegg adds to give “on the east, facing them”" },
  "IX 15": { words: [1, 2], who: "Puech 2015; Qumran-Digital (Göttingen)", how: "they follow the letters on the metal, as Puech reads them, “in the rocky ground of the limestone(?)”; Abegg has “at the outlet of the Valley”" },
  "X 8": { words: [3, 5], who: "this project", how: "the valley’s name is left unread, and “beside its(?) spring” follows an alternative that Puech lists (2015 p. 88)" },
  "X 17": { words: [0, 1], who: "Puech 2015", how: "they follow Puech’s reading, “in the court of Zadok”" },
  "XI 15": { words: [1], who: "Abegg; at XI 15 the ן follows the metal", how: "it ends in ן, as on the metal, in Milik’s drawing and in Puech; Abegg has אצלם, with the same sense, “beside them”" },
  "XII 3": { words: [0], who: "Puech 2015", how: "it follows Puech’s letters, “the burial niche(?)”; or, correcting the last letter, “the cistern”, as Abegg reads" },
  "XII 8": { words: [3, 5], who: "Puech 2015", how: "they follow Puech’s letters, “the Bezek(?)” and “the burial niche(?)”; or, correcting letters, “the cistern” twice, as Abegg reads" },
};
export type Selection = { line: string; word?: number; note?: string } | null;

const research = "https://github.com/quadrin/CopperScroll/blob/main/";

// Loaded once, on the first field note; later notes render from the cache at once.
let loaded: TextData | null = null;
let pending: Promise<TextData> | null = null;
function loadText() {
  pending ??= import("./atlas-text.json").then(m => (loaded = ((m as { default?: unknown }).default ?? m) as TextData));
  return pending;
}

const segClass: Record<string, string> = { r: "st-r", u: "st-u", x: "st-x", d: "st-x", c: "st-c", s: "st-s", g: "st-g" };
const segWrap: Record<string, [string, string]> = { r: ["[", "]"], x: ["{", "}"], d: ["{{", "}}"], c: ["⟨", "⟩"] };
const sigla: Record<string, string> = {
  r: "Letters in square brackets are lost and restored by the editor.",
  u: "A circle above a letter marks it as damaged; the reading is not certain.",
  x: "Letters in braces are struck out by the editor as an engraver's error.",
  d: "Letters in double braces were cancelled on the scroll itself.",
  c: "Letters in angle brackets are supplied or corrected by the editor.",
  s: "A raised letter is written above the line on the scroll.",
};
// Signs that stand in the line themselves.
const marks: [string, string][] = [
  ["◦", "A small circle in place of a letter marks one that cannot be read."],
  ["…", "Dots mark a gap in the text."],
];

// Readings are quoted as the editions print them: in Hebrew, transliterated, or in Greek.
// One that says something in English about its Hebrew ("עכון, corrected to עכור") runs as English does.
export function script(reading: string) {
  if (/[\u0590-\u05FF]/.test(reading)) return /[a-z]/i.test(reading) ? { dir: "ltr" } : { lang: "he", dir: "rtl" };
  return { lang: /[\u0370-\u03FF]/.test(reading) ? "grc" : "he-Latn", dir: "ltr" };
}
export function plain(w: Word) {
  return w.h.filter(s => s[1] !== "x" && s[1] !== "d").map(s => s[0]).join("");
}
/** A line in plain type, with the letters the edition restores or supplies
    (`false`) kept apart from those it reads on the metal. */
export function runs(words: Word[]) {
  const line: [string, boolean][] = [];
  function add(text: string, read: boolean) {
    const last = line[line.length - 1];
    if (last && last[1] === read) last[0] += text; else line.push([text, read]);
  }
  for (const w of words) {
    const letters = w.h.filter(s => s[1] !== "x" && s[1] !== "d");
    if (w.n == null && !letters.length) continue;
    if (line.length) add(" ", line[line.length - 1][1]);
    if (w.n != null) add(`${w.n}${letters.length ? " " : ""}`, true);
    for (const [text, kind] of letters) add(text, kind !== "r" && kind !== "c");
  }
  return line;
}
export function Segments({ w }: { w: Word }) {
  return <>{w.h.map((s, i) => {
    const k = s[1];
    if (!k) return <Fragment key={i}>{s[0]}</Fragment>;
    const wrap = segWrap[k];
    return <span key={i} className={segClass[k]}>{wrap ? wrap[0] + s[0] + wrap[1] : s[0]}</span>;
  })}</>;
}

/** A line of the translation. A phrase with a note wraps like the sentence it stands
    in; a button element is a box, and lets the line break before the next comma. */
export function Translation({ tr, on, onPhrase }: { tr: TrSeg[]; on: (note: string) => boolean; onPhrase: (note: string, from: HTMLElement) => void }) {
  return <>{tr.map((s, i) => typeof s === "string" ? <Fragment key={i}>{s}</Fragment>
    : <span key={i} role="button" tabIndex={0} aria-pressed={on(s[1]) || undefined} className={on(s[1]) ? "st-nt on" : "st-nt"} onClick={event => onPhrase(s[1], event.currentTarget)} onKeyDown={event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) onPhrase(s[1], event.currentTarget);
    }}>{s[0]}</span>)}</>;
}

/** A key to the signs in the text, drawn as they appear there. */
export function Signs({ data }: { data: TextData }) {
  const kinds = useMemo(() => {
    const used = new Set(Object.values(data.entries).flatMap(lines => lines.flatMap(l => l.w.flatMap(w => w.h.map(s => s[1])))));
    return Object.keys(sigla).filter(k => used.has(k));
  }, [data]);
  const sign = (k: string) => <span lang="he" dir="rtl"><Segments w={{ h: [["א", k]] }}/></span>;
  return <details className="at-group st-signs">
    <summary>Signs in the text<span className="at-value" aria-hidden="true">{kinds.map(k => <Fragment key={k}>{sign(k)} </Fragment>)}</span></summary>
    <dl>
      {kinds.map(k => <Fragment key={k}><dt>{sign(k)}</dt><dd>{sigla[k]}</dd></Fragment>)}
      {marks.map(([mark, meaning]) => <Fragment key={mark}><dt lang="he" dir="rtl"><span className="st-w">{mark}</span></dt><dd>{meaning}</dd></Fragment>)}
      <dt><span className="st-w st-num">42</span></dt><dd>A framed figure is a numeral, written with signs on the scroll.</dd>
      <dt lang="he" dir="rtl"><span className="st-w has-note">אבג</span></dt><dd>A dotted line marks a word or phrase with a note.</dd>
    </dl>
  </details>;
}

// The text data and its note index, shared by the field note and the scroll view.
export function useScrollText() {
  const [data, setData] = useState<TextData | null>(() => loaded);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    if (!loaded) loadText().then(d => { if (live) setData(d); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);
  const index = useMemo(() => noteIndex(data), [data]);
  return { data, failed, ...index };
}

export default function EntryText({ entryId, onOpenScroll }: { entryId: string; onOpenScroll: () => void }) {
  const { data, failed, lineWords, notesFor } = useScrollText();
  const [sel, setSel] = useState<Selection>(null);
  // The folio is keyed by entry, so a new entry mounts a fresh component and selection.

  if (failed) return null;
  const lines = data?.entries[entryId];
  if (!data || !lines) return <section className="scroll-text" aria-busy="true"><p className="st-loading">Loading the lines of the scroll…</p></section>;
  const marked = new Set<string>();
  if (sel?.note) for (const [line, words] of data.notes[sel.note]?.at ?? []) for (const i of words) marked.add(`${line}#${i}`);
  if (sel?.word !== undefined) marked.add(`${sel.line}#${sel.word}`);
  const first = lines[0].ref, last = lines[lines.length - 1].ref;
  const span = first === last ? first : first.split(" ")[0] === last.split(" ")[0] ? `${first}–${last.split(" ")[1]}` : `${first}–${last}`;

  return <section className="scroll-text" aria-label={`The text of entry ${entryId}`}>
    <div className="st-head"><span>{span}</span><button type="button" className="at-link" onClick={onOpenScroll}>Read in context</button></div>
    <ol className="st-lines">{lines.map(l => {
      const lineNo = l.ref.split(" ")[1];
      return <li key={l.ref} className={sel?.line === l.ref ? "st-line active" : "st-line"}>
        <span className="st-no" aria-label={`Line ${l.ref}`}>{lineNo}</span>
        <p className="st-he" lang="he" dir="rtl">{l.w.map((w, i) => {
          const inside = i >= l.from && i < l.to;
          const key = `${l.ref}#${i}`;
          const cls = ["st-w", w.n != null ? "st-num" : "", w.greek ? "st-greek" : "", notesFor(l.ref, i).length ? "has-note" : "", marked.has(key) ? "on" : "", inside ? "" : "outside"].filter(Boolean).join(" ");
          return <Fragment key={i}>{i > 0 && " "}<button type="button" className={cls} aria-label={w.n != null ? `numeral ${w.n}` : plain(w)} title={inside ? undefined : "Part of the neighbouring entry"} onClick={() => setSel(sel?.line === l.ref && sel.word === i ? null : { line: l.ref, word: i })}>{w.n != null ? <>{w.n}{w.h.length > 0 && <> <Segments w={w}/></>}</> : <Segments w={w}/>}</button></Fragment>;
        })}</p>
        <p className="st-en"><Translation tr={l.tr} on={note => sel?.note === note} onPhrase={note => setSel(sel?.note === note ? null : { line: l.ref, note })}/></p>
        {sel?.line === l.ref && <ReadingCard data={data} line={l} sel={sel} notesFor={notesFor} lineWords={lineWords} onClose={() => setSel(null)}/>}
      </li>;
    })}</ol>
    <p className="st-credit">Hebrew: M. G. Abegg Jr.’s transcription, ETCBC Dead Sea Scrolls dataset, <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noreferrer">CC BY-NC 4.0</a>.{lines.filter(l => departures[l.ref]?.words.some(i => i >= l.from && i < l.to)).map(l => ` ${departed(l.ref)}`)} Translation and notes written for this project. Select a word or an underlined phrase for the editions’ readings.</p>
  </section>;
}

/** A word's reading: its parts, its line if the text is not beside it, what the editions read, and the project's note.
    `around`: the page already prints the readings and the image checks beside the text. */
export function ReadingCard({ data, line, sel, notesFor, lineWords, onClose, around, children }: { data: TextData; line: Pick<Line, "ref" | "w">; sel: NonNullable<Selection>; notesFor: (line: string, i: number) => string[]; lineWords: Record<string, Word[]>; onClose?: () => void; around?: boolean; children?: ReactNode }) {
  const w = sel.word !== undefined ? line.w[sel.word] : null;
  const ids = sel.note ? [sel.note] : w ? notesFor(line.ref, sel.word!) : [];
  const kinds = w ? Array.from(new Set(w.h.map(s => s[1]).filter(k => sigla[k]))) : [];
  return <div className="st-card" role="region" aria-label="Word and readings" aria-live={around ? undefined : "polite"}>
    {onClose && <button type="button" className="st-close" aria-label="Close" onClick={onClose}><X size={18} aria-hidden="true"/></button>}
    {w && (w.n != null
      ? <><div className="st-card-word st-card-num">{w.n}</div><p>A numeral written with signs. In this transcription: {w.ns?.split("+").join(" + ")} (a stroke is 1; the other signs are 10, 20 and 100).</p></>
      : <><div className="st-card-word" lang={w.greek ? "grc" : "he"} dir={w.greek ? "ltr" : "rtl"}><Segments w={w}/></div>
        {kinds.map(k => <p key={k} className="st-sign">{sigla[k]}</p>)}
        {w.greek ? <p>Greek letters engraved at the end of an entry. Seven such groups stand in columns I–IV; their meaning is unknown.</p>
          : w.m && <dl className="st-parts">{w.m.map((m, i) => {
            // The data marks a letter that cannot be read with "#".
            const form = m[1].replace(/_\d+$|#/g, "").trim();
            return <Fragment key={i}><dt lang="he" dir="rtl">{m[0] || plain(w)}</dt><dd>{form && <><span lang="he" dir="rtl">{form}</span> </>}{data.gloss[m[1]] ?? ""}</dd></Fragment>;
          })}</dl>}
      </>)}
    {children}
    {ids.map(id => {
      const n = data.notes[id]; if (!n) return null;
      const shown = n.at.map(([ln, words]) => words.map(i => { const x = lineWords[ln]?.[i]; return x ? (x.n != null ? String(x.n) : plain(x)) : ""; }).join(" ")).join(" … ");
      const other = n.at.map(([ln, words]) => departures[ln]?.words.some(i => words.includes(i)) ? departures[ln].who : "").find(Boolean);
      const said = around ? imageChecks(n.note).rest : n.note;
      return <section key={id} className="st-note">
        <h4>{n.label ?? id}</h4>
        {!around && <ul className="st-readings">
          {shown && <li className="shown"><span className="who">Text shown <em>{other ?? "Abegg"}</em></span><span className="rd" lang="he" dir="rtl">{shown}</span></li>}
          {(n.readings ?? []).map((r, i) => <li key={i}><span className="who">{r.who}{r.ref && <em> {r.ref}</em>}</span>{r.reading && <span className="rd" {...script(r.reading)}>{r.reading}</span>}{r.meaning && <span className="mn">{r.meaning}</span>}</li>)}
        </ul>}
        {said && <p>{said}</p>}
        {n.src && n.src.length > 0 && <p className="st-small">Research files: {n.src.map((f, i) => <Fragment key={f}>{i > 0 && ", "}<a href={research + f} target="_blank" rel="noreferrer">{f.split("/").pop()}</a></Fragment>)}</p>}
      </section>;
    })}
    {w && !ids.length && !w.greek && <p className="st-small">The editions are not reported to differ on this word.</p>}
  </div>;
}

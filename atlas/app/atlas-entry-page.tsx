"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { EDITORS, entryPage, sharers, signed, type Editor, type Remark } from "./atlas-entry-page-model";
import { departures, plain, ReadingCard, script, Segments, Translation, type Selection, type TextData, type Word } from "./atlas-text";
import type { Entry } from "./atlas-types";
import "./atlas-entry-page.css";

// One entry, set as the Second Rabbinic Bible (Venice, 1524) sets a verse: the
// text in the middle, its readers around it, each always in the same seat. Every
// remark opens with the words it is about. Choose a word, and all that is said
// about it lights up.

const SIGNS: [string, string][] = [
  ["r", "[ ] restored"], ["c", "⟨ ⟩ supplied"], ["x", "{ } struck out by the editor"], ["d", "{{ }} cancelled on the scroll"],
  ["u", "° damaged"], ["s", "raised: written above the line"], ["n", "framed: a number in the scroll’s own signs"], ["o", "◦ a letter that cannot be read"],
];
const MARKED = [".page-seat", ".page-shared", ".page-atlas"].map(part => part + " [data-lit=held]").join(", ");
const OPENED = ".page-general[data-lit=held]";
type Props = {
  data: TextData; entry: Entry; english: boolean; sel: Selection; teach: boolean;
  onSelect: (next: Selection, from: HTMLElement) => void; onClose: () => void;
  notesFor: (line: string, word: number) => string[]; lineWords: Record<string, Word[]>; children?: ReactNode;
};

export default function EntryPage({ data, entry, english, sel, teach, onSelect, onClose, notesFor, lineWords, children }: Props) {
  const page = useMemo(() => entryPage(data, entry.id, notesFor), [data, entry.id, notesFor]);
  const [near, setNear] = useState<string[]>([]);
  // Beside the text the marked remarks speak for themselves, unless every one lies
  // beyond the edge of the window. Then, as where they stand below, the card leads there.
  const frame = useRef<HTMLElement>(null), [beyond, setBeyond] = useState({ remarks: false, notes: false });
  useEffect(() => {
    const outside = (parts: string) => {
      const found = [...frame.current?.querySelectorAll(parts) ?? []].map(part => part.getBoundingClientRect());
      return found.length > 0 && found.every(r => r.bottom < 130 || r.top > window.innerHeight - 40);
    };
    setBeyond({ remarks: outside(MARKED), notes: outside(OPENED) });
  }, [sel]);
  if (!page) return null;
  const held = !sel ? [] : sel.note ? [sel.note] : notesFor(sel.line, sel.word!);
  const inside = page.lines.flatMap(l => l.w.slice(l.from, l.to));
  const present = new Set(inside.flatMap(w => [...w.h.map(s => s[1]), ...(w.n != null ? ["n"] : []), ...(plain(w).includes("◦") ? ["o"] : [])]));
  const everyone = [...EDITORS.flatMap(name => page.seats[name]), ...page.shared, ...page.others];
  // A line of the scroll stays one line: the longest, in ems, sets the size of the letters.
  const longest = Math.max(...page.lines.map(l => l.w.slice(l.from, l.to).reduce((sum, w) => sum + (w.n != null ? 1.5 : .6 + .42 * signed([w]).length), 0)));
  // What lights up beside a chosen word is said aloud too: who speaks, and which note on a recurring word has opened.
  const speakers = [...new Set(everyone.filter(r => held.includes(r.note)).map(r => r.name)), ...([...page.project, ...page.checks].some(r => held.includes(r.note)) ? ["the Atlas"] : [])];
  const opened = page.general.filter(note => held.includes(note)).map(note => data.notes[note].label);

  function choose(next: NonNullable<Selection>, from: HTMLElement) {
    if (next.note ? sel?.note === next.note : sel?.line === next.line && sel?.word === next.word) onClose();
    else onSelect(next, from);
  }
  // The mouse previews what a choice would light. A finger goes straight to it.
  const preview = (notes: string[]) => ({
    onPointerEnter: (event: { pointerType: string }) => { if (event.pointerType === "mouse") setNear(notes); },
    onPointerLeave: () => setNear([]),
  });
  function along(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const words = [...event.currentTarget.querySelectorAll<HTMLElement>("button")], at = words.indexOf(event.target as HTMLElement);
    const next = words[at + (event.key === "ArrowLeft" ? 1 : -1)];
    if (at < 0 || !next) return;
    event.preventDefault();
    next.focus();
  }
  function goTo(parts: string) {
    const first = frame.current?.querySelector<HTMLElement>(parts);
    first?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    first?.querySelector<HTMLElement>("button, summary")?.focus({ preventScroll: true });
  }
  const lineOf = (note: string) => data.notes[note].at[0]?.[0] ?? page.lines[0].ref;
  // While a word is held, what does not concern it steps back.
  const lit = (note: string) => held.includes(note) ? "held" : near.includes(note) ? "near" : held.length ? "dim" : undefined;
  const remarkProps = (note: string) => ({
    ...preview([note]), "data-lit": lit(note),
    onClick: (event: { target: EventTarget; currentTarget: HTMLElement }) => {
      if (window.getSelection()?.isCollapsed === false) return; // The reader is copying a line.
      const key = event.currentTarget.querySelector<HTMLElement>("button") ?? event.currentTarget;
      key.focus({ preventScroll: true });
      choose({ line: lineOf(note), note }, key);
    },
  });
  function opening(note: string, words: Word[], label: string, asks: string) {
    return <><button type="button" className="page-opening" aria-pressed={held.includes(note)}><bdi lang="he">{words.length
      ? words.map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className={w.h.some(s => s[1] === "u") ? "ringed" : undefined}>{w.n != null && !w.h.length ? w.n : <Segments w={w}/>}</span></Fragment>) : label}</bdi></button>{" "}
      {asks && <b className="page-asks">{asks}: </b>}</>;
  }
  function remark(r: Remark, i: number, all: Remark[], speaker = r.name) {
    const same = !!r.reading && r.reading.replace(/\s+/g, " ").trim() === (r.words.length ? signed(r.words) : r.opening);
    return <p key={i} className={r.secondHand ? "second-hand" : undefined} {...remarkProps(r.note)}>
      {speaker && (i === 0 || all[i - 1].name !== speaker) && <><strong className="speaker">{speaker}</strong>{" "}</>}
      {(!i || all[i - 1].note !== r.note || all[i - 1].name !== r.name) && opening(r.note, r.words, r.opening, r.asks)}
      {r.reading && !same && <>reads <bdi className="page-reads" {...script(r.reading)}>{r.reading}</bdi>{r.meaning ? ", " : " "}</>}
      {r.meaning ? r.meaning + " " : same && "reads the same "}
      <cite>{r.source}</cite>
    </p>;
  }
  const seat = (name: Editor) => <section className={`page-seat page-${name.toLowerCase()}`} aria-label={name}>
    {page.seats[name].length ? page.seats[name].map((r, i, all) => remark(r, i, all))
      : <p className="silent"><strong className="speaker">{name}</strong> {sharers(page, name).length ? `with ${sharers(page, name).join(" and ")}, below the text` : "no reading of this entry noted"}</p>}
  </section>;

  const changed = page.lines.find(l => departures[l.ref]?.words.some(i => i >= l.from && i < l.to));

  return <article ref={frame} className="entry-page" data-starts={entry.id} aria-labelledby="entry-page-title">
    <header>
      <span>{entry.lines.replace(/\s*-\s*/g, "–")}</span>
      <h2 id="entry-page-title" tabIndex={-1}>{entry.title}</h2>
      <span>Entry <span className="entry-number">{entry.id}</span></span>
    </header>
    <div className="page-field" data-voices={!page.others.length ? "none" : page.others.length > 4 ? "many" : undefined}>
      <section className="page-text" aria-label={changed ? `Abegg’s text, changed at ${changed.ref}` : "Abegg’s text"}>
        <strong className="speaker">Abegg’s text{changed && `, changed at ${changed.ref}`}</strong>
        <div className="page-he" lang="he" dir="rtl" style={{ "--longest": longest } as CSSProperties} onKeyDown={along}>{page.lines.map(line => <p key={line.ref}>
          <span className="page-no" lang="en" dir="ltr"><span className="sr-only">Line </span>{line.no}</span>
          {line.w.map((w, i) => {
            if (i < line.from || i >= line.to) return null;
            const notes = notesFor(line.ref, i), chosen = sel?.line === line.ref && sel.word === i;
            const on = chosen || notes.some(note => held.includes(note)), hint = notes.some(note => near.includes(note));
            return <Fragment key={i}>{i > line.from && " "}<button type="button" data-word={`${line.ref}#${i}`}
              className={["st-w", w.n != null ? "st-num" : "", w.greek ? "st-greek" : "", notes.length ? "has-note" : "", on ? "on" : hint ? "near" : ""].filter(Boolean).join(" ")}
              aria-label={w.n != null ? `numeral ${w.n}` : plain(w)} aria-pressed={on || undefined}
              {...preview(notes)} onClick={event => choose({ line: line.ref, word: i }, event.currentTarget)}>
              {w.n != null ? <>{w.n}{w.h.length > 0 && <> <Segments w={w}/></>}</> : <Segments w={w}/>}</button></Fragment>;
          })}
        </p>)}</div>
        {changed && <p className="st-small">Two words at {changed.ref} are not Abegg’s: they follow {departures[changed.ref].who}, “in the court of Zadok”.</p>}
        {english && <p className="page-en"><Translation tr={page.english} on={note => held.includes(note)} onPhrase={(note, from) => choose({ line: lineOf(note), note }, from)}/></p>}
        <div aria-live="polite">
          {sel && <ReadingCard around data={data} line={{ ref: sel.line, w: lineWords[sel.line] ?? [] }} sel={sel} notesFor={notesFor} lineWords={lineWords} onClose={onClose}>
            {speakers.length > 0 && <p className="page-marked" data-beyond={beyond.remarks || undefined}>Marked on the page: remarks by {speakers.join(", ")}. <button type="button" className="at-link" onClick={() => goTo(MARKED)}>Go to the first</button></p>}
            {opened.length > 0 && <p className="page-marked page-opened" data-beyond={beyond.notes || undefined}>Opened below the text: {opened.join("; ")}. <button type="button" className="at-link" onClick={() => goTo(OPENED)}>Go there</button></p>}
          </ReadingCard>}
          {!sel && teach && <p className="page-hint">Choose a Hebrew word. Its parts appear here, and every remark about it lights up. A dotted line marks a word with remarks.</p>}
        </div>
        {children}
        {page.shared.length > 0 && <div className="page-shared">{page.shared.map((r, i, all) => remark(r, i, all))}</div>}
        {page.general.map(id => {
          const n = data.notes[id];
          return <details key={id} className="at-group page-general" data-lit={lit(id)} open={held.includes(id) || undefined}>
            <summary>{n.label}</summary>
            {(n.readings ?? []).map((r, i) => <p key={i} className={/\bvia\b/.test(r.ref) ? "second-hand" : undefined}><strong>{r.who}</strong> {r.reading && <><bdi {...script(r.reading)}>{r.reading}</bdi>{r.meaning && ", "}</>}{r.meaning} <cite>{r.ref}</cite></p>)}
          </details>;
        })}
        <p className="page-signs">{SIGNS.filter(([kind]) => present.has(kind)).map(([, said]) => said).join(" · ")}{SIGNS.some(([kind]) => present.has(kind)) && ". "}The English and the short remarks are this Atlas’s.{everyone.some(r => r.secondHand) && " Italic remarks are known through another scholar."}</p>
      </section>
      {seat("Milik")}
      {seat("Puech")}
      {seat("Lefkovits")}
      {page.others.length > 0 && <section className="page-seat page-others" aria-label="Other readers">
        {[...new Set(page.others.map(r => r.name))].map(name => <div key={name}>{page.others.filter(r => r.name === name).map((r, i, all) => remark(r, i, all))}</div>)}
      </section>}
    </div>
    {(page.titles.length > 0 || page.project.length > 0 || page.checks.length > 0) && <section className="page-atlas" aria-label="The Atlas">
      <strong className="speaker">The Atlas</strong>
      <div>
        {page.titles.map(said => <p key={said}>{said}</p>)}
        {page.project.map((r, i, all) => remark(r, i, all))}
        {page.checks.map((check, i) => <p key={i} {...remarkProps(check.note)}>{opening(check.note, check.words, check.opening, check.asks)}{check.said} <cite>Image check, exploratory: {check.made}.</cite></p>)}
        {page.checks.length > 0 && <details className="at-group page-how">
          <summary>How the images were checked</summary>
          {[...new Set(page.checks.map(check => check.how))].map(how => <p key={how}>{how}.</p>)}
        </details>}
      </div>
    </section>}
  </article>;
}

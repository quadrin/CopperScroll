import type { Line, TextData, TrSeg, Word } from "./atlas-text";

// What the page around the text prints, and under whose name. Each stored reading
// of an entry gets exactly one place on its page; atlas-entry-page.test.mjs counts them.

export const EDITORS = ["Milik", "Puech", "Lefkovits"] as const;
export type Editor = typeof EDITORS[number];
/** One reading: the words it opens with, what it says about them, and its source. */
export type Remark = { note: string; opening: string; asks: string; words: Word[]; reading: string; meaning: string; name: string; source: string; secondHand: boolean };
export type PageLine = { ref: string; no: string; w: Word[]; from: number; to: number; tr: TrSeg[] };
/** What a photograph shows: `made` gives the date and the pictures, `how` all there is on how it was read. */
export type ImageCheck = Pick<Remark, "note" | "opening" | "asks" | "words"> & { made: string; how: string; said: string };
export type EntryPage = {
  lines: PageLine[];
  /** The translation of the whole entry, run on as sentences. */
  english: TrSeg[];
  seats: Record<Editor, Remark[]>;
  /** Readings that several of the three editors share. */
  shared: Remark[];
  others: Remark[];
  /** Readings that come from the project's own research files, not from an edition. */
  project: Remark[];
  /** Notes about words that recur through the whole scroll, such as the unit of weight. */
  general: string[];
  checks: ImageCheck[];
  /** Whose reading the Atlas's title follows, where its notes say so. */
  titles: string[];
};

/** The words of every line, and the notes that touch each: its own, and those on a word that recurs. */
export function noteIndex(data: TextData | null) {
  const byWord: Record<string, string[]> = {}, byLemma: Record<string, string[]> = {}, lineWords: Record<string, Word[]> = {};
  if (data) for (const lines of Object.values(data.entries)) for (const line of lines) lineWords[line.ref] = line.w;
  if (data) for (const [id, n] of Object.entries(data.notes)) {
    for (const [line, words] of n.at) for (const i of words) (byWord[`${line}#${i}`] ??= []).push(id);
    for (const lemma of n.lemma ?? []) (byLemma[lemma] ??= []).push(id);
  }
  const notesFor = (line: string, i: number) => {
    const ids = [...(byWord[`${line}#${i}`] ?? [])];
    for (const m of lineWords[line]?.[i]?.m ?? []) for (const id of byLemma[m[1]] ?? []) if (!ids.includes(id)) ids.push(id);
    return ids;
  };
  return { lineWords, notesFor };
}

const wrap: Record<string, [string, string]> = { r: ["[", "]"], x: ["{", "}"], d: ["{{", "}}"], c: ["⟨", "⟩"] };
/** Words as the edition prints them, with its brackets. */
export function signed(words: Word[]) {
  return words.map(w => w.n != null && !w.h.length ? String(w.n) : w.h.map(([text, kind]) => wrap[kind] ? wrap[kind][0] + text + wrap[kind][1] : text).join("")).join(" ");
}

/** The part of a line that belongs to the entry. One line, I 6, ends one entry and
    begins the next. There the full stop of the translation is the border. */
export function ownLine(line: Line): { tr: TrSeg[]; from: number; to: number } {
  const { from, to } = line, before = from > 0, after = to < line.w.length;
  if (!before && !after) return { tr: line.tr, from, to };
  const halves: [TrSeg[], TrSeg[]] = [[], []];
  let past = 0;
  for (const seg of line.tr) {
    const cut = past || typeof seg !== "string" ? -1 : seg.search(/\. /);
    if (cut < 0) halves[past].push(seg);
    else {
      halves[0].push((seg as string).slice(0, cut + 1));
      halves[1].push((seg as string).slice(cut + 2));
      past = 1;
    }
  }
  return { tr: halves[before ? 1 : 0].filter(Boolean), from, to };
}

/** Lines of translation as running text. A word broken at the line end is whole again. */
function runOn(lines: PageLine[]): TrSeg[] {
  const out: TrSeg[] = [];
  const text = (seg: TrSeg) => typeof seg === "string" ? seg : seg[0];
  const put = (seg: TrSeg) => {
    const last = out[out.length - 1];
    // The two halves of a word belong to one phrase.
    if (last && typeof last !== "string" && typeof seg !== "string" && last[1] === seg[1]) out[out.length - 1] = [last[0] + seg[0], last[1]];
    else out.push(seg);
  };
  for (const { tr } of lines) tr.forEach((seg, i) => {
    const last = out[out.length - 1];
    if (i || last === undefined) return put(seg);
    if (!text(last).endsWith("-")) { out.push(" "); return put(seg); }
    const whole = text(last).slice(0, -1), rest = text(seg).replace(/^-/, "");
    out[out.length - 1] = typeof last === "string" ? whole : [whole, last[1]];
    put(typeof seg === "string" ? rest : [rest, seg[1]]);
  });
  return out;
}

/** The image checks inside a note, each with its date, its pictures and all it says about how it was made. */
export function imageChecks(note = ""): { rest: string; checks: Pick<ImageCheck, "made" | "how" | "said">[] } {
  // A second look, at another strip, can follow within the same note.
  const marks = [...note.matchAll(/(?:Manuscript image, exploratory|(CT\d+ [a-z ]+)) \((?=\d+ \w+ \d{4}; )/g)];
  return {
    rest: note.slice(0, marks[0]?.index).trim(),
    checks: marks.map((mark, i) => {
      const text = note.slice(mark.index! + mark[0].length, marks[i + 1]?.index);
      let depth = 1, at = 0;
      while (at < text.length && depth) { depth += text[at] === "(" ? 1 : text[at] === ")" ? -1 : 0; at++; }
      const how = text.slice(0, at - 1);
      return { how, made: how.split(/ \(|, (?:private|one reader|\d+ lightings)/)[0], said: [mark[1], text.slice(at).replace(/^:\s*/, "").trim()].filter(Boolean).join(": ") };
    }),
  };
}

/** "Conder (SWP III, 1883)" is a name and a work. A list of names stays whole. */
function nameAndWork(who: string): [string, string] {
  const parts = /^([^;,(]+?)(?:, (reported by .+)|\s*\(([^()]+)\)|\s+((?:1[89]|20)\d\d.*))$/.exec(who);
  return parts ? [parts[1], parts[2] ?? parts[3] ?? parts[4]] : [who, ""];
}
/** The year is left out where the page reference already gives it. */
function cite(work: string, ref: string) {
  const years = work.match(/\b(?:1[89]|20)\d\d\b/g) ?? [];
  const plainYears = /^[\d\s,;/–-]*$/.test(work);
  return (work && plainYears && years.length && years.every(y => ref.includes(y)) ? [ref] : [work, ref]).filter(Boolean).join(", ") || "no page on file";
}

/** Those with whom an editor shares a remark on this page. */
export const sharers = (page: EntryPage, name: Editor) =>
  EDITORS.filter(other => other !== name && page.shared.some(r => r.name.includes(name) && r.name.includes(other)));

export function entryPage(data: TextData, id: string, notesFor: (line: string, word: number) => string[]): EntryPage | null {
  const lines = data.entries[id];
  if (!lines) return null;
  const page: EntryPage = { lines: [], english: [], seats: { Milik: [], Puech: [], Lefkovits: [] }, shared: [], others: [], project: [], general: [], checks: [], titles: [] };
  let column = lines[0].ref.split(" ")[0];
  for (const line of lines) {
    const [col, no] = line.ref.split(" ");
    page.lines.push({ ref: line.ref, no: col === column ? no : line.ref, w: line.w, ...ownLine(line) });
    column = col;
    // Notes on words that recur through the whole scroll belong to no single entry.
    for (let i = line.from; i < line.to; i++) for (const note of notesFor(line.ref, i)) if (data.notes[note].entry !== id && !page.general.includes(note)) page.general.push(note);
  }
  page.english = runOn(page.lines);
  for (const [note, n] of Object.entries(data.notes)) {
    if (n.entry !== id) continue;
    const label = n.label ?? "", cut = label.lastIndexOf(": ");
    const words = n.at.flatMap(([ref, at]) => { const line = lines.find(l => l.ref === ref); return line ? at.map(i => line.w[i]).filter(Boolean) : []; });
    const about = { note, opening: cut > 0 ? label.slice(0, cut) : label, asks: cut > 0 ? label.slice(cut + 2) : "", words: words.length <= 6 ? words : [] };
    for (const r of n.readings ?? []) {
      // Here the project speaks inside an editor's remark. Its words go under its own name.
      const [, meaning = r.meaning, ours = ""] = /^([^]*?),? but (this pass [^]*)$/.exec(r.meaning) ?? [];
      const secondHand = /\bvia\b|reported by|according to|\bcited (?:by|in)\b|\bquoted\b/i.test(`${r.who} ${r.ref}`);
      const remark = (name: string, work: string): Remark => ({ ...about, reading: r.reading, meaning, name, source: cite(work, r.ref), secondHand });
      const named = /reported by/.test(r.who) ? [] : EDITORS.filter(name => r.who.includes(name));
      if (/^(Research|Phase|Project|Earlier project|The scroll)\b/.test(r.who)) page.project.push(remark("", r.who));
      else if (named.length > 1) page.shared.push(remark(named.slice(0, -1).join(", ") + " and " + named[named.length - 1], r.who));
      else if (named.length) {
        const parts = r.who.split(/;\s*/), own = parts.filter(p => p.startsWith(named[0])), rest = parts.filter(p => !p.startsWith(named[0]));
        page.seats[named[0]].push(remark(named[0], [...own.map(p => p.slice(named[0].length).trim()).filter(Boolean), rest.length ? "with " + rest.join("; ") : ""].filter(Boolean).join(", ")));
      } else page.others.push(remark(...nameAndWork(r.who)));
      if (ours) page.project.push({ ...about, reading: "", meaning: ours, name: "", source: "Reading notes", secondHand: false });
    }
    const { rest, checks } = imageChecks(n.note);
    for (const check of checks) page.checks.push({ ...about, ...check });
    const title = /[Tt]he atlas (title\b(?:\bpp?\.|[^.;])*)/.exec(rest);
    if (title) page.titles.push(`The ${title[1].trim()}.`);
  }
  // Each reader is named once, with all their remarks.
  const voices = [...new Set(page.others.map(r => r.name))];
  page.others.sort((a, b) => voices.indexOf(a.name) - voices.indexOf(b.name));
  return page;
}

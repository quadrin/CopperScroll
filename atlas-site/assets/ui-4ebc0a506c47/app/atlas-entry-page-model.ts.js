/* atlas-entry-page-model.ts */
export const EDITORS = ["Milik", "Puech", "Lefkovits"];
export function noteIndex(data) {
  var _a;
  const byWord = {}, byLemma = {}, lineWords = {};
  if (data) for (const lines of Object.values(data.entries)) for (const line of lines) lineWords[line.ref] = line.w;
  if (data) for (const [id, n] of Object.entries(data.notes)) {
    for (const [line, words] of n.at) for (const i of words) (byWord[_a = `${line}#${i}`] ?? (byWord[_a] = [])).push(id);
    for (const lemma of n.lemma ?? []) (byLemma[lemma] ?? (byLemma[lemma] = [])).push(id);
  }
  const notesFor = (line, i) => {
    const ids = [...byWord[`${line}#${i}`] ?? []];
    for (const m of lineWords[line]?.[i]?.m ?? []) for (const id of byLemma[m[1]] ?? []) if (!ids.includes(id)) ids.push(id);
    return ids;
  };
  return { lineWords, notesFor };
}
const wrap = { r: ["[", "]"], x: ["{", "}"], d: ["{{", "}}"], c: ["⟨", "⟩"] };
export function signed(words) {
  return words.map((w) => w.n != null && !w.h.length ? String(w.n) : w.h.map(([text, kind]) => wrap[kind] ? wrap[kind][0] + text + wrap[kind][1] : text).join("")).join(" ");
}
export function ownLine(line) {
  const { from, to } = line, before = from > 0, after = to < line.w.length;
  if (!before && !after) return { tr: line.tr, from, to };
  const halves = [[], []];
  let past = 0;
  for (const seg of line.tr) {
    const cut = past || typeof seg !== "string" ? -1 : seg.search(/\. /);
    if (cut < 0) halves[past].push(seg);
    else {
      halves[0].push(seg.slice(0, cut + 1));
      halves[1].push(seg.slice(cut + 2));
      past = 1;
    }
  }
  return { tr: halves[before ? 1 : 0].filter(Boolean), from, to };
}
function runOn(lines) {
  const out = [];
  const text = (seg) => typeof seg === "string" ? seg : seg[0];
  const put = (seg) => {
    const last = out[out.length - 1];
    if (last && typeof last !== "string" && typeof seg !== "string" && last[1] === seg[1]) out[out.length - 1] = [last[0] + seg[0], last[1]];
    else out.push(seg);
  };
  for (const { tr } of lines) tr.forEach((seg, i) => {
    const last = out[out.length - 1];
    if (i || last === void 0) return put(seg);
    if (!text(last).endsWith("-")) {
      out.push(" ");
      return put(seg);
    }
    const whole = text(last).slice(0, -1), rest = text(seg).replace(/^-/, "");
    out[out.length - 1] = typeof last === "string" ? whole : [whole, last[1]];
    put(typeof seg === "string" ? rest : [rest, seg[1]]);
  });
  return out;
}
export function imageChecks(note = "") {
  const marks = [...note.matchAll(/(?:Manuscript image, exploratory|(CT\d+ [a-z ]+)) \((?=\d+ \w+ \d{4}; )/g)];
  return {
    rest: note.slice(0, marks[0]?.index).trim(),
    checks: marks.map((mark, i) => {
      const text = note.slice(mark.index + mark[0].length, marks[i + 1]?.index);
      let depth = 1, at = 0;
      while (at < text.length && depth) {
        depth += text[at] === "(" ? 1 : text[at] === ")" ? -1 : 0;
        at++;
      }
      const how = text.slice(0, at - 1);
      return { how, made: how.split(/ \(|, (?:private|one reader|\d+ lightings)/)[0], said: [mark[1], text.slice(at).replace(/^:\s*/, "").trim()].filter(Boolean).join(": ") };
    })
  };
}
function nameAndWork(who) {
  const parts = /^([^;,(]+?)(?:, (reported by .+)|\s*\(([^()]+)\)|\s+((?:1[89]|20)\d\d.*))$/.exec(who);
  return parts ? [parts[1], parts[2] ?? parts[3] ?? parts[4]] : [who, ""];
}
function cite(work, ref) {
  const years = work.match(/\b(?:1[89]|20)\d\d\b/g) ?? [];
  const plainYears = /^[\d\s,;/–-]*$/.test(work);
  return (work && plainYears && years.length && years.every((y) => ref.includes(y)) ? [ref] : [work, ref]).filter(Boolean).join(", ") || "no page on file";
}
export const sharers = (page, name) => EDITORS.filter((other) => other !== name && page.shared.some((r) => r.name.includes(name) && r.name.includes(other)));
export function entryPage(data, id, notesFor) {
  const lines = data.entries[id];
  if (!lines) return null;
  const page = { lines: [], english: [], seats: { Milik: [], Puech: [], Lefkovits: [] }, shared: [], others: [], project: [], general: [], checks: [], titles: [] };
  let column = lines[0].ref.split(" ")[0];
  for (const line of lines) {
    const [col, no] = line.ref.split(" ");
    page.lines.push({ ref: line.ref, no: col === column ? no : line.ref, w: line.w, ...ownLine(line) });
    column = col;
    for (let i = line.from; i < line.to; i++) for (const note of notesFor(line.ref, i)) if (data.notes[note].entry !== id && !page.general.includes(note)) page.general.push(note);
  }
  page.english = runOn(page.lines);
  for (const [note, n] of Object.entries(data.notes)) {
    if (n.entry !== id) continue;
    const label = n.label ?? "", cut = label.lastIndexOf(": ");
    const words = n.at.flatMap(([ref, at]) => {
      const line = lines.find((l) => l.ref === ref);
      return line ? at.map((i) => line.w[i]).filter(Boolean) : [];
    });
    const about = { note, opening: cut > 0 ? label.slice(0, cut) : label, asks: cut > 0 ? label.slice(cut + 2) : "", words: words.length <= 6 ? words : [] };
    for (const r of n.readings ?? []) {
      const [, meaning = r.meaning, ours = ""] = /^([^]*?),? but (this pass [^]*)$/.exec(r.meaning) ?? [];
      const secondHand = /\bvia\b|reported by|according to|\bcited (?:by|in)\b|\bquoted\b/i.test(`${r.who} ${r.ref}`);
      const remark = (name, work) => ({ ...about, reading: r.reading, meaning, name, source: cite(work, r.ref), secondHand });
      const named = /reported by/.test(r.who) ? [] : EDITORS.filter((name) => r.who.includes(name));
      if (/^(Research|Phase|Project|Earlier project|The scroll)\b/.test(r.who)) page.project.push(remark("", r.who));
      else if (named.length > 1) page.shared.push(remark(named.slice(0, -1).join(", ") + " and " + named[named.length - 1], r.who));
      else if (named.length) {
        const parts = r.who.split(/;\s*/), own = parts.filter((p) => p.startsWith(named[0])), rest2 = parts.filter((p) => !p.startsWith(named[0]));
        page.seats[named[0]].push(remark(named[0], [...own.map((p) => p.slice(named[0].length).trim()).filter(Boolean), rest2.length ? "with " + rest2.join("; ") : ""].filter(Boolean).join(", ")));
      } else page.others.push(remark(...nameAndWork(r.who)));
      if (ours) page.project.push({ ...about, reading: "", meaning: ours, name: "", source: "Reading notes", secondHand: false });
    }
    const { rest, checks } = imageChecks(n.note);
    for (const check of checks) page.checks.push({ ...about, ...check });
    const title = /[Tt]he atlas (title\b(?:\bpp?\.|[^.;])*)/.exec(rest);
    if (title) page.titles.push(`The ${title[1].trim()}.`);
  }
  const voices = [...new Set(page.others.map((r) => r.name))];
  page.others.sort((a, b) => voices.indexOf(a.name) - voices.indexOf(b.name));
  return page;
}

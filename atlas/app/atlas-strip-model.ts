import type { Entry } from "./atlas-types";

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
/** Lines in each column. atlas-strip.test.mjs holds these, and the stops, against the text itself. */
export const LINES = [15, 15, 13, 14, 14, 14, 16, 16, 17, 17, 17, 13];

/** An entry on the strip: the lines it takes in its column, and how many run on into the next. */
export type Stop = { id: string; title: string; column: number; first: number; last: number; carried: number; mapped: boolean };

export function stopsOf(entries: Entry[], isMapped: (entry: Entry) => boolean): Stop[] {
  return entries.flatMap(entry => {
    const at = /^([IVX]+)\s+(\d+)\s*(?:[-–]\s*(?:([IVX]+)\s+)?(\d+))?/.exec(entry.lines);
    if (!at) return [];
    const column = ROMAN.indexOf(at[1]), first = +at[2], end = +(at[4] ?? at[2]);
    return [{ id: entry.id, title: entry.title, column, first, last: at[3] ? LINES[column] : end, carried: at[3] ? end : 0, mapped: isMapped(entry) }];
  });
}

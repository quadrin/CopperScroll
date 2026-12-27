/* atlas-strip-model.ts */
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
export const LINES = [15, 15, 13, 14, 14, 14, 16, 16, 17, 17, 17, 13];
export function stopsOf(entries, isMapped) {
  return entries.flatMap((entry) => {
    const at = /^([IVX]+)\s+(\d+)\s*(?:[-–]\s*(?:([IVX]+)\s+)?(\d+))?/.exec(entry.lines);
    if (!at) return [];
    const column = ROMAN.indexOf(at[1]), first = +at[2], end = +(at[4] ?? at[2]);
    return [{ id: entry.id, title: entry.title, column, first, last: at[3] ? LINES[column] : end, carried: at[3] ? end : 0, mapped: isMapped(entry) }];
  });
}

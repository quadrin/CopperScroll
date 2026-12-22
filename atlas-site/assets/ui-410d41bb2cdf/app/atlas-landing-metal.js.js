/* atlas-landing-metal.js */
export const LETTERS = '500 52px Atlas, "Frank Ruhl Libre", "Times New Roman", serif';
export const SCRIPTS = "אΚ";
export function layout(lines, viewport) {
  const phone = viewport.phone ?? (viewport.width < 700 && viewport.width < viewport.height * 1.15);
  const W = phone ? 410 : Math.round(Math.min(1120, Math.max(700, 520 * viewport.width / viewport.height)));
  const scale = viewport.width / W, H = viewport.height / scale;
  const margin = (phone ? 52 : viewport.height <= 480 ? 100 : 70) / scale;
  const right = W - (phone ? 24 : 52), limit = right - (phone ? margin : Math.max(74, margin));
  const close = phone ? 84 : 88;
  const pitch = phone || viewport.height <= 480 ? close : Math.min(112, Math.max(close, 61 + 56 / scale));
  const first = (viewport.roll || 0) / scale + (phone ? 14 : 18) - (pitch - close) / 2;
  const pen = document.createElement("canvas").getContext("2d");
  pen.font = LETTERS;
  const measure = (word) => pen.measureText(word).width;
  const space = measure(" ") * 1.15;
  const rows = [], targets = [], columns = [];
  for (const { column, line, words } of lines) {
    if (columns.at(-1)?.column !== column) {
      if (rows.length) rows.push(null);
      columns.push({ column, y: first + rows.length * pitch });
    }
    const sizes = words.map(measure);
    const full = sizes.reduce((a, b) => a + b + space, -space);
    const rowCount = Math.min(words.length, Math.max(1, Math.ceil(full / (limit * (phone ? 1.14 : 1.12)))));
    let start = 0, remaining = full;
    for (let r = rowCount; r > 0; r--) {
      const goal = remaining / r;
      let end = start + 1, length = sizes[start];
      while (end <= words.length - r) {
        const next = length + space + sizes[end];
        if (r > 1 && Math.abs(next - goal) > Math.abs(length - goal)) break;
        length = next;
        end++;
      }
      const ratio = Math.min(1, limit / length), y = first + (rows.length + 0.5) * pitch, cut = [];
      let x = right;
      for (let i = start; i < end; i++) {
        const left = x - sizes[i] * ratio;
        if (words[i].trim()) {
          cut.push({ text: words[i], x, width: sizes[i] * ratio });
          targets.push({
            index: targets.length,
            shown: words[i],
            column,
            line,
            left: left - space * ratio / 2,
            right: x + space * ratio / 2,
            y
          });
        }
        x = left - space * ratio;
      }
      rows.push({ column, line, words: cut });
      remaining -= length + space;
      start = end;
    }
  }
  return {
    W,
    H,
    rows,
    targets,
    columns,
    right,
    limit,
    pitch,
    first,
    phone,
    reach: close * 0.44,
    font: LETTERS,
    stroke: 3.4,
    base: pitch * 0.5 + 17,
    length: Math.max(H, first + rows.length * pitch + (phone ? 90 : 70))
  };
}

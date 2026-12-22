import { areas, type Placement } from "./atlas-scholars-data";

// The edges of textures/land.webp, which is north up in web Mercator and 1.8 times as wide as high.
const west = 34.94, east = 35.64, south = 31.6345, north = 31.965, shape = 1.8;
const up = (lat: number) => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
const part = (value: number) => `${(value * 100).toFixed(2)}%`;

export function spokenPlace([, place, say]: Placement) {
  if (say === "none") return "Nothing recorded in the Atlas’s notes.";
  if (!place) return "Not located.";
  const words = place[0].toUpperCase() + place.slice(1).replace(/\.$/, "");
  return say === "perhaps" && !/\b(perhaps|presumably|probabl[ey]|possibl[ey]|might|tentativ|hypothes[ei]s|question mark|not quite sure|for lack of)|\(\?\)/i.test(words) ? `${words} (perhaps).` : `${words}.`;
}

/** The circle an area belongs to. The Temple stands in Jerusalem's. */
export const circleOf = (area: string | null) => area === "temple" ? "jerusalem" : area;

/** What one map draws, and the same in words, with what it cannot draw. */
export function tally(at: Placement[]) {
  const count = (test: (p: Placement) => boolean) => at.filter(test).length;
  const all = [...new Set(at.flatMap(p => circleOf(p[0]) ?? []))]
    .map(id => ({ id, count: count(p => circleOf(p[0]) === id), area: areas[id] })).sort((a, b) => b.count - a.count);
  const drawn = all.flatMap(({ id, count, area: [name, within, lon, lat] }) => {
    if (lon === null || lat === null) return [];
    const x = (lon - west) / (east - west), y = (up(north) - up(lat)) / (up(north) - up(south));
    // Beyond the picture an area stands at its edge and points the way: 0 is north, 90 east.
    const past = (n: number) => n - Math.min(1, Math.max(0, n)), far = past(x) || past(y);
    return [{ id, name, within, count, left: part(x), top: part(y),
      turn: far ? Math.round(Math.atan2(past(x) * shape, -past(y)) * 180 / Math.PI) : null }];
  });
  // Each entry is counted once: in a circle, in words, or as missing.
  const rest = [...all.filter(a => a.area[2] === null).map(a => [a.count, a.area[1]] as const),
    [count(p => p[2] === "open"), "not located"] as const, [count(p => p[2] === "none"), "not in the Atlas’s notes"] as const];
  // A long tail of single entries would bury the pattern. The table names them all.
  const alone = drawn.filter(area => area.count === 1).length, tail = alone > 3, temple = count(p => p[0] === "temple");
  const placed = drawn.filter(area => !tail || area.count > 1).map((area, i) =>
    `${area.count}${i ? "" : " entries"} ${area.within}${area.id === "jerusalem" ? ` (${temple} ${areas.temple[1]})` : ""}`);
  if (tail) placed.push(`${alone} more, each at a place of its own`);
  const undrawn = rest.filter(([n]) => n).map(([n, why]) => `${n} ${why}`).join(", ");
  const perhaps = count(p => p[2] === "perhaps");
  return { drawn, temple, placed: `${placed.join(", ")}.`, rest: `${undrawn && `Not drawn: ${undrawn}. `}${perhaps} are only a “perhaps”.` };
}

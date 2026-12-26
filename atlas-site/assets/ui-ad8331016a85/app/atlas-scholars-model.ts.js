/* atlas-scholars-model.ts */
import { areas } from "/CopperScroll/atlas-site/assets/ui-ad8331016a85/app/atlas-scholars-data.ts.js";
const west = 34.94, east = 35.64, south = 31.6345, north = 31.965, shape = 1.8;
const up = (lat) => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
const part = (value) => `${(value * 100).toFixed(2)}%`;
export function spokenPlace([, place, say]) {
  if (say === "none") return "Nothing recorded in the Atlas’s notes.";
  if (!place) return "Not located.";
  const words = place[0].toUpperCase() + place.slice(1).replace(/\.$/, "");
  return say === "perhaps" && !/\b(perhaps|presumably|probabl[ey]|possibl[ey]|might|tentativ|hypothes[ei]s|question mark|not quite sure|for lack of)|\(\?\)/i.test(words) ? `${words} (perhaps).` : `${words}.`;
}
export const circleOf = (area) => area === "temple" ? "jerusalem" : area;
export function tally(at) {
  const count = (test) => at.filter(test).length;
  const all = [...new Set(at.flatMap((p) => circleOf(p[0]) ?? []))].map((id) => ({ id, count: count((p) => circleOf(p[0]) === id), area: areas[id] })).sort((a, b) => b.count - a.count);
  const drawn = all.flatMap(({ id, count: count2, area: [name, within, lon, lat] }) => {
    if (lon === null || lat === null) return [];
    const x = (lon - west) / (east - west), y = (up(north) - up(lat)) / (up(north) - up(south));
    const past = (n) => n - Math.min(1, Math.max(0, n)), far = past(x) || past(y);
    return [{
      id,
      name,
      within,
      count: count2,
      left: part(x),
      top: part(y),
      turn: far ? Math.round(Math.atan2(past(x) * shape, -past(y)) * 180 / Math.PI) : null
    }];
  });
  const rest = [
    ...all.filter((a) => a.area[2] === null).map((a) => [a.count, a.area[1]]),
    [count((p) => p[2] === "open"), "not located"],
    [count((p) => p[2] === "none"), "not in the Atlas’s notes"]
  ];
  const alone = drawn.filter((area) => area.count === 1).length, tail = alone > 3, temple = count((p) => p[0] === "temple");
  const placed = drawn.filter((area) => !tail || area.count > 1).map((area, i) => `${area.count}${i ? "" : " entries"} ${area.within}${area.id === "jerusalem" ? ` (${temple} ${areas.temple[1]})` : ""}`);
  if (tail) placed.push(`${alone} more, each at a place of its own`);
  const undrawn = rest.filter(([n]) => n).map(([n, why]) => `${n} ${why}`).join(", ");
  const perhaps = count((p) => p[2] === "perhaps");
  return { drawn, temple, placed: `${placed.join(", ")}.`, rest: `${undrawn && `Not drawn: ${undrawn}. `}${perhaps} are only a “perhaps”.` };
}

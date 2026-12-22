import assert from "node:assert/strict";
import test from "node:test";
import data from "./atlas-data.json" with { type: "json" };
import { areas, scholars } from "./atlas-scholars-data.ts";
import { circleOf, spokenPlace, tally } from "./atlas-scholars-model.ts";

const withheld = data.places.filter(p => p.locationStatus === "withheld");

test("each scholar has one line for every entry", () => {
  assert.deepEqual(scholars.map(s => s.name), ["Allegro", "Milik", "Pixner", "Puech"]);
  for (const { name, at } of scholars) {
    assert.equal(at.length, data.entries.length, name);
    at.forEach(([area, place, say], i) => {
      const entry = `${name}, entry ${data.entries[i].id}`;
      assert.equal(area === null, say === "open" || say === "none", entry);
      if (area) assert.ok(areas[area], entry);
      if (!place) assert.ok(say === "none" || say === "open", entry);
      assert.match(spokenPlace(at[i]), /\.$/, entry);
    });
  }
});

test("a map and its sentence count every entry once", () => {
  for (const { name, at } of scholars) {
    const { drawn, placed, rest } = tally(at);
    const sum = text => [...text.replace(/\(.*?\)/g, "").matchAll(/(?:^|, )\s*(\d+) /g)].reduce((n, [, x]) => n + Number(x), 0);
    const undrawn = rest.replace(/^Not drawn:|\d+ are only.*/g, "");
    assert.equal(sum(placed), drawn.reduce((n, area) => n + area.count, 0), placed);
    assert.equal(sum(placed) + sum(undrawn), at.length, `${name}: ${placed} ${rest}`);
  }
});

test("every circle has a name, and one beyond the picture points to its place", () => {
  const all = new Map(scholars.flatMap(({ at }) => tally(at).drawn.map(area => [area.id, area])));
  for (const area of all.values()) assert.ok(area.name, area.id);
  const turns = Object.fromEntries([...all.values()].filter(area => area.turn !== null).map(area => [area.id, area.turn]));
  for (const north of ["carmel", "gerizim", "beth_shean", "yarmuk"]) assert.ok(Math.abs(turns[north]) < 20, north);
  for (const south of ["hebron", "masada"]) assert.equal(Math.abs(turns[south]), 180, south);
  assert.equal(turns.nebo, 90);
  assert.equal(Object.keys(turns).length, 7);
});

test("circles are areas, and none marks a place the Atlas withholds", () => {
  for (const [id, [, , lon, lat]] of Object.entries(areas)) {
    assert.equal(lon === null, lat === null, id);
    if (lon === null) continue;
    // No finer than about a kilometre.
    for (const at of [lon, lat]) assert.ok(Math.abs(at * 1000 - Math.round(at * 1000)) < 1e-6, id);
  }
  assert.ok(withheld.length);
  assert.equal(circleOf("temple"), "jerusalem");
  assert.equal(circleOf(null), null);
});

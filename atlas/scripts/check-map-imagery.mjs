// Offline fixture for the modern detail layer and MapLibre's parent-tile fallback.
// Run with node --experimental-strip-types scripts/check-map-imagery.mjs
import assert from "node:assert/strict";
import {groundDetail, imageryRequest, imagerySource, registerImagery} from "../app/atlas-imagery.ts";

assert.equal(groundDetail.minzoom, 15.5);
assert.equal(groundDetail.source, "satellite");
const tile = (level, y, x) => imagerySource.tiles[0].replace("{z}", level).replace("{y}", y).replace("{x}", x);
const base = tile(18, 16, 32);
assert.equal(imageryRequest(base).url, base);
let load;
registerImagery({addProtocol(name, handler) {
  assert.equal(name, "atlas-fine");
  load = (row, col) => handler(imageryRequest(tile(19, row, col)), new AbortController());
}});

const calls = [], original = globalThis.fetch;
globalThis.fetch = async url => {
  calls.push(url);
  if (url.includes("/tilemap/19/32/64/16/16?")) {
    // Adjusted grid and mixed coverage. Row 33, column 66 alone is available.
    return Response.json({location:{top:33,left:65,width:2,height:2},data:[0,1,0,0]});
  }
  if (url === tile(19, 33, 66)) return new Response(new Uint8Array([1,2,3]));
  throw Error("Network unavailable");
};
try {
  const [fine] = await Promise.all([
    load(33, 66), assert.rejects(load(34, 65), {status:404}), assert.rejects(load(32, 64), {status:404})
  ]);
  assert.deepEqual([...new Uint8Array(fine.data)], [1,2,3]);
  assert.equal(calls.length, 2, "One shared coverage grid and one real tile");
  assert.equal(calls[1], tile(19, 33, 66));
  await assert.rejects(load(81, 65), {status:404});
  await assert.rejects(load(81, 65), {status:404});
  assert.equal(calls.length, 4, "A failed grid may be retried");
  assert.ok(calls.slice(2).every(url=>url.includes("/tilemap/")));
  console.log("PASS native scale, mixed coverage, parent fallback and retry");
} finally {
  globalThis.fetch = original;
}

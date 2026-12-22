import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {explorerFromHash,explorerHash} from "./atlas-explorer-model.ts";
import {areaOf} from "./atlas-air.ts";

const {entries,places}=JSON.parse(readFileSync(new URL("./atlas-data.json",import.meta.url)));
const first=id=>entries.find(entry=>entry.id===id)?.candidates[0]?.placeId??null;

test("the view from the air has an address of its own, on the 3D view only",()=>{
  const state=explorerFromHash("#entry-21/3d?view=air",first);
  assert.equal(state?.mode,"3d");assert.equal(state?.air,true);
  assert.equal(explorerHash(state),"#entry-21/3d?view=air");
  assert.ok(!explorerFromHash("#entry-21/3d",first)?.air);
  for(const wrong of ["#entry-21/2d?view=air","#entry-21/scroll?view=air","#entry-21/3d?view=moon"])assert.equal(explorerFromHash(wrong,first),null,wrong);
});

test("the two areas hold the places near them, and none without a spot",()=>{
  for(const place of places){
    const area=areaOf(place);
    if(place.lat===null)assert.equal(area,null,place.id);
    else if(place.region==="jerusalem")assert.equal(area,"jerusalem",place.id);
    else if(place.region==="jericho"||place.region==="qumran")assert.equal(area,"jericho",place.id);
    else assert.equal(area,null,place.id);
  }
  // “Most of the proposed places lie” in the two areas: the note on the map says so.
  const located=places.filter(place=>place.lat!==null);
  assert.ok(located.filter(areaOf).length>located.length/2);
});

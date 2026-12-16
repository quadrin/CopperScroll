import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {defaultCandidate} from "./atlas-selection.ts";

const {entries}=JSON.parse(readFileSync(new URL("./atlas-data.json",import.meta.url)));
for(const entry of entries){
  const result=defaultCandidate(entry.candidates);
  assert.equal(result,entry.candidates.find(c=>c.status!=="eliminated"));
  for(const retired of entry.candidates.filter(c=>c.status==="eliminated")){
    assert.equal(defaultCandidate(entry.candidates,retired.placeId),result);
  }
}
for(const [entry,id] of [["16","hyrcania"],["40","beth_horon"]]){
  assert.equal(defaultCandidate(entries.find(e=>e.id===entry).candidates)?.placeId,id);
}
assert.equal(defaultCandidate([{placeId:"historical",status:"eliminated"}]),undefined);
console.log("Candidate defaults checked across all 61 slots.");

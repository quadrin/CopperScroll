// Offline checks for interpolated contour position and texture continuity.
// Run with node --experimental-strip-types scripts/check-drawn-relief.mjs
import assert from "node:assert/strict";
import {border,demLevel,drawRelief,side} from "../app/atlas-drawn-relief.ts";

function plane(x,y,z,origin,gradient){
  const span=side/2**(z-demLevel), n=span+2*border;
  const heights=Float32Array.from({length:n*n},(_,k)=>origin+gradient*(k%n-border+.5));
  const copy=heights.slice();
  const tile=drawRelief(x,y,z,heights,1);
  assert.deepEqual(heights,copy);
  assert.equal(tile.length,4*side*side);
  assert(tile.every((v,i)=>i%4!==3||v===255));
  return tile;
}
const x=156863,y=106623;
// The plane rises 10 m per display tile, crossing 5 m and 10 m
// at 1/4 and 3/4 of its width. Grain cannot shift either line.
const tile=plane(x,y,18,2.5,10/16);
assert.deepEqual(plane(x,y,18,2.5,10/16),tile);
const column=i=>{
  let sum=0;
  for(let j=0;j<side;j++)sum+=tile[4*(j*side+i)+1];
  return sum/side;
};
for(const center of [128,384]){
  const dark=Math.min(column(center-1),column(center));
  assert(dark+14<Math.min(column(center-5),column(center+5)),"5 m contour off its expected position");
}
// The boundary between tiles must not create a vertical band across a flat surface.
const left=plane(x,y,18,-405,0),right=plane(x+1,y,18,-405,0);
let seam=0,adjacent=0;
for(let j=0;j<side;j++){
  const k=j*side*4;
  seam+=Math.abs(left[k+side*4-4]-right[k]);
  adjacent+=Math.abs(right[k+4]-right[k]);
}
assert(seam<adjacent*1.4);
for(const zoom of [15,19,22])plane(x,y,zoom,0,.5);
console.log("PASS contours, stable redraw, intact heights, adjacent tiles and close zoom");

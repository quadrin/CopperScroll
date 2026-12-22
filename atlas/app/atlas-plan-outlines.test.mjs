import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {outlineRaster} from './atlas-plan-outlines.ts';

const plans=JSON.parse(readFileSync(new URL('./atlas-traced-plans.json',import.meta.url),'utf8'));
const {cols,rows,rle}=plans['qumran-settlement'].elements.find(e=>e.id==='walls-filled').geometry;
const walls=new Uint8Array(cols*rows);
(typeof rle==='string'?rle.split(/[\s,]+/).filter(Boolean).map(Number):rle).reduce(([at,on],run)=>{if(on)walls.fill(1,at,at+run);return [at+run,!on];},[0,false]);
const drawn=outlineRaster(walls,cols,rows),rings=drawn.walls.flatMap(w=>[w.outer,...w.holes]);

// Separate patches of cells that hold a value. Walls also join where cells touch at a corner.
function patches(mask,w,h,value,corners){
  const seen=new Uint8Array(mask.length),found=[];
  for(let start=0;start<mask.length;start++){
    if(seen[start]||mask[start]!==value)continue;
    const todo=[start];let edge=false;seen[start]=1;
    while(todo.length){
      const c=todo.pop(),x=c%w,y=(c-x)/w;if(!x||!y||x===w-1||y===h-1)edge=true;
      for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){
        if((!dx&&!dy)||(dx&&dy&&!corners)||x+dx<0||y+dy<0||x+dx>=w||y+dy>=h)continue;
        const n=(y+dy)*w+x+dx;if(!seen[n]&&mask[n]===value){seen[n]=1;todo.push(n);}
      }
    }
    found.push(edge);
  }
  return found;
}
// The lines painted back onto the cells, by the middle of each cell.
function paint(all,w,h){
  const mask=new Uint8Array(w*h);
  for(let y=0;y<h;y++){
    const cuts=[];
    for(const r of all)r.forEach((a,i)=>{const b=r[(i+1)%r.length];if((a[1]>y+.5)!==(b[1]>y+.5))cuts.push(a[0]+(y+.5-a[1])/(b[1]-a[1])*(b[0]-a[0]));});
    cuts.sort((a,b)=>a-b);
    for(let i=0;i<cuts.length;i+=2)for(let x=Math.ceil(cuts[i]-.5);x+.5<cuts[i+1];x++)mask[y*w+x]=1;
  }
  return mask;
}
const sides=all=>all.flatMap(r=>r.map((a,i)=>[a,r[(i+1)%r.length]]));
const away=([x,y],[[ax,ay],[bx,by]])=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(ax+dx*t-x,ay+dy*t-y);};

test('The outlines keep every separate wall and every enclosed space of the Qumran plan',()=>{
  assert.equal(drawn.walls.length,patches(walls,cols,rows,1,true).length);
  assert.equal(drawn.walls.reduce((n,w)=>n+w.holes.length,0),patches(walls,cols,rows,0,false).filter(edge=>!edge).length);
  assert.deepEqual([drawn.walls.length,rings.length-drawn.walls.length],[45,33]);
});

test('No outline crosses itself or another',()=>{
  const all=sides(rings),turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  for(let i=0;i<all.length;i++)for(let k=i+1;k<all.length;k++){
    const [a,b]=all[i],[c,d]=all[k];
    if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0]))continue;
    assert(!(turn(a,b,c)*turn(a,b,d)<-1e-9&&turn(c,d,a)*turn(c,d,b)<-1e-9),`${a} ${b} crosses ${c} ${d}`);
  }
});

test('No outline is more than one cell from the edge of the traced cells, nor the edge from it',()=>{
  const edge=[],full=(x,y)=>x>=0&&y>=0&&x<cols&&y<rows&&walls[y*cols+x]===1;
  for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
    if(full(x,y)!==full(x-1,y))edge.push([[x,y],[x,y+1]]);
    if(full(x,y)!==full(x,y-1))edge.push([[x,y],[x+1,y]]);
  }
  const farthest=(from,to)=>{
    const near=new Map();
    for(const s of to){const [[ax,ay],[bx,by]]=s,n=Math.ceil(Math.hypot(bx-ax,by-ay))+1;for(let i=0;i<=n;i++){const k=`${Math.floor((ax+(bx-ax)*i/n)/3)},${Math.floor((ay+(by-ay)*i/n)/3)}`;near.has(k)?near.get(k).add(s):near.set(k,new Set([s]));}}
    let most=0;
    for(const [a,b] of from){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*4)||1;for(let i=0;i<n;i++){
      const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];let least=9;
      for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)for(const s of near.get(`${Math.floor(p[0]/3)+u},${Math.floor(p[1]/3)+v}`)??[])least=Math.min(least,away(p,s));
      most=Math.max(most,least);
    }}
    return most;
  };
  assert(farthest(edge,sides(rings))<=1+1e-6);
  assert(farthest(sides(rings),edge)<=1+1e-6);
  assert(drawn.moved<=1+1e-6);
});

test('Painted back onto the cells, the outlines cover the traced walls',()=>{
  const back=paint(rings,cols,rows);let both=0,either=0;
  for(let i=0;i<walls.length;i++){both+=walls[i]&back[i];either+=walls[i]|back[i];}
  assert(both/either>.96,`${both} of ${either} cells`);
});

test('A long wall across the grid gets straight sides and four corners, and a level one stays as it is',()=>{
  const w=60,h=60,slope=.31,wall=[[8,10],[52,10+44*slope],[52-4*slope,14+44*slope],[8-4*slope,14]],slanting=outlineRaster(paint([wall],w,h),w,h);
  assert.equal(slanting.walls.length,1);assert.equal(slanting.walls[0].outer.length,4);assert(slanting.moved<1);
  const level=outlineRaster(paint([[[5,5],[40,5],[40,9],[5,9]]],w,h),w,h);
  assert.deepEqual(new Set(level.walls[0].outer.map(p=>String(p.map(v=>+v.toFixed(6))))),new Set(['5,5','40,5','40,9','5,9']));assert(level.moved<1e-6);
});

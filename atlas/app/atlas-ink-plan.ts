// A traced plan as a drawing: plain solids with straight edges, the lines a pen runs
// along them, and the solids that throw a shadow. Everything is in the plan's own frame,
// centred as buildModel centres it: metres, x east, z south, the ground at y = 0.
import * as T from 'three';
import {decodeRaster,elementPoints,type TracedElement,type TracedPlan} from './atlas-traced';
import {TRACED_HEIGHTS} from './atlas-model-geometry';
import {outlineRaster,type Point} from './atlas-plan-outlines';
import tracedData from './atlas-traced-plans.json';

// A closed ring of points, or a course, which keeps the box around it once that is asked for.
type Ring=Point[]&{box?:[number,number,number,number]};
// What a face is, which decides its two colours (atlas-ink.ts holds the paint).
export const TONE={top:0,face:1,plaster:2,tread:3,dash:4,rim:5} as const;
// How a line lies. An edge stands clear on both sides. A foot runs along the bottom of a face, on its
// outer side. A mark lies on a flat surface and a seam on an upright one, on both sides of their course.
const EDGE=0,FOOT=1,MARK=2,SEAM=3;
export type InkPart={id:string;position:number[];normal:number[];tone:number[];solid:boolean};
// A plain prism that keeps the sun off what lies up to `drop` metres below y = 0.
export type InkCaster={rings:Ring[];low:number;high:number;drop:number};
export type InkDrawing={parts:InkPart[];
 // Ten numbers a line: both ends, the pen's weight, how it lies, how far off the next line is, and
 // the height of the face it is the foot of.
 lines:number[];
 casters:InkCaster[];
 // The openings in the ground, and the plan's centre in its own coordinates.
 pools:Ring[];centre:Point;
 // The farthest any wall line was moved to make it straight, in metres.
 straightened:number;walls:number};

// No wall height is published, so every wall is cut here, a little above the highest step a walker takes.
export const CUT=.62;
// A pool's kerb and a channel's sides and bed keep the heights and widths of the smooth model.
const KERB={height:.135,width:.39},CHANNEL={side:.54,bed:.21,lining:.135};
const DASH={length:1,gap:.62,lift:.012};
// A shadow begins this far down the light from the solid that throws it, so that the solid's own lit faces stay clear of it.
export const SET=.03;

const plans=tracedData as unknown as Record<string,TracedPlan>;
const area=(r:Ring)=>r.reduce((sum,p,i)=>{const q=r[(i+1)%r.length];return sum+p[0]*q[1]-q[0]*p[1];},0)/2;
// Seen from above every outer ring runs clockwise, so that a face looks out to the left of its course.
const outward=(r:Ring)=>area(r)<0?[...r].reverse():r;
const along=(a:Point,b:Point,t:number):Point=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const left=(a:Point,b:Point):Point=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return[z/l,-x/l];};
const shift=(p:Point,n:Point,by:number):Point=>[p[0]+n[0]*by,p[1]+n[1]*by];
function within([x,z]:Point,rings:Ring[]){
 let hit=false;
 for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[c,d]=r[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;}
 return hit;
}
// Whether two rings, or a line and a ring, lie clear of each other by their boxes: the cheap first question.
function boxOf(r:Ring){
 if(r.box)return r.box;
 const b=r.box=[Infinity,-Infinity,Infinity,-Infinity];for(const [x,z] of r){if(x<b[0])b[0]=x;if(x>b[1])b[1]=x;if(z<b[2])b[2]=z;if(z>b[3])b[3]=z;}
 return b;
}
function apart(a:Ring,b:Ring){const m=boxOf(a),n=boxOf(b);return m[0]>=n[1]||n[0]>=m[1]||m[2]>=n[3]||n[2]>=m[3];}
function clear([ax,az]:Point,[bx,bz]:Point,r:Ring){const n=boxOf(r);return ax<=n[0]&&bx<=n[0]||ax>=n[1]&&bx>=n[1]||az<=n[2]&&bz<=n[2]||az>=n[3]&&bz>=n[3];}
// The parts of a→b that run inside the rings, as spans of 0…1, and the parts that do not.
type Span=[number,number];
function spans(a:Point,b:Point,all:Ring[]):Span[]{
 const rings=all.filter(r=>!clear(a,b,r));if(!rings.length)return[];
 const cuts=[0,1],out:Span[]=[],x=b[0]-a[0],z=b[1]-a[1];
 for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){
  const p=r[j],u=r[i][0]-p[0],v=r[i][1]-p[1],d=x*v-z*u;if(Math.abs(d)<1e-12)continue;
  const t=((p[0]-a[0])*v-(p[1]-a[1])*u)/d,s=((p[0]-a[0])*z-(p[1]-a[1])*x)/d;
  if(t>0&&t<1&&s>=0&&s<=1)cuts.push(t);
 }
 cuts.sort((m,n)=>m-n);
 for(let i=1;i<cuts.length;i++){
  const from=cuts[i-1],to=cuts[i];if(to-from<1e-5||!within(along(a,b,(from+to)/2),rings))continue;
  const last=out[out.length-1];if(last&&from-last[1]<1e-5)last[1]=to;else out.push([from,to]);
 }
 return out;
}
function rest(taken:Span[]):Span[]{
 const out:Span[]=[];let at=0;
 for(const [from,to] of [...taken].sort((m,n)=>m[0]-n[0])){if(from-at>1e-5)out.push([at,from]);at=Math.max(at,to);}
 if(1-at>1e-5)out.push([at,1]);
 return out;
}
// Convex pieces. A piece is cut by the line p→q; its inner side is the right one, as in a clockwise ring.
function half(piece:Ring,p:Point,q:Point,inner:boolean):Ring{
 const n=left(p,q),depth=(m:Point)=>((m[0]-p[0])*n[0]+(m[1]-p[1])*n[1])*(inner?-1:1),out:Ring=[];
 piece.forEach((a,i)=>{
  const b=piece[(i+1)%piece.length],s=depth(a),t=depth(b);
  if(s>=-1e-9)out.push(a);
  if((s>1e-9&&t<-1e-9)||(s<-1e-9&&t>1e-9))out.push(along(a,b,s/(s-t)));
 });
 return out.length>2&&Math.abs(area(out))>1e-7?out:[];
}
const common=(piece:Ring,by:Ring)=>apart(piece,by)?[]:by.reduce((r,p,i)=>r.length?half(r,p,by[(i+1)%by.length],true):r,piece);
function without(piece:Ring,by:Ring):Ring[]{
 if(!common(piece,by).length)return[piece];
 const out:Ring[]=[];let inner=piece;
 by.forEach((p,i)=>{const q=by[(i+1)%by.length],off=inner.length?half(inner,p,q,false):[];if(off.length)out.push(off);inner=inner.length?half(inner,p,q,true):inner;});
 return out;
}
function hull(points:Ring):Ring{
 const sorted=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),turn=(o:Point,a:Point,b:Point)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const side=(list:Ring)=>{const out:Ring=[];for(const p of list){while(out.length>1&&turn(out[out.length-2],out[out.length-1],p)<=0)out.pop();out.push(p);}out.pop();return out;};
 return outward([...side(sorted),...side([...sorted].reverse())]);
}
// A ring moved outward by a width, corners mitred.
const grown=(r:Ring,by:number):Ring=>r.map((p,i)=>{
 const m=left(r[(i+r.length-1)%r.length],p),n=left(p,r[(i+1)%r.length]),k=by/Math.max(.35,1+m[0]*n[0]+m[1]*n[1]);
 return[p[0]+(m[0]+n[0])*k,p[1]+(m[1]+n[1])*k];
});
// A polygon with holes as triangles, each clockwise, by the places of their corners in the list of all its points.
// Points that lie exactly in one line would be passed over, which leaves hairline seams, so the cutting is done on
// points moved by a hundredth of a millimetre.
export function triangles(rings:Ring[]):number[][]{
 let n=0;const moved=rings.map(r=>r.map(([x,z])=>{n++;return new T.Vector2(x+Math.sin(n*12.9898)*1e-5,z+Math.sin(n*78.233)*1e-5);})),all=moved.flat();
 return T.ShapeUtils.triangulateShape(moved[0],moved.slice(1)).map(([i,j,k])=>{const a=all[i],b=all[j],c=all[k];return (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)<0?[i,k,j]:[i,j,k];});
}
export function fill(rings:Ring[]):Ring[]{const all=rings.flat();return triangles(rings).map(t=>t.map(i=>all[i]));}
// Where two pieces of one solid meet, a strip of two millimetres inside the joint lets no light through between them.
const joints=(pieces:Ring[]):Ring[]=>pieces.flatMap((r,i)=>r.flatMap((p,k)=>{
 const q=r[(k+1)%r.length],n=left(p,q),l=Math.hypot(q[0]-p[0],q[1]-p[1]),end=.004/l;
 return pieces.slice(i+1).flatMap(o=>spans(shift(p,n,.002),shift(q,n,.002),[o])).filter(([s,t])=>t-s>4*end).map(([s,t]):Ring=>{
  const a=along(p,q,s+end),b=along(p,q,t-end);return[shift(a,n,.001),shift(b,n,.001),shift(b,n,-.001),shift(a,n,-.001)];
 });
}));
// The pools were traced along the inner faces of the walls. Where a face already runs beside a pool's
// edge it is led along that edge, so that the two make one. A wall's face looks into the pool
// (sense -1); steps fill the pool and look out of it (sense 1), and keep their four corners.
const REACH=.3;
type Beside={rim:Ring;edge:number;at:Point;off:number};
function fitted(ring:Ring,rims:Ring[],sense:1|-1):Ring{
 const near=rims.filter(r=>!apart(ring,grown(r,REACH)));if(!near.length)return ring;
 const alike=(m:Point,n:Point)=>(m[0]*n[0]+m[1]*n[1])*sense>.8,far=(p:Point,q:Point)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 // The edge of a pool that the face a→o runs beside, and where a comes to lie on it.
 const beside=(a:Point,o:Point,n:Point)=>{
  let best:Beside|undefined;
  for(const rim of near)rim.forEach((p,edge)=>{
   const q=rim[(edge+1)%rim.length],m=left(p,q),l=far(p,q),off=Math.abs((a[0]-p[0])*m[0]+(a[1]-p[1])*m[1]);if(off>(best?best.off:REACH)||!alike(n,m))return;
   const on=(v:Point)=>((v[0]-p[0])*(q[0]-p[0])+(v[1]-p[1])*(q[1]-p[1]))/l,s=on(a),t=on(o),past=Math.min(l,2.5);
   if(s>-past&&s<l+past&&Math.min(Math.max(s,t),l)-Math.max(Math.min(s,t),0)>.15)best={rim,edge,off,at:far(a,p)<.15||Math.abs(s)<.15?p:Math.abs(s-l)<.15?q:along(p,q,s/l)};
  });
  return best;
 };
 // Between two edges of one pool that follow each other lie its corners, one or a few close together.
 const corners=(at:Point,m?:Beside,n?:Beside):Ring=>{
  if(!m||!n||m.rim!==n.rim)return[];
  const {rim}=m,all=rim.length,count=((n.edge-m.edge)*sense+all)%all;if(!count||count>3)return[];
  const list=Array.from({length:count},(_,k)=>rim[(sense>0?m.edge+1+k:m.edge-k+all)%all]);return count===1||list.every(p=>far(p,at)<.7)?list:[];
 };
 const met=ring.map((a,i)=>{const z=ring[(i+ring.length-1)%ring.length],b=ring[(i+1)%ring.length];return [beside(a,z,left(z,a)),beside(a,b,left(a,b))] as const;}),out:Ring=[];
 ring.forEach((a,i)=>{
  const [m,n]=met[i],[u,v]=met[(i+1)%ring.length],b=ring[(i+1)%ring.length];
  const own=corners(a,m,n);if(own.length)out.push(...own);else out.push((m&&(!n||m.off<n.off)?m.at:n?.at)??a);if(sense>0)return;
  const passed:[number,Point][]=[],after=left(a,b),length=far(a,b),turned=length<1&&!n&&!u?corners(a,m,v):[];turned.forEach(p=>passed.push([0,p]));
  for(const rim of near)rim.forEach((p,k)=>{
   if(!alike(after,left(p,rim[(k+1)%rim.length]))&&!alike(after,left(rim[(k+rim.length-1)%rim.length],p)))return;
   const t=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/length;if(t>0&&t<length&&Math.abs((p[0]-a[0])*after[0]+(p[1]-a[1])*after[1])<REACH)passed.push([t,p]);
  });
  out.push(...passed.sort((s,t)=>s[0]-t[0]).map(s=>s[1]));
 });
 if(sense>0)return out;
 // No point twice, and no line that runs out and straight back.
 for(let i=0;i<out.length&&out.length>2;){
  const a=out[(i+out.length-1)%out.length],b=out[i],c=out[(i+1)%out.length],x=b[0]-a[0],z=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1];
  if(Math.hypot(x,z)<1e-6||(Math.abs(x*v-z*u)<1e-7&&x*u+z*v<=0)){out.splice(i,1);i=Math.max(0,i-2);}else i++;
 }
 return out;
}
// The stretch of a→b that p→q covers, when both lie on one line.
function shared(a:Point,b:Point,p:Point,q:Point):Span|null{
 const n=left(a,b),l=Math.hypot(b[0]-a[0],b[1]-a[1]),off=(m:Point)=>Math.abs((m[0]-a[0])*n[0]+(m[1]-a[1])*n[1]),at=(m:Point)=>((m[0]-a[0])*(b[0]-a[0])+(m[1]-a[1])*(b[1]-a[1]))/(l*l);
 if(off(p)>1e-6||off(q)>1e-6)return null;const s=Math.max(0,Math.min(at(p),at(q))),t=Math.min(1,Math.max(at(p),at(q)));return t-s>1e-6?[s,t]:null;
}
const round=(at:Point,r:number,n=56):Ring=>Array.from({length:n},(_,i)=>[at[0]+Math.cos(i*2*Math.PI/n)*r,at[1]+Math.sin(i*2*Math.PI/n)*r]);

// One feature's faces.
class Solid implements InkPart{
 position:number[]=[];normal:number[]=[];tone:number[]=[];solid=true;
 constructor(public id:string){}
 private triangle(p:number[],n:number[],tone:number){this.position.push(...p);this.normal.push(...n,...n,...n);this.tone.push(tone,tone,tone);}
 // An upright face over a→b, seen from the left of its course.
 side(a:Point,b:Point,low:number,high:number,tone:number=TONE.face){
  const [x,z]=left(a,b),n=[x,0,z];if(Math.hypot(b[0]-a[0],b[1]-a[1])<1e-4||high-low<1e-4)return;
  this.triangle([a[0],low,a[1],a[0],high,a[1],b[0],high,b[1]],n,tone);this.triangle([a[0],low,a[1],b[0],high,b[1],b[0],low,b[1]],n,tone);
 }
 // The same between two heights whose courses differ: a wall that leans.
 lean(a:Point,b:Point,low:number,c:Point,d:Point,high:number,tone:number){
  const n=new T.Vector3(c[0]-a[0],high-low,c[1]-a[1]).cross(new T.Vector3(b[0]-a[0],0,b[1]-a[1])).normalize().toArray();
  this.triangle([a[0],low,a[1],c[0],high,c[1],d[0],high,d[1]],n,tone);this.triangle([a[0],low,a[1],d[0],high,d[1],b[0],low,b[1]],n,tone);
 }
 // Level pieces, seen from above or, where something bridges a pool, from below.
 level(pieces:Ring[],y:number,tone:number,below=false){
  for(const r of pieces)for(let i=2;i<r.length;i++){const m=r[below?i-1:i],n=r[below?i:i-1];this.triangle([r[0][0],y,r[0][1],m[0],y,m[1],n[0],y,n[1]],[0,below?-1:1,0],tone);}
 }
}

// A channel as convex pieces around its course, and the edges that may bound them.
type Edge={a:Point;b:Point;cap?:boolean};
function band(course:Ring,h:number,lining=0){
 const pieces:Ring[]=[],edges:Edge[]=[],last=course.length-1;
 for(let i=0;i<last;i++){
  const a=course[i],b=course[i+1],n=left(a,b),l=[shift(a,n,h),shift(b,n,h)],r=[shift(b,n,-h),shift(a,n,-h)];
  pieces.push([l[0],l[1],r[0],r[1]]);edges.push({a:l[0],b:l[1]},{a:r[0],b:r[1]});
  if(i===last-1&&lining){edges.push({a:l[1],b:shift(b,n,h-lining)},{a:shift(b,n,h-lining),b:shift(b,n,lining-h),cap:true},{a:shift(b,n,lining-h),b:r[0]});}
  if(!i&&lining){edges.push({a:r[1],b:shift(a,n,lining-h)},{a:shift(a,n,lining-h),b:shift(a,n,h-lining),cap:true},{a:shift(a,n,h-lining),b:l[0]});}
  if(!i)continue;
  // The outer side of a bend: a mitre, or two short ones round a sharp corner.
  const m=left(course[i-1],a),bend=Math.atan2(m[0]*n[1]-m[1]*n[0],m[0]*n[0]+m[1]*n[1]),side=bend>0?1:-1,steps=Math.abs(bend)>1.2?2:1,k=h/Math.cos(bend/2/steps);
  if(Math.abs(bend)<1e-3)continue;
  const start=Math.atan2(m[1],m[0]),tip=Array.from({length:steps},(_,s):Point=>{const at=start+bend*(s+.5)/steps;return[a[0]+Math.cos(at)*k*side,a[1]+Math.sin(at)*k*side];});
  const corner=[shift(a,m,h*side),...tip,shift(a,n,h*side)];if(side<0)corner.reverse();
  pieces.push(outward([a,...corner]));for(let s=1;s<corner.length;s++)edges.push({a:corner[s-1],b:corner[s]});
 }
 return {pieces,edges};
}
// Dashes along a line, each starting and ending whole, so that sharp corners are closed.
function dashes(course:Ring,width:number):Ring[]{
 const out:Ring[]=[];let run:Ring=[course[0]];
 const lay=(r:Ring)=>{
  const far=[0];for(let i=1;i<r.length;i++)far.push(far[i-1]+Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]));
  const total=far[far.length-1],n=Math.max(1,Math.round((total+DASH.gap)/(DASH.length+DASH.gap))),k=total/(n*DASH.length+(n-1)*DASH.gap);
  const at=(d:number)=>{let i=1;while(i<r.length-1&&far[i]<d)i++;return along(r[i-1],r[i],(d-far[i-1])/(far[i]-far[i-1]||1));};
  for(let i=0;i<n;i++){
   const from=i*(DASH.length+DASH.gap)*k,to=from+DASH.length*k,part=[at(from),...r.filter((_,j)=>far[j]>from+.05&&far[j]<to-.05),at(to)];
   const normals=part.map((p,j)=>{const m=j?left(part[j-1],p):null,q=j<part.length-1?left(p,part[j+1]):null,u=m??q!,v=q??m!,s=1+u[0]*v[0]+u[1]*v[1];return[(u[0]+v[0])/s,(u[1]+v[1])/s] as Point;});
   out.push(outward([...part.map((p,j)=>shift(p,normals[j],width/2)),...part.map((p,j)=>shift(p,normals[j],-width/2)).reverse()]));
  }
 };
 for(let i=1;i<course.length;i++){
  run.push(course[i]);if(i===course.length-1)break;
  const m=left(course[i-1],course[i]),n=left(course[i],course[i+1]);if(m[0]*n[0]+m[1]*n[1]<.94){lay(run);run=[course[i]];}
 }
 lay(run);return out;
}

// `fall` is how far, east and south, a shadow runs for each metre of height.
export function drawPlan(planId:string,layer:string|undefined,fall:Point):InkDrawing{
 const source=plans[planId];if(!source)throw Error(`${planId} has no traced plan to draw`);
 const view=source.layers.find(l=>l.id===layer)??source.layers.find(l=>l.id==='remains')??source.layers[0];
 if(view.kind!=='observed'||source.focus||source.frame.ground!=null)throw Error(`${planId}: this view has no drawn style`);
 const shown=source.elements.filter(e=>e.layers.includes(view.id)&&e.kind!=='cliff-edge'),points=shown.flatMap(elementPoints),xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
 const centre:Point=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2],c=([x,z]:Point):Point=>[x-centre[0],z-centre[1]];
 const lines:number[]=[],casters:InkCaster[]=[],masonry:Ring[][]=[],parts=new Map<string,Solid>(),pools:Ring[]=[];let straightened=0,walls=0;
 const part=(id:string)=>{let p=parts.get(id);if(!p)parts.set(id,p=new Solid(id));return p;};
 const line=(a:Point,b:Point,y:number,weight:number,lies:number,pitch:number,face=CUT,top=y)=>{if(Math.hypot(b[0]-a[0],b[1]-a[1],top-y)>1e-3)lines.push(a[0],y,a[1],b[0],top,b[1],weight,lies,pitch,face);};
 const loop=(r:Ring,y:number,weight:number,lies:number,pitch:number)=>r.forEach((p,i)=>line(p,r[(i+1)%r.length],y,weight,lies,pitch));
 const pointsOf=(e:TracedElement)=>(e.geometry.type==='polygon'||e.geometry.type==='polyline'?e.geometry.points:[]).map(c);
 const of=(...kinds:string[])=>shown.filter(e=>kinds.includes(e.kind));

 // Pools and cisterns: the published outline is the opening itself.
 type Basin={id:string;rim:Ring;bounded:boolean;kerb:Ring;floor:Ring;depth:number;zone:Ring;walled:Span[][]};
 const basins=of('pool','cistern').map((e):Basin=>{
  const g=e.geometry,rim=g.type==='point'?round(c(g.at),g.radius??1):g.type==='polygon'?outward(pointsOf(e)):null;if(!rim)throw Error(`${e.id} cannot be drawn`);
  pools.push(rim);
  // A round shaft narrows toward its floor, as in the smooth model.
  return {id:e.id,rim,bounded:e.lineStyle==='filled',kerb:grown(rim,KERB.width),floor:g.type==='point'?round(c(g.at),(g.radius??1)*.78):rim,depth:e.height?.value??TRACED_HEIGHTS.depth,
   zone:hull([...rim,...rim.map(([x,z]):Point=>[x-fall[0]*CUT,z-fall[1]*CUT])]),walled:rim.map(()=>[])};
 });
 // Of these, the ones the figure bounds by its filled walls, on the open side of a wall's outline.
 const beside=(r:Ring,room:boolean)=>basins.filter(b=>b.bounded&&within([0,1].map(k=>b.rim.reduce((sum,p)=>sum+p[k]/b.rim.length,0)) as Point,[r])===room).map(b=>b.rim);
 // A solid whose shadow can fall into a pool is swept down to its floor.
 const drop=(pieces:Ring[])=>basins.reduce((d,b)=>b.depth+.1>d&&pieces.some(r=>common(r,b.zone).length)?b.depth+.1:d,.1);

 // Channels: two sides and a bed. Where channels meet, the beds run into one another.
 const channels=of('channel').map(e=>{
  if(e.geometry.type!=='polyline')throw Error(`${e.id} cannot be drawn`);
  return {id:e.id,course:pointsOf(e),h:(e.geometry.width??.4)/2};
 });
 const distance=(p:Point,course:Ring)=>Math.min(...course.slice(1).map((b,i)=>{const a=course[i],x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z)));return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-z*t);}));
 for(const k of channels)for(const end of [0,1]){
  // An end that stops in another channel's side is led through it.
  const course=k.course,tip=end?course[course.length-1]:course[0],before=end?course[course.length-2]:course[1],n=left(before,tip);
  for(const other of channels)if(other!==k){
   const d=distance(tip,other.course);if(d>other.h+CHANNEL.lining+.05||d<other.h)continue;
   for(let by=.05;by<=.6;by+=.05){const p:Point=[tip[0]-n[1]*by,tip[1]+n[0]*by];if(distance(p,other.course)<other.h-.02){if(end)course[course.length-1]=p;else course[0]=p;break;}}
  }
 }
 const bands=channels.map(k=>({...k,outer:band(k.course,k.h+CHANNEL.lining,CHANNEL.lining),inner:band(k.course,k.h)})),beds=bands.flatMap(b=>b.inner.pieces),bodies=bands.flatMap(b=>b.outer.pieces);
 const less=(pieces:Ring[],by:Ring[])=>pieces.flatMap(p=>{let kept=[p];for(const r of by)if(!apart(p,r))kept=kept.flatMap(k=>without(k,r));return kept;});
 // An edge that only touches a piece stays: the piece is drawn in by a hair first.
 const slim=(r:Ring)=>grown(r,-.002),slimBeds=beds.map(slim),slimBodies=bodies.map(slim);
 const open=(e:Edge,pieces:Ring[])=>{const taken:Span[]=[];for(const r of pieces)if(!clear(e.a,e.b,r))taken.push(...spans(e.a,e.b,[r]));return rest(taken).map(([s,t]):[Point,Point]=>[along(e.a,e.b,s),along(e.a,e.b,t)]);};
 bands.forEach((b,index)=>{
  const solid=part(b.id),earlier=bands.slice(0,index);
  solid.level(less(b.inner.pieces,earlier.flatMap(k=>k.inner.pieces)),CHANNEL.bed,TONE.plaster);
  const sides=less(b.outer.pieces,beds);
  solid.level(less(sides,earlier.flatMap(k=>k.outer.pieces)),CHANNEL.side,TONE.top);
  for(const r of [...sides,...joints(sides)])casters.push({rings:[r],low:0,high:CHANNEL.side,drop:drop([r])});
  // A channel that crosses a pool is a closed trough over it.
  for(const {rim} of basins)if(b.outer.pieces.some(r=>!apart(r,rim)))for(const t of fill([rim]))solid.level(b.outer.pieces.map(r=>common(r,t)).filter(r=>r.length),0,TONE.face,true);
  for(const e of b.outer.edges)for(const [p,q] of open(e,slimBodies)){
   const high=e.cap?CHANNEL.bed:CHANNEL.side;solid.side(p,q,0,high);line(p,q,0,.8,FOOT,.8,high);
  }
  for(const e of b.inner.edges)for(const [p,q] of open(e,slimBeds)){solid.side(q,p,CHANNEL.bed,CHANNEL.side);line(q,p,CHANNEL.bed,.6,FOOT,.5,CHANNEL.side-CHANNEL.bed);}
 });

 // Walls. The figure's filled walls come as squares; their outlines are straightened first.
 for(const e of of('wall')){
  const g=e.geometry,solid=part(e.id);
  if(g.type==='raster'){
   const {walls:found,moved}=outlineRaster(decodeRaster(g),g.cols,g.rows);straightened=Math.max(straightened,moved*g.cell);walls+=found.length;
   for(const w of found){
    const rings=[w.outer,...w.holes].map((r,i)=>{const ring=r.map(([x,y])=>c([g.origin[0]+x*g.cell,g.origin[1]+y*g.cell]));return fitted(ring,beside(ring,i>0),-1);}).filter(r=>r.length>2),top=fill(rings),edges:Ring[]=[];
    masonry.push(rings);casters.push({rings,low:0,high:CUT,drop:drop(top)});
    for(const r of rings){const edge:Ring=[];edges.push(edge);r.forEach((p,i)=>{
     const q=r[(i+1)%r.length],taken:Span[]=[];
     // A wall that bounds a pool stands on its edge. One that reaches over the pool runs on down to the floor.
     for(const b of basins)if(!clear(p,q,b.kerb))b.rim.forEach((m,k)=>{
      const n=b.rim[(k+1)%b.rim.length],at=shared(m,n,p,q),own=at&&shared(p,q,m,n);if(!at||!own)return;
      b.walled[k].push(at);taken.push(own);const u=along(p,q,own[0]),v=along(p,q,own[1]);solid.side(u,v,0,CUT);line(u,v,0,.8,SEAM,1.3);
     });
     for(const b of basins)for(const [m,n] of rest(taken))for(const [i,j] of spans(along(p,q,m),along(p,q,n),[b.rim])){
      const s=m+(n-m)*i,t=m+(n-m)*j,u=along(p,q,s),v=along(p,q,t);solid.side(u,v,-b.depth,CUT);line(u,v,-b.depth,.6,FOOT,1);taken.push([s,t]);
     }
     const free=rest(taken);for(const [s,t] of free){const m=along(p,q,s),n=along(p,q,t);solid.side(m,n,0,CUT);line(m,n,0,1,FOOT,1.3);}
     for(const b of slimBeds)for(const [s,t] of spans(p,q,[b]))line(along(p,q,s),along(p,q,t),CHANNEL.bed,.8,FOOT,1.3,CUT-CHANNEL.bed);
     // The top meets each stretch of its faces corner to corner.
     edge.push(p,...[...taken,...free].map(s=>s[0]).sort((s,t)=>s-t).filter(s=>s>1e-5).map(s=>along(p,q,s)));
    });}
    solid.level(fill(edges),CUT,TONE.top);
   }
  }else if(e.lineStyle==='dashed'&&g.type==='polyline'){
   // What the dashes stand for is not stated: they lie flat on the ground.
   solid.solid=false;
   for(const r of dashes(pointsOf(e),g.width??.6)){solid.level(fill([r]),DASH.lift,TONE.dash);loop(r,DASH.lift,.75,MARK,.6);}
  }else throw Error(`${e.id} cannot be drawn`);
 }

 // Each pool's lining, and a kerb outside it wherever no wall bounds it.
 for(const {id,rim,kerb,floor,depth,walled} of basins){
  const solid=part(id),stones:Ring[]=[];
  rim.forEach((a,i)=>{
   const j=(i+1)%rim.length,b=rim[j],n=left(a,b);
   if(floor===rim){solid.side(b,a,-depth,0,TONE.plaster);line(a,a,-depth,.55,EDGE,1.2,0,0);}else solid.lean(floor[j],floor[i],-depth,b,a,0,TONE.plaster);
   // The ground on the sunny side keeps the sun off the lining and the floor. Its shadow begins at the very rim.
   const sunny=n[0]*fall[0]+n[1]*fall[1]<0,back=(p:Point,by:number):Point=>[p[0]-fall[0]*by,p[1]-fall[1]*by];
   if(sunny)casters.push({rings:[grown(outward([back(a,SET),back(b,SET),back(b,depth+1),back(a,depth+1)]),.001)],low:SET-.03,high:SET-.004,drop:depth+.1});
   for(const [s0,t0] of rest(walled[i]))for(const [k,l] of rest(masonry.flatMap(w=>spans(along(a,b,s0),along(a,b,t0),w)))){
    const s=s0+(t0-s0)*k,t=s0+(t0-s0)*l;if(Math.hypot(b[0]-a[0],b[1]-a[1])*(t-s)<.35&&floor===rim)continue;
    const p=along(a,b,s),q=along(a,b,t),u=s?shift(p,n,KERB.width):kerb[i],v=t<1?shift(q,n,KERB.width):kerb[j],stone=outward([p,q,v,u]);
    solid.side(u,v,0,KERB.height);solid.side(q,p,0,KERB.height,TONE.plaster);if(s)solid.side(p,u,0,KERB.height);if(t<1)solid.side(v,q,0,KERB.height);
    solid.level([stone],KERB.height,TONE.rim);line(p,q,KERB.height,.85,EDGE,1.6);line(u,v,0,.6,FOOT,1,KERB.height);
    stones.push(stone);
    const by=grown(stone,.01);for(const w of masonry)if(!apart(w[0],by))for(const r of w)r.forEach((m,x)=>{const o=r[(x+1)%r.length];for(const [f,g] of spans(m,o,[by]))line(along(m,o,f),along(m,o,g),KERB.height,.8,FOOT,1.3,CUT-KERB.height);});
   }
  });
  for(const r of [...stones,...joints(stones)])casters.push({rings:[r],low:0,high:KERB.height,drop:drop([r])});
  solid.level(fill([floor]),-depth,TONE.plaster);[...floor].reverse().forEach((p,i,r)=>line(p,r[(i+1)%r.length],-depth,.6,FOOT,1));
 }

 // Steps go down from the pool's rim to its floor; steps outside a pool are ruled on the ground as the figure rules them.
 for(const e of of('steps')){
  const ring=fitted(outward(pointsOf(e)),pools,1),solid=part(e.id),count=e.steps?.count??0;if(ring.length!==4||count<1)throw Error(`${e.id} cannot be drawn`);
  const way:Point={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}[e.steps?.down??'n'] as Point,facing=ring.map((p,i)=>{const n=left(p,ring[(i+1)%4]);return n[0]*way[0]+n[1]*way[1];}),k=facing.indexOf(Math.max(...facing));
  const [a,b,q,p]=[0,1,2,3].map(i=>ring[(k+i)%4]),middle=along(along(a,b,.5),along(p,q,.5),.5),basin=basins.find(b=>within(middle,[b.rim]));
  if(!basin){
   solid.solid=false;solid.level(fill([ring]),DASH.lift,TONE.plaster);loop(ring,DASH.lift,.8,MARK,.8);
   for(let i=1;i<count;i++)line(along(a,p,i/count),along(b,q,i/count),DASH.lift,.7,MARK,.6);
   continue;
  }
  const rise=basin.depth/count;
  for(let i=0;i<count;i++){
   const y=-basin.depth+(i+1)*rise,step=[along(a,p,i/count),along(b,q,i/count),along(b,q,(i+1)/count),along(a,p,(i+1)/count)];
   solid.level([step],y,TONE.tread);solid.side(step[0],step[1],y-rise,y);solid.side(step[1],step[2],-basin.depth,y);solid.side(step[3],step[0],-basin.depth,y);
   if(i===count-1)solid.side(step[2],step[3],-basin.depth,y);
   line(step[0],step[1],y,.7,EDGE,Math.hypot(step[3][0]-step[0][0],step[3][1]-step[0][1]));
   casters.push({rings:[step],low:Math.max(-basin.depth,y-rise*1.02),high:y-.002,drop:Math.min(basin.depth+.1,rise*2.2-y)});
  }
 }

 // A platform has no published level. It lies in the ground, with its outline inked.
 for(const e of of('platform')){
  const r=pointsOf(e);
  if(e.geometry.type==='polygon'){const solid=part(e.id);solid.solid=false;solid.level(fill([outward(r)]),DASH.lift,TONE.plaster);loop(outward(r),DASH.lift,.85,MARK,1);}
  else for(let i=1;i<r.length;i++)line(r[i-1],r[i],DASH.lift,1,MARK,1.3);
 }
 const known=['pool','cistern','channel','wall','steps','platform'],unknown=shown.find(e=>!known.includes(e.kind));if(unknown)throw Error(`${unknown.id} cannot be drawn`);
 return {parts:[...parts.values()].filter(p=>p.position.length),lines,casters,pools,centre,straightened,walls};
}

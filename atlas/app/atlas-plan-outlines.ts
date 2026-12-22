// Straight outlines for a plan that is stored as a raster of square cells.
//
// A traced plan keeps its filled walls as cells. A wall that runs across the
// grid then has a stepped edge that the published figure does not have. This
// follows the edge of the cells and lays the fewest straight lines along it
// that stay beside it: long walls run true, square corners stay square, and
// a round wall is a circle. Nothing is added or left out: cells that touch,
// even at a corner, are one wall, and every enclosed space is kept.
//
// Lengths are in cells, x to the right and y down, from the raster's corner.
export type Point=[number,number];
export type Wall={outer:Point[];holes:Point[][]};
// `moved` is the largest distance between the edge of the cells and its lines.
export type Outlines={walls:Wall[];moved:number};
type Line={x:number;y:number;dx:number;dy:number;length:number};
// A place, how far edge and lines are apart there, and whether it lies on the lines.
type Off=[number,number,number,boolean];
// The part of an edge that follows a circle, from one of its points round to another (the same one for a whole circle).
type Arc={x:number;y:number;r:number;way:number;from:number;count:number};
// One closed edge: its points, how far a line may pass from each, whether it is kept as it is, where to start, its circle, its lines, and where
// they are farthest off.
type Edge={points:Point[];room:Float64Array;area:number;exact:boolean;from:number;arc?:Arc|null;ring:Point[];off:Off[]};

const LINE_COST=1.6;   // what one more line must save, in squared cells
const NEAR=.76;        // how far a short line may pass from the cells' corners; the steps of every straight wall fit in it
const FAR=1;           // the same for a long line, so that one stray cell does not bend a wall
const SMALL=10;        // an edge of fewer sides than this is kept as it is
const NECK=.3;         // where two cells touch only at a corner, the corner is cut this far back on each side

export function outlineRaster(mask:ArrayLike<number>,cols:number,rows:number):Outlines{
 const {edges,shared}=traceEdges(mask,cols,rows);
 const all:Edge[]=edges.map(points=>({points,room:new Float64Array(points.length).fill(FAR),area:area(points),exact:points.length<SMALL,from:-1,ring:[],off:[]}));
 // No line may meet another or leave the cells by more than one of them. Where one does, it is kept closer there, and in the end exactly on them.
 for(let pass=0,changed=all.map((_,i)=>i);changed.length&&pass<50;pass++){
  for(const i of changed){straighten(all[i],shared);ease(all[i]);}
  const wrong=[...crossings(all.map(e=>e.ring)),...all.flatMap((e,i)=>e.off.filter(o=>o[2]>FAR+1e-6).map((o):[number,number,number]=>[i,o[0],o[1]]))],room=Math.max(0,.8-pass*.2);
  changed=[...new Set(wrong.map(w=>w[0]))];
  for(const [i,x,y] of wrong){
   const e=all[i];e.points.forEach((p,k)=>{if(Math.hypot(p[0]-x,p[1]-y)<3)e.room[k]=Math.min(e.room[k],room);});
   if(room<.5)e.arc=null;
   if(pass>5)e.exact=true;
  }
 }
 // The outer edge of a wall runs one way round, the edge of an enclosed space the other.
 const outer=all.filter(e=>e.area>0),walls=outer.map(e=>({outer:e.ring,holes:[] as Point[][]}));
 for(const e of all)if(e.area<0){
  // A point just inside the wall round the space: the smallest edge about it is that wall's.
  const [a,b]=e.points,x=(a[0]+b[0])/2-(b[1]-a[1])*.25,y=(a[1]+b[1])/2+(b[0]-a[0])*.25;let home=-1;
  outer.forEach((o,i)=>{if((home<0||o.area<outer[home].area)&&inside(x,y,o.points))home=i;});
  if(home>=0)walls[home].holes.push(e.ring);
 }
 return {walls,moved:Math.max(0,...all.flatMap(e=>e.off.map(o=>o[2])))};
}

// The closed edges between filled and empty cells, one side of a cell at a time, with the wall on the right hand.
// `shared` holds the points where two cells touch only at a corner, so that an edge passes twice.
const STEP=[[1,0],[0,1],[-1,0],[0,-1]];
export function traceEdges(mask:ArrayLike<number>,cols:number,rows:number){
 const wide=cols+1,sides=new Uint8Array(wide*(rows+1)),used=new Uint8Array(sides.length),edges:Point[][]=[],shared=new Set<Point>();
 for(let r=0,n=0;r<rows;r++)for(let c=0;c<cols;c++,n++)if(mask[n]){
  const v=r*wide+c;
  if(!r||!mask[n-cols])sides[v]|=1;
  if(c===cols-1||!mask[n+1])sides[v+1]|=2;
  if(r===rows-1||!mask[n+cols])sides[v+wide+1]|=4;
  if(!c||!mask[n-1])sides[v+wide]|=8;
 }
 for(let n=0;n<sides.length;n++)for(let first=0;first<4;first++)if(sides[n]&~used[n]&(1<<first)){
  const edge:Point[]=[];let v=n,d=first;
  do{
   const p:Point=[v%wide,Math.floor(v/wide)];edge.push(p);used[v]|=1<<d;
   if(sides[v]&(sides[v]-1))shared.add(p);
   v+=STEP[d][0]+STEP[d][1]*wide;
   // Turn left where there is a choice: two cells that touch at a corner are then one wall.
   d=sides[v]&(1<<((d+3)&3))?(d+3)&3:sides[v]&(1<<d)?d:(d+1)&3;
  }while(!(used[v]&(1<<d)));
  edges.push(edge);
 }
 return {edges,shared};
}

const cross=(ax:number,ay:number,bx:number,by:number)=>ax*by-ay*bx;
const area=(p:Point[])=>{let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=cross(p[j][0],p[j][1],p[i][0],p[i][1]);return s/2;};
const turnAt=(p:Point[],i:number)=>{const n=p.length,a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n];return cross(b[0]-a[0],b[1]-a[1],c[0]-b[0],c[1]-b[1]);};
function inside(x:number,y:number,p:Point[]){
 let odd=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])odd=!odd;
 return odd;
}

// The fewest straight lines beside one closed edge.
function straighten(e:Edge,shared:Set<Point>){
 const {points:edge,room}=e,n=edge.length;
 if(e.exact){e.ring=edge.flatMap((p,i)=>turnAt(edge,i)===0?[]:shared.has(p)?cutCorner(p,edge[(i+n-1)%n],edge[(i+1)%n]):[p]);return;}
 // Start at the point farthest from the middle, which is a corner of most walls. If it is not, start again from the sharpest corner found.
 let again=e.from>=0;
 if(!again){
  let mx=0,my=0,most=-1;for(const p of edge){mx+=p[0]/n;my+=p[1]/n;}
  edge.forEach((p,i)=>{const d=(p[0]-mx)*(p[0]-mx)+(p[1]-my)*(p[1]-my);if(d>most&&turnAt(edge,i)!==0){most=d;e.from=i;}});
 }
 for(;;again=true){
  // A circle is kept as it is, and the lines are laid along the rest.
  const from=e.arc?(e.arc.from+e.arc.count)%n:e.from,end=n-(e.arc?.count??0),turned=<T>(a:ArrayLike<T>)=>Array.from(a,(_,i)=>a[(i+from)%n]);
  const ring=turned(edge),keep=turned(room),sums=sumsOf(ring),cut=end?cutEdge(ring,keep,sums,end):[];
  const lines=cut.map((a,i)=>{const b=cut[i+1]??end,l=fit(ring,sums,a,b),by=shift(ring,keep,l,a,b)??0;l.x-=l.dy*by;l.y+=l.dx*by;return l;});
  if(e.arc===undefined){
   const sharp=lines.map((l,i)=>{const k=lines[(i||lines.length)-1];return Math.abs(cross(k.dx,k.dy,l.dx,l.dy))*Math.min(k.length,l.length,4);}),best=sharp.indexOf(Math.max(...sharp));
   if(!again&&sharp[0]<Math.min(2,sharp[best])){e.from=(from+cut[best])%n;continue;}
   e.arc=roundWall(ring,cut,lines);
   if(e.arc){e.arc.from=(e.arc.from+from)%n;continue;}
  }
  squareUp(lines,!e.arc);e.ring=meet(ring,cut,lines,shared,e.arc??null,end);
  return;
 }
}
const cutCorner=(p:Point,a:Point,b:Point):Point[]=>[a,b].map(q=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return [p[0]+(q[0]-p[0])/d*NECK,p[1]+(q[1]-p[1])/d*NECK];});

// Running sums over the middles of an edge's sides, from which the best line through any stretch follows at once.
type Sums=Record<'x'|'y'|'xx'|'xy'|'yy',Float64Array>;
function sumsOf(ring:Point[]):Sums{
 const n=ring.length,make=()=>new Float64Array(n+1),s={x:make(),y:make(),xx:make(),xy:make(),yy:make()},[ox,oy]=ring[0];
 for(let i=0;i<n;i++){
  const a=ring[i],b=ring[(i+1)%n],x=(a[0]+b[0])/2-ox,y=(a[1]+b[1])/2-oy;
  s.x[i+1]=s.x[i]+x;s.y[i+1]=s.y[i]+y;s.xx[i+1]=s.xx[i]+x*x;s.xy[i+1]=s.xy[i]+x*y;s.yy[i+1]=s.yy[i]+y*y;
 }
 return s;
}
// The sum of the squared distances of the sides a to b (without b) from the best line through them.
function strain(s:Sums,a:number,b:number){
 const n=b-a,mx=(s.x[b]-s.x[a])/n,my=(s.y[b]-s.y[a])/n,xx=s.xx[b]-s.xx[a]-n*mx*mx,xy=s.xy[b]-s.xy[a]-n*mx*my,yy=s.yy[b]-s.yy[a]-n*my*my;
 return Math.max(0,(xx+yy)/2-Math.sqrt((xx-yy)*(xx-yy)/4+xy*xy));
}
function fit(ring:Point[],s:Sums,a:number,b:number):Line{
 const n=b-a,mx=(s.x[b]-s.x[a])/n,my=(s.y[b]-s.y[a])/n,xx=s.xx[b]-s.xx[a]-n*mx*mx,xy=s.xy[b]-s.xy[a]-n*mx*my,yy=s.yy[b]-s.yy[a]-n*my*my;
 const p=ring[a],q=ring[b%ring.length],length=Math.hypot(q[0]-p[0],q[1]-p[1])||1;let dx=(q[0]-p[0])/length,dy=(q[1]-p[1])/length;
 if(Math.hypot(xx-yy,xy)>1e-9){const t=Math.atan2(2*xy,xx-yy)/2,ux=Math.cos(t),uy=Math.sin(t),way=ux*dx+uy*dy<0?-1:1;dx=ux*way;dy=uy*way;}
 return {x:mx+ring[0][0],y:my+ring[0][1],dx,dy,length};
}

// How far a line has to be moved sideways to pass every corner of the cells between a and b closely enough; null if it cannot.
function shift(ring:Point[],room:number[],l:Line,a:number,b:number){
 const limit=NEAR+(FAR-NEAR)*Math.min(1,Math.max(0,(b-a-12)/28));let low=-Infinity,high=Infinity;
 for(let i=a;i<=b;i++){
  const p=ring[i%ring.length],d=cross(l.dx,l.dy,p[0]-l.x,p[1]-l.y),near=i===a||i===b?FAR:Math.min(limit,room[i]);
  if(d-near>low)low=d-near;if(d+near<high)high=d+near;
  if(low>high)return null;
 }
 return Math.max(low,Math.min(high,0));
}

// The cheapest way to cut an edge into straight stretches, given as their first points. Every pair of corners is weighed: a
// line costs a fixed amount and its strain, and it may not pass too far from any corner of the cells between its ends.
function cutEdge(ring:Point[],room:number[],s:Sums,end:number){
 const at=[0];for(let i=1;i<end;i++)if(turnAt(ring,i)!==0)at.push(i);
 at.push(end);
 const best=new Float64Array(at.length),back=new Int32Array(at.length),total=new Float64Array(at.length);
 for(let j=1;j<at.length;j++){
  let first=j;
  for(let i=j-1;i>=0;i--){
   const n=at[j]-at[i],e=strain(s,at[i],at[j]);
   if(e>n*FAR*FAR)break;               // no longer stretch can lie near one line either
   total[i]=best[i]+LINE_COST+e;first=i;
  }
  for(let tries=j-first;tries>0;tries--){
   let k=first;for(let i=first+1;i<j;i++)if(total[i]<total[k])k=i;
   if(k===j-1||shift(ring,room,fit(ring,s,at[k],at[j]),at[k],at[j])!==null){best[j]=total[k];back[j]=k;break;}
   total[k]=Infinity;
  }
 }
 const cut:number[]=[];
 for(let j=at.length-1;j>0;j=back[j])cut.unshift(at[back[j]]);
 return cut;
}

// A short line is turned square to the longer one it meets, or true to the longer one across the end of a wall, when its
// own ends move by about half a cell at the most: the cells cannot tell the two apart.
function squareUp(lines:Line[],closed:boolean){
 const n=lines.length,done=new Set<number>(),order=lines.map((_,i)=>i).sort((a,b)=>lines[b].length-lines[a].length);
 for(const i of order){
  const l=lines[i],room=Math.min(.45,1.1/Math.max(l.length,1));let turn=room;
  for(const step of [-1,1,-2,2]){
   const at=(i+step+2*n)%n,o=lines[at];
   if(!done.has(at)||!closed&&(i+step<0||i+step>=n))continue;
   const [ux,uy]=step%2?[-o.dy,o.dx]:[o.dx,o.dy],along=l.dx*ux+l.dy*uy,a=Math.asin(Math.max(-1,Math.min(1,cross(l.dx,l.dy,ux,uy)*Math.sign(along||1))));
   if(Math.abs(along)>.8&&Math.abs(a)<Math.abs(turn))turn=a;
  }
  if(turn!==room){const c=Math.cos(turn),s=Math.sin(turn);[l.dx,l.dy]=[l.dx*c-l.dy*s,l.dx*s+l.dy*c];}
  done.add(i);
 }
}

// A wall that keeps turning the same way through most of a circle is a round one: the circle that fits it best, as far as it
// stays as near the cells as a line has to.
function roundWall(ring:Point[],cut:number[],lines:Line[]):Arc|null{
 const n=lines.length,m=ring.length,turn=lines.map((l,i)=>{const o=lines[(i+1)%n];return Math.atan2(cross(l.dx,l.dy,o.dx,o.dy),l.dx*o.dx+l.dy*o.dy);});
 let found:Arc|null=null;
 for(let first=0;first<n;first++)for(const way of [1,-1]){
  let count=1,sum=0;
  while(count<n){const t=turn[(first+count-1)%n]*way;if(t<.12||t>1.2)break;sum+=t;count++;}
  if(sum<4)continue;
  // The circle through the corners of the cells, by least squares.
  const from=cut[first],size=((cut[(first+count)%n]-from+m-1)%m)+1,at=(i:number)=>ring[(i%m+m)%m];
  let mx=0,my=0;for(let i=0;i<=size;i++){mx+=at(from+i)[0]/(size+1);my+=at(from+i)[1]/(size+1);}
  let uu=0,uv=0,vv=0,ux=0,vx=0;for(let i=0;i<=size;i++){const u=at(from+i)[0]-mx,v=at(from+i)[1]-my,w=u*u+v*v;uu+=u*u;uv+=u*v;vv+=v*v;ux+=u*w;vx+=v*w;}
  const det=2*(uu*vv-uv*uv);if(Math.abs(det)<1e-6)continue;
  const cx=(ux*vv-vx*uv)/det,cy=(vx*uu-ux*uv)/det,r=Math.sqrt(cx*cx+cy*cy+(uu+vv)/(size+1)),x=mx+cx,y=my+cy;
  const on=(i:number)=>{const p=at(i);return Math.abs(Math.sqrt((p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y))-r)<=FAR;};
  let a=from,b=from+size;for(let i=a;i<=b;i++)if(!on(i)){a=Infinity;break;}
  if(a>b||r<2.5)continue;
  // It goes on past the lines it was found from, for as long as the cells follow it.
  while(b-a<m&&on(b+1))b++;
  while(b-a<m&&on(a-1))a--;
  if(b-a>(found?.count??0))found={x,y,r,way,from:(a+m)%m,count:Math.min(m,b-a)};
 }
 return found;
}

// The points where neighbouring lines meet. Where they would meet too far off, the corner is drawn in or cut instead.
function meet(ring:Point[],cut:number[],lines:Line[],shared:Set<Point>,arc:Arc|null,end:number){
 const on=(l:Line,p:Point):Point=>{const t=(p[0]-l.x)*l.dx+(p[1]-l.y)*l.dy;return [l.x+l.dx*t,l.y+l.dy*t];},apart=(u:Point,v:Point)=>Math.hypot(u[0]-v[0],u[1]-v[1])>.3;
 const n=lines.length,out:Point[]=[];
 lines.forEach((l,i)=>{
  const p=ring[cut[i]],b=on(l,p);
  if(arc&&!i){out.push(b);return;}
  const k=lines[(i||n)-1],s=cross(k.dx,k.dy,l.dx,l.dy),a=on(k,p);
  if(Math.abs(s)>.2){
   const t=cross(l.x-k.x,l.y-k.y,l.dx,l.dy)/s,x:Point=[k.x+k.dx*t,k.y+k.dy*t],off=Math.hypot(x[0]-p[0],x[1]-p[1]);
   if(shared.has(p)&&off<NECK){out.push(...cutCorner(x,[x[0]-k.dx,x[1]-k.dy],[x[0]+l.dx,x[1]+l.dy]));return;}
   if(off<=1.6){const pull=Math.min(1,FAR/(off||1));out.push([p[0]+(x[0]-p[0])*pull,p[1]+(x[1]-p[1])*pull]);return;}
  }
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.5)out.push([(a[0]+b[0])/2,(a[1]+b[1])/2]);else out.push(a,b);
 });
 if(arc){
  const turn=(q:Point)=>Math.atan2(q[1]-arc.y,q[0]-arc.x),from=turn(ring[end%ring.length]),whole=!n;
  let sweep=2*Math.PI;if(!whole){sweep=(turn(ring[0])-from)*arc.way;while(sweep<=0)sweep+=2*Math.PI;out.push(on(lines[n-1],ring[end]));}
  const parts=Math.ceil(sweep/(2*Math.acos(1-.03/arc.r)));
  for(let k=0;k<parts+(whole?0:1);k++){const t=from+arc.way*sweep*k/parts;out.push([arc.x+arc.r*Math.cos(t),arc.y+arc.r*Math.sin(t)]);}
  return out.filter((p,i)=>whole||i!==0&&i!==out.length-parts-2||apart(p,out[(i+out.length+(i?1:-1))%out.length]));
 }
 return out;
}

// A corner that lies too far off is moved towards the cells, when that is all it takes.
function ease(e:Edge){
 for(let k=0;k<4;k++){
  e.off=apart(e.points,e.ring);
  const far=e.off.filter(o=>o[2]>FAR);
  if(!far.length||e.exact)return;
  for(const [x,y,d,corner] of far){
   let best=-1,least=2.4;e.ring.forEach((p,i)=>{const w=Math.hypot(p[0]-x,p[1]-y);if(w<least){least=w;best=i;}});
   if(best<0)continue;
   const p=e.ring[best];let to:Point=[x,y];
   if(corner){let near=Infinity;for(const q of e.points){const w=Math.hypot(q[0]-x,q[1]-y);if(w<near){near=w;to=q;}}}
   const w=Math.hypot(to[0]-p[0],to[1]-p[1])||1,by=Math.min(1,(d-FAR+.03)*1.3/w);
   e.ring[best]=[p[0]+(to[0]-p[0])*by,p[1]+(to[1]-p[1])*by];
  }
 }
 e.off=apart(e.points,e.ring);
}

const distance=(p:Point,a:Point,b:Point)=>{
 const x=b[0]-a[0],y=b[1]-a[1],u=p[0]-a[0],v=p[1]-a[1],t=Math.max(0,Math.min(1,(u*x+v*y)/(x*x+y*y||1))),dx=u-x*t,dy=v-y*t;
 return Math.sqrt(dx*dx+dy*dy);
};
// How far an edge and its lines are apart, looked at from both: the places where it is the most so far.
function apart(edge:Point[],ring:Point[]){
 const off:Off[]=[],n=ring.length,note=(p:Point,d:number,line:boolean)=>{if(d>.9||d>(off[0]?.[2]??0))off.unshift([p[0],p[1],d,line]);};
 let last=0;
 // Both run the same way round, so the nearest line is seldom far from the one before.
 for(const p of edge){
  let d=Infinity,best=last;
  for(let k=-1;k<n&&(k<3||d>.9);k++){const i=(last+k+n)%n,e=distance(p,ring[i],ring[(i+1)%n]);if(e<d){d=e;best=i;}}
  last=best;note(p,d,false);
 }
 last=0;
 for(let i=0;i<n;i++)for(const x of [ring[i],[(ring[i][0]+ring[(i+1)%n][0])/2,(ring[i][1]+ring[(i+1)%n][1])/2] as Point]){
  let d=Infinity,best=last;
  // The points are one step apart, so far from the nearest one several can be passed over.
  for(let k=0;k<edge.length;){const j=(last+k)%edge.length,e=distance(x,edge[j],edge[(j+1)%edge.length]);if(e<d){d=e;best=j;}k+=Math.max(1,Math.floor(e-d));}
  last=best;note(x,d,true);
 }
 return off;
}

// Where rings cross themselves or one another: the ring and the place.
function crossings(rings:Point[][]){
 type Side={ring:number;at:number;count:number;a:Point;b:Point;left:number;right:number};
 const sides:Side[]=[],met:[number,number,number][]=[];
 rings.forEach((r,ring)=>r.forEach((a,at)=>{const b=r[(at+1)%r.length];sides.push({ring,at,count:r.length,a,b,left:Math.min(a[0],b[0]),right:Math.max(a[0],b[0])});}));
 sides.sort((p,q)=>p.left-q.left);
 for(let i=0;i<sides.length;i++)for(let j=i+1;j<sides.length&&sides[j].left<=sides[i].right;j++){
  const p=sides[i],q=sides[j];
  if(p.ring===q.ring&&((p.at+1)%p.count===q.at||(q.at+1)%q.count===p.at))continue;
  if(Math.max(p.a[1],p.b[1])<Math.min(q.a[1],q.b[1])||Math.max(q.a[1],q.b[1])<Math.min(p.a[1],p.b[1]))continue;
  const side=(a:Point,b:Point,c:Point)=>cross(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1]),u=side(p.a,p.b,q.a),v=side(p.a,p.b,q.b);
  if(u*v>0||side(q.a,q.b,p.a)*side(q.a,q.b,p.b)>0)continue;
  const t=u===v?.5:u/(u-v),x=q.a[0]+(q.b[0]-q.a[0])*t,y=q.a[1]+(q.b[1]-q.a[1])*t;
  met.push([p.ring,x,y],[q.ring,x,y]);
 }
 return met;
}

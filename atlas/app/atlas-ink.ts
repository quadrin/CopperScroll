// The "Drawn" model style: a plan as an ink drawing in flat colour. Ink runs along the ground
// where the published plan puts a wall, and along the skyline. It is drawn straight to the map's own
// canvas with what the published three.js exports: no render targets and no float textures, so it
// keeps the canvas's smooth edges and follows a resized window at once.
import * as T from 'three';
import type {Map as MapView} from 'maplibre-gl';
import type {ModelGeometry} from './atlas-model-geometry';
import type {Point} from './atlas-plan-outlines';
import {CUT,drawPlan,fill,SET,TONE,triangles,type InkCaster,type InkDrawing} from './atlas-ink-plan';

export type Ink={render:(camera:T.Camera,eye:T.Vector3,walking:boolean)=>void;dispose:()=>void};
export type InkSetting={map:MapView;renderer:T.WebGLRenderer;scene:T.Scene;model:ModelGeometry;planId:string;layer?:string};

// Light from the north-west, as on a relief map, and 0.8 m of shadow for each metre of height.
const LIGHT=new T.Vector3(-.8,1.3,-.65),SUN=LIGHT.clone().normalize();
const paint=(hex:string)=>new T.Vector3(...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255) as [number,number,number]);
// Each surface has one colour in the sun and one out of it.
const PAINT:Record<keyof typeof TONE,[string,string]>={
 top:['#fff6e6','#b9a6b6'],face:['#f3dfb8','#937f9b'],plaster:['#efdcb9','#8b7590'],
 tread:['#f8ebd0','#9d89a2'],dash:['#fff3dc','#b39fb0'],rim:['#fdf1da','#ae9aae'],
};
const GROUND=['#ecd0a2','#8f788c'].map(paint),HILLS=['#f7e7cf','#cbb6c5'].map(paint);
const SKY=['#f7e6c9','#8fbcbf'].map(paint),INK=paint('#4a2f33'),CHOSEN=['#e59a62','#a8623f'].map(paint);
const NOTE='Ink follows the published plan. No wall height is published here, so every wall is cut low.';

// Numbers three.js names but this site's copy does not export.
const EQUAL_DEPTH=4,CUSTOM_BLENDING=5,ONE=201,SRC_ALPHA=204,ONE_MINUS_SRC_ALPHA=205,NOT_EQUAL=517,ALWAYS=519,INCR_WRAP=34055,DECR_WRAP=34056;
const over={blending:CUSTOM_BLENDING,blendSrc:SRC_ALPHA,blendDst:ONE_MINUS_SRC_ALPHA,blendSrcAlpha:ONE,blendDstAlpha:ONE_MINUS_SRC_ALPHA} as Partial<T.ShaderMaterialParameters>;
type Uniforms=Record<string,{value:unknown}>;

// Air lies over what is far off, so that the plan stays in front.
const AIR=`uniform vec3 eye,air; uniform float walking;
 vec3 through(vec3 c,vec3 at){return mix(c,air,walking*.62*smoothstep(70.0,1300.0,distance(at,eye)));}`;
function materials(shared:Uniforms){
 const make=(uniforms:Uniforms,vertexShader:string,fragmentShader:string,more:Partial<T.ShaderMaterialParameters>={})=>
  new T.ShaderMaterial({uniforms:{...shared,...uniforms} as never,vertexShader,fragmentShader,toneMapped:false,...more});
 const place='gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);';
 // Drawn once in the sun, then once more in the shade colour wherever the stencil says a shadow falls.
 const shaded=(m:T.ShaderMaterial)=>{m.stencilWrite=true;m.stencilFunc=NOT_EQUAL as T.StencilFunc;m.stencilRef=0;m.depthFunc=EQUAL_DEPTH as T.DepthModes;m.depthWrite=false;return m;};
 const stone=(emissive:T.Color,dark:boolean,flat:boolean)=>{
  const m=make({emissive:{value:emissive},dark:{value:dark?1:0}},`
   attribute float tone; uniform vec3 day[${PAINT_ORDER.length}],night[${PAINT_ORDER.length}],chosen[2],emissive,sun; uniform float dark; varying vec3 vColour,vAt; varying float vMelt;
   void main(){
    vec3 n=normalize(mat3(modelMatrix)*normal); int k=int(tone+.5); bool lit=dark<.5&&dot(n,sun)>.04;
    vColour=lit?day[k]:night[k]; vMelt=k==0?.85:.5;
    if(emissive.r>1e-3){vColour=mix(vColour,lit?chosen[0]:chosen[1],.62);vMelt=0.0;}
    vAt=(modelMatrix*vec4(position,1.0)).xyz;${place}
   }`,`
   ${AIR} uniform vec3 day[${PAINT_ORDER.length}],night[${PAINT_ORDER.length}],sun; uniform float focal; varying vec3 vColour,vAt; varying float vMelt;
   void main(){
    // Far off, where a pixel spans metres of ground, wall tops melt into the tone of the faces turned this way.
    vec2 way=eye.xz-vAt.xz; float span=dot(way,way)/(max(.6,eye.y-vAt.y)*focal);
    vec3 facing=mix(night[1],day[1],smoothstep(-.35,.35,dot(normalize(way),normalize(sun.xz))));
    gl_FragColor=vec4(through(mix(vColour,facing,walking*vMelt*smoothstep(1.0,6.0,span)),vAt),1.0);
   }`,flat?{polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-6}:{});
  return Object.assign(dark?shaded(m):m,{emissive,emissiveIntensity:0});
 };
 // The ground turns to its shade where a slope faces away from the light: two flat tones, no more. The walk sees
 // pale hills beyond the site. From above, the drawing is a plain sheet that thins out into the map's own relief.
 const ground=(dark:boolean)=>{
  const m=make({dark:{value:dark?1:0}},`varying vec3 vAt,vTurn; varying float vRim; attribute vec4 color;
   void main(){vAt=(modelMatrix*vec4(position,1.0)).xyz;vTurn=normal;vRim=color.a;${place}}`,`
   ${AIR} uniform vec3 near_[2],far_[2],sun,middle; uniform float dark,reach; varying vec3 vAt,vTurn; varying float vRim;
   void main(){
    float slope=dot(normalize(vTurn),sun)-.30,soft=fwidth(slope)*.75+1e-5,day=dark>.5?0.0:walking<.5?1.0:smoothstep(-soft,soft,slope);
    float out_=distance(vAt.xz,middle.xz)/reach,beyond=walking*smoothstep(1.1,2.1,out_);
    vec3 c=mix(mix(near_[1],far_[1],beyond),mix(near_[0],far_[0],beyond),day);
    gl_FragColor=vec4(through(c,vAt),walking>.5?1.0:vRim*(1.0-smoothstep(2.1,3.2,out_)));
   }`,{side:T.DoubleSide,...over});
  return dark?shaded(m):m;
 };
 // The land once more in ink, a pen's width higher and set back behind itself: what shows is its skyline.
 const skyline=(x:number,y:number)=>make({nib:{value:new T.Vector2(x,y)}},`uniform vec2 view,nib; uniform float pen,setBack;
  void main(){
   vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);
   if(p.z<p.w)p.z=min(p.z+setBack*p.w,p.w*.9999999); p.xy+=nib*pen/view*p.w; gl_Position=p;
  }`,'uniform vec3 ink; void main(){gl_FragColor=vec4(ink,1.0);}',{side:T.DoubleSide});
 // Single precision moves a corner by a few parts in ten million of the plan's size. Shadows are set back by more than
 // that, so that no lit face shades itself in patches, and lines are set forward by as much.
 const hair='uniform float reach,unit; const float HAIR=4e-7;';
 const shadow=(back:boolean)=>make({},`${hair} void main(){${place}gl_Position.z+=HAIR*reach/unit;}`,'void main(){gl_FragColor=vec4(0.0);}',{side:back?T.BackSide:T.FrontSide,colorWrite:false,depthWrite:false,
  stencilWrite:true,stencilFunc:ALWAYS as T.StencilFunc,stencilZFail:(back?INCR_WRAP:DECR_WRAP) as T.StencilOp,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:6});
 // A line is a flat ribbon, one pen wide on the screen, that lies on the surfaces it is inked on. The foot of a wall is
 // inked on the ground before it. Far off, where a pixel spans more ground than that, the pen moves up onto the face:
 // ink reaches no farther toward the eye than the thinnest side is wide, or it would come out in front of it.
 const line=make({},`
  ${hair} attribute vec3 to; attribute vec4 pen_; attribute vec2 room; uniform vec2 view; uniform float pen,focal,ratio;
  varying vec3 vRun; varying vec4 vPen;
  mat4 m; vec4 start; vec3 here; vec2 side; float stride;
  float width(float d){return pen_.z*pen*mix(.55,1.0,smoothstep(2.0,24.0,focal/ratio/d));}
  vec3 toward(vec3 way){vec4 p=start+m*vec4(way*stride,0.0);return p.xyz/p.w-here;}
  // The change of depth, for each pixel aside, on the plane through the line and a second direction.
  float tilt(vec3 run,vec3 way){vec3 n=cross(run,way);return abs(n.z)>1e-13?clamp(-dot(n.xy,side/view)/n.z,-.02,.02):0.0;}
  void main(){
   m=projectionMatrix*modelViewMatrix; vec4 a=m*vec4(position,1.0),b=m*vec4(to,1.0); float near=.06/unit;
   if(max(a.w,b.w)<=near){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}
   if(a.w<near)a=mix(a,b,(near-a.w)/(b.w-a.w));else if(b.w<near)b=mix(b,a,(near-b.w)/(a.w-b.w));
   vec2 s=a.xy/a.w*view,e=b.xy/b.w*view,d=e-s; float run=max(length(d),1e-3); d=length(d)>1e-3?d/run:vec2(1.0,0.0); side=vec2(-d.y,d.x);
   bool last=pen_.x>.5; start=last?b:a; here=start.xyz/start.w; float far_=start.w*unit,wide=width(far_); stride=.05*far_;
   vec3 course=to-position; course=length(course.xz)>1e-4?normalize(course):vec3(1.0,0.0,0.0); vec3 out_=normalize(vec3(course.z,0.0,-course.x));
   vec3 along_=toward(course),ground=toward(out_),face=toward(vec3(0.0,1.0,0.0));
   // Pixels aside for each metre, outward on the ground and upward on the face.
   float g=dot(ground.xy*view,side)/stride,f=dot(face.xy*view,side)/stride,turn=g<0.0?-1.0:1.0,left_=wide*.5,right_=wide*.5,edge=1.0,fall=0.0,rise=0.0;
   if(pen_.w>2.5){fall=rise=tilt(along_,face);}
   else if(pen_.w>1.5){fall=rise=tilt(along_,ground);if(fall*turn<0.0)left_=min(left_,.12*abs(g));else right_=min(right_,.12*abs(g));}
   else if(pen_.w>.5){
    fall=tilt(along_,ground);rise=tilt(along_,face);
    if(g*f<0.0){left_=min(wide,.08*abs(g));edge=min(1.0,.04*abs(g));right_=min(wide-left_,.8*room.y*abs(f));}else{left_=wide;right_=0.0;}
   }
   float by=pen_.y>0.0?left_+edge:pen_.y<0.0?-right_-1.0:0.0,cap=(last?1.0:-1.0)*(max(left_,right_)+1.0);
   vec2 off=side*by*turn+d*cap; float slope=(pen_.y>0.0?fall:rise)*by*turn; if(pen_.w>.5&&pen_.w<1.5&&right_==0.0&&pen_.y<0.0)slope=fall*by*turn;
   slope+=clamp((b.z/b.w-a.z/a.w)/run,-.02,.02)*cap;
   gl_Position=vec4(here.xy+off/view,here.z+slope-HAIR*(5.0+reach/far_),1.0);
   vRun=vec3((last?run:0.0)+cap,by,run); vPen=vec4(left_,right_,focal/ratio/far_*room.x,pen_.w);
  }`,`
  uniform vec3 ink; varying vec3 vRun; varying vec4 vPen;
  void main(){
   float past=max(max(-vRun.x,vRun.x-vRun.z),0.0),off=vRun.y>0.0?length(vec2(past,vRun.y))-vPen.x:abs(vPen.w-1.0)<.5?max(-vRun.y-vPen.y,past-.5):length(vec2(past,vRun.y))-vPen.y;
   float a=clamp(.5-off,0.0,1.0)*smoothstep(1.5,4.5,vPen.z); if(a<.004)discard;
   gl_FragColor=vec4(ink,a);
  }`,{side:T.DoubleSide,depthWrite:false,...over});
 // Sand at the horizon, a dry blue-green above.
 const sky=make({inverse_:{value:new T.Matrix4()}},'varying vec2 vClip; void main(){vClip=position.xy;gl_Position=vec4(position.xy,1.0,1.0);}',`
  uniform mat4 inverse_; uniform vec3 eye,heaven[2],far_[2]; varying vec2 vClip;
  void main(){vec4 p=inverse_*vec4(vClip,.999,1.0);float up=normalize(p.xyz/p.w-eye).y;
   gl_FragColor=vec4(up<0.0?mix(heaven[0],far_[0],smoothstep(0.0,-.05,up)):mix(heaven[0],heaven[1],smoothstep(0.0,.5,up)),1.0);}`,{depthTest:false,depthWrite:false});
 return {stone,ground,skyline,shadow,line,sky};
}
const PAINT_ORDER=(Object.keys(TONE) as (keyof typeof TONE)[]).sort((a,b)=>TONE[a]-TONE[b]);
type Materials=ReturnType<typeof materials>;

// Compile everything once on an empty scene. A driver that refuses a shader says so here, before the model is touched.
// Its materials keep the compiled programs alive until the drawing goes.
function proof(renderer:T.WebGLRenderer,m:Materials){
 const scene=new T.Scene(),shape=new T.PlaneGeometry(1,1),errors:string[]=[],before=renderer.debug.onShaderError;
 const all=[m.stone(new T.Color(0),false,false),m.stone(new T.Color(0),true,false),m.ground(false),m.ground(true),m.skyline(0,1),m.shadow(true),m.shadow(false),m.line,m.sky],end=()=>{for(const material of all)material.dispose();};
 for(const material of all)scene.add(new T.Mesh(shape,material));
 renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{errors.push([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].filter(Boolean).join(' ')||'a shader did not link');};
 try{renderer.compile(scene,new T.Camera());for(const program of renderer.info.programs??[])(program as unknown as {getUniforms:()=>unknown}).getUniforms();}
 finally{renderer.debug.onShaderError=before;shape.dispose();}
 if(errors.length){end();throw Error(`The drawn style's shaders do not compile: ${errors[0].slice(0,400)}`);}
 return end;
}

// The volume each prism keeps out of the sun: its lit faces where they are, the others moved down the light.
function volumes(casters:InkCaster[],fall:Point){
 const out:number[]=[],set=SET;
 for(const {rings,low,high,drop} of casters){
  const deep=high+drop,y0=low-set,y1=high-set,dx=fall[0]*set,dz=fall[1]*set,mx=fall[0]*deep,mz=fall[1]*deep;
  const at=(p:Point,y:number,moved:boolean):number[]=>moved?[p[0]+dx+mx,y-deep,p[1]+dz+mz]:[p[0]+dx,y,p[1]+dz];
  const quad=(a:number[],b:number[],c:number[],d:number[])=>out.push(...a,...b,...c,...a,...c,...d);
  for(const r of rings){
   const lit=r.map((p,i)=>{const q=r[(i+1)%r.length];return (q[1]-p[1])*fall[0]-(q[0]-p[0])*fall[1]<0;});
   r.forEach((a,i)=>{
    const b=r[(i+1)%r.length],day=lit[i],next=lit[(i+1)%r.length];
    quad(at(a,y0,!day),at(a,y1,!day),at(b,y1,!day),at(b,y0,!day));
    if(day)quad(at(a,y0,false),at(b,y0,false),at(b,y0,true),at(a,y0,true));
    else quad(at(a,y1,false),at(b,y1,false),at(b,y1,true),at(a,y1,true));
    if(day&&!next)quad(at(b,y0,false),at(b,y1,false),at(b,y1,true),at(b,y0,true));
    if(!day&&next)quad(at(b,y1,false),at(b,y0,false),at(b,y0,true),at(b,y1,true));
   });
  }
  for(const [a,b,c] of fill(rings))out.push(...at(a,y1,false),...at(c,y1,false),...at(b,y1,false),...at(a,y0,true),...at(b,y0,true),...at(c,y0,true));
 }
 return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(out,3));
}

// Six corners a line: its outer edge, its own course and its inner edge, at both ends.
function ribbons(lines:number[]){
 const n=lines.length/10,from=new Float32Array(n*18),to=new Float32Array(n*18),pen=new Float32Array(n*24),room=new Float32Array(n*12),index:number[]=[];
 for(let i=0;i<n;i++){
  const l=lines.slice(i*10,i*10+10),o=i*6;
  for(let k=0;k<6;k++){const v=o+k;from.set(l.slice(0,3),v*3);to.set(l.slice(3,6),v*3);pen.set([k>2?1:0,1-k%3,l[6],l[7]],v*4);room.set(l.slice(8),v*2);}
  index.push(o,o+3,o+1,o+1,o+3,o+4,o+1,o+4,o+2,o+2,o+4,o+5);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(from,3));g.setAttribute('to',new T.BufferAttribute(to,3));g.setAttribute('pen_',new T.BufferAttribute(pen,4));g.setAttribute('room',new T.BufferAttribute(room,2));g.setIndex(index);
 return g;
}

// The model's ground leaves out every triangle whose middle lies in a pool, which gives ragged edges.
// Around the pools its level middle is laid again as one sheet, with each pool's own outline cut out.
function openGround(ground:T.Mesh,pools:Point[][],level:number){
 const old=ground.geometry,p=old.getAttribute('position'),shade=old.getAttribute('color'),turn=old.getAttribute('normal'),index=old.getIndex(),n=Math.round(Math.sqrt(p.count));
 if(!index||n*n!==p.count||shade?.itemSize!==4||!turn)throw Error('The ground is not the grid the drawn style expects');
 if(!pools.length)return old;
 const box=new T.Box2().setFromPoints(pools.flat().map(([x,z])=>new T.Vector2(x,z))).expandByScalar(1),x=(i:number)=>p.getX(i),z=(j:number)=>p.getZ(j*n);
 let i0=0,i1=n-1,j0=0,j1=n-1;while(x(i0+1)<box.min.x)i0++;while(x(i1-1)>box.max.x)i1--;while(z(j0+1)<box.min.y)j0++;while(z(j1-1)>box.max.y)j1--;
 const position=[...p.array as Float32Array],colour=[...shade.array as Float32Array],normal=[...turn.array as Float32Array],kept:number[]=[],inside=(v:number)=>{const i=v%n,j=(v-i)/n;return i>=i0&&i<=i1&&j>=j0&&j<=j1;};
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(Math.abs(p.getY(j*n+i)-level)>.004)throw Error('The ground around the pools is not level');
 for(let t=0;t<index.count;t+=3){const v=[index.getX(t),index.getX(t+1),index.getX(t+2)];if(!v.every(inside))kept.push(...v);}
 const edge:number[]=[];
 for(let i=i0;i<i1;i++)edge.push(j0*n+i);for(let j=j0;j<j1;j++)edge.push(j*n+i1);for(let i=i1;i>i0;i--)edge.push(j1*n+i);for(let j=j1;j>j0;j--)edge.push(j*n+i0);
 const ids=[...edge];for(const [px,pz] of pools.flat()){ids.push(position.length/3);position.push(px,level,pz);normal.push(0,1,0);colour.push(1,1,1,1);}
 for(const [a,b,c] of triangles([edge.map((v):Point=>[x(v%n),z((v-v%n)/n)]),...pools]))kept.push(ids[a],ids[c],ids[b]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('color',new T.Float32BufferAttribute(colour,4));g.setIndex(kept);
 return g;
}

// The model's own account of itself, corrected where this style draws something else.
function account(list:string[],drawing:InkDrawing){
 const say=(starts:string,text:string)=>{const i=list.findIndex(a=>a.startsWith(starts));if(i>=0)list[i]=text;};
 say('Only elements recorded as found are shown.',`Only elements recorded as found are shown. No wall height is published, so every wall is cut at ${CUT} m and left open.`);
 say('Lines that the figure draws dashed','Lines that the figure draws dashed, without a stated meaning, are dashed strips on the ground, not walls.');
 say('Surface art uses','Colour, ink and shadow belong to the drawing. They do not record stones, surfaces or weathering.');
 if(drawing.walls)list.push(`The figure’s filled walls were traced as squares of 0.25 m. Here their outlines are straightened by at most ${(Math.ceil(drawing.straightened*100-1e-6)/100).toFixed(2)} m, and a wall that bounds a pool takes the pool’s own traced edge.`);
}

export function createInk({map,renderer,scene,model,planId,layer}:InkSetting):Ink{
 const {root}=model,frame=root.children.find(o=>!o.userData.siteContext&&o.children.length),ground=root.children.find(o=>o.userData.siteContext==='ground') as T.Mesh|undefined;
 const surfaceAt=ground?.userData.surfaceAt as ((x:number,z:number)=>number)|undefined;if(!frame||!ground||!surfaceAt)throw Error('The drawn style needs a model set in its landscape');
 root.updateMatrixWorld(true);
 // The smooth model floats a little above its ground. The drawing stands on it.
 const place=new T.Group(),gap=surfaceAt(frame.position.x,frame.position.z)-frame.position.y;place.name='drawn-plan';place.position.copy(frame.position);place.position.y+=gap;place.rotation.copy(frame.rotation);place.updateMatrix();
 const turn=frame.rotation.y,east=-LIGHT.x/LIGHT.y,south=-LIGHT.z/LIGHT.y,fall:Point=[east*Math.cos(turn)-south*Math.sin(turn),east*Math.sin(turn)+south*Math.cos(turn)];
 const drawing=drawPlan(planId,layer,fall),world=(p:Point):Point=>{const v=new T.Vector3(p[0],0,p[1]).applyMatrix4(place.matrix).applyMatrix4(root.matrixWorld);return[v.x,v.z];};
 const size=model.framing.getSize(new T.Vector3()),middle=model.framing.getCenter(new T.Vector3());
 const shared:Uniforms={sun:{value:SUN},eye:{value:new T.Vector3()},walking:{value:0},air:{value:SKY[0]},ink:{value:INK},near_:{value:GROUND},far_:{value:HILLS},heaven:{value:SKY},chosen:{value:CHOSEN},
  day:{value:PAINT_ORDER.map(k=>paint(PAINT[k][0]))},night:{value:PAINT_ORDER.map(k=>paint(PAINT[k][1]))},middle:{value:middle},reach:{value:Math.max(size.x,size.z)/2},
  view:{value:new T.Vector2(1,1)},pen:{value:1.5},ratio:{value:1},unit:{value:1},focal:{value:1},setBack:{value:0}};
 const sheet=openGround(ground,drawing.pools.map(r=>r.map(world)),place.position.y+root.position.y),m=materials(shared),end=proof(renderer,m);

 // From here on the model itself changes: the same features, drawn plainly.
 const levels=frame.children.find(o=>o.userData.evidence==='published-spot-levels');
 root.remove(...root.children.filter(o=>o!==ground));root.add(place);
 if(levels){
  // The measured spot levels stay at their true height. Their tethers start from the drawn ground.
  levels.position.y=-gap;place.add(levels);
  levels.traverse(o=>{if(o instanceof T.Line){const p=o.geometry.getAttribute('position') as T.BufferAttribute;p.setY(0,gap);o.computeLineDistances();}});
 }
 const extra=new T.Group(),strokes=new T.Group();extra.name='ink';scene.add(extra);extra.add(strokes);
 const stencil=renderer.getContext().getContextAttributes()?.stencil===true;
 model.selectable.length=0;
 for(const part of drawing.parts){
  const g=new T.BufferGeometry(),light=new T.Color(0);g.setAttribute('position',new T.Float32BufferAttribute(part.position,3));g.setAttribute('normal',new T.Float32BufferAttribute(part.normal,3));g.setAttribute('tone',new T.Float32BufferAttribute(part.tone,1));
  const mesh=new T.Mesh(g,m.stone(light,false,!part.solid));mesh.userData={featureId:part.id,walkSurface:true,...(part.solid?{}:{walkCollision:false})};mesh.name=part.id;place.add(mesh);model.selectable.push(mesh);
  if(stencil){const dark=new T.Mesh(g,m.stone(light,true,!part.solid));dark.renderOrder=3;strokes.add(dark);}
 }
 ground.geometry=sheet;ground.material=m.ground(false);ground.renderOrder=-3;
 root.updateMatrixWorld(true);strokes.matrixAutoUpdate=false;strokes.matrix.copy(place.matrixWorld);
 if(stencil){
  // Only the ground near the plan can take a shadow.
  const p=sheet.getAttribute('position'),all=sheet.getIndex()!,box=model.framing.clone().expandByScalar(4),near:number[]=[],v=new T.Vector3(),there=(i:number)=>{v.fromBufferAttribute(p,i);return v.x>box.min.x&&v.x<box.max.x&&v.z>box.min.z&&v.z<box.max.z;};
  for(let t=0;t<all.count;t+=3){const ids=[all.getX(t),all.getX(t+1),all.getX(t+2)];if(ids.some(there))near.push(...ids);}
  const g=new T.BufferGeometry();for(const name of ['position','normal','color'])g.setAttribute(name,sheet.getAttribute(name));g.setIndex(near);
  const dark=new T.Mesh(g,m.ground(true));dark.renderOrder=3;dark.matrixAutoUpdate=false;dark.matrix.copy(ground.matrixWorld);extra.add(dark);
  const shape=volumes(drawing.casters,fall);for(const back of [true,false]){const mesh=new T.Mesh(shape,m.shadow(back));mesh.renderOrder=back?1:2;mesh.frustumCulled=false;strokes.add(mesh);}
 }
 const pens=new T.Mesh(ribbons(drawing.lines),m.line);pens.renderOrder=4;pens.frustumCulled=false;strokes.add(pens);
 const horizon=[[0,1],[-.8,.6],[.8,.6]].map(([x,y])=>{const mesh=new T.Mesh(sheet,m.skyline(x,y));mesh.renderOrder=-9000;mesh.matrixAutoUpdate=false;mesh.matrix.copy(ground.matrixWorld);extra.add(mesh);return mesh;});
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),m.sky);sky.renderOrder=-10000;sky.frustumCulled=false;extra.add(sky);
 renderer.shadowMap.enabled=false;
 account(model.assumptions,drawing);
 const note=document.createElement('p');note.className='ink-note';note.textContent=NOTE;note.hidden=true;map.getContainer().appendChild(note);

 const set=(name:string,value:number)=>{shared[name].value=value;};
 return {render(camera,eye,walking){
  const canvas=renderer.domElement,w=canvas.width,h=canvas.height,ratio=w/Math.max(1,canvas.clientWidth),e=camera.projectionMatrix.elements;
  note.hidden=!walking;sky.visible=walking;for(const mesh of horizon)mesh.visible=walking;
  // Metres to one unit of the matrix's w, and pixels to one metre at one metre's distance.
  const unit=1/Math.hypot(e[3],e[7],e[11]),focal=h/2*Math.hypot(e[1],e[5],e[9])*unit;
  (shared.view.value as T.Vector2).set(w/2,h/2);(shared.eye.value as T.Vector3).copy(eye);
  set('walking',walking?1:0);set('ratio',ratio);set('unit',unit);set('focal',focal);set('pen',(walking?1.7:1.5)*ratio);
  // From eye level one pixel up on open ground is d²/(1.6 × focal length) metres farther off. In depth that is the
  // same step at every distance, so the inked land can be kept behind the real one by a single number.
  const c=[3,7,11].reduce((a,b)=>Math.abs(e[b])>Math.abs(e[a])?b:a),depth=Math.abs(e[14]-e[15]*e[c-1]/e[c])*unit;
  set('setBack',depth*3*Number(shared.pen.value)/(1.6*focal));
  (m.sky.uniforms.inverse_.value as T.Matrix4).copy(camera.projectionMatrix).invert();
  if(stencil)renderer.clearStencil();
  renderer.render(scene,camera);
  // The map keeps its tiles' clipping shapes in the stencil. Leave it empty and have them drawn afresh.
  if(stencil){renderer.clearStencil();const painter=(map as unknown as {painter?:{currentStencilSource?:unknown}}).painter;if(painter)painter.currentStencilSource=undefined;}
 },dispose(){note.remove();end();}};
}

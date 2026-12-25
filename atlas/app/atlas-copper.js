// The copper sheet, drawn with WebGL.
//
// The metal is one endless surface in its own units, not a picture that is
// repeated or stretched. Two seamless noise tiles are drawn once: fine relief
// (grain, scratches, pits) and broad relief (dents, creases, corrosion). Each
// is sampled at an angle that never lines up with the page, so no edge, join
// or repeat appears however wide the window or long the scroll.
//
// The sheet is cut in strips that meet without a join, held in a ring. Only
// strips near the window exist, and scrolling cuts a new one instead of
// redrawing the page.
//
// Positions are in sheet units with y pointing down.

import {cracks,gaps,ghosts,inscribe,parted,words} from './atlas-landing-metal.js';

export const GRAIN=512,BROAD=1024;

const quad=`
attribute vec2 point;
varying vec2 uv;
void main(){uv=vec2(point.x,1.-point.y);gl_Position=vec4(point*2.-1.,0.,1.);}`;
// Textures drawn on the GPU keep y pointing down in both directions.
const flat_=`
attribute vec2 point;
varying vec2 uv;
void main(){uv=point;gl_Position=vec4(point*2.-1.,0.,1.);}`;

const noise=`
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*p.y*41.7);}
vec2 hash2(vec2 p){return vec2(hash(p+17.3),hash(p*1.7+91.1));}
// Whole-number wrap. The half keeps cell n from landing on n instead of 0.
vec2 wrap(vec2 c,vec2 n){return floor(mod(c+.5,n));}
// Gradient noise that repeats every n cells.
float grad(vec2 p,vec2 n,float s){
  vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  vec4 d;
  for(int k=0;k<4;k++){
    vec2 o=vec2(mod(float(k),2.),floor(float(k)/2.));
    float a=6.2832*hash(wrap(i+o,n)+s);
    float v=dot(vec2(cos(a),sin(a)),f-o);
    if(k==0)d.x=v;else if(k==1)d.y=v;else if(k==2)d.z=v;else d.w=v;
  }
  return mix(mix(d.x,d.y,u.x),mix(d.z,d.w,u.x),u.y);
}
float fbm(vec2 p,vec2 n,float s){
  float v=0.,a=.5;
  for(int k=0;k<5;k++){v+=a*grad(p,n,s+float(k)*7.7);p*=2.;n*=2.;a*=.5;}
  return v;
}
float fbm(vec2 p,float n,float s){return fbm(p,vec2(n),s);}`;

const encode=`
uniform float texel,bias;
void main(){
  vec4 c=field(uv);
  vec2 e=vec2(texel,0.);
  vec2 s=vec2(field(uv+e).x-field(uv-e).x,field(uv+e.yx).x-field(uv-e.yx).x)*SLOPE;
  // Without float textures the slopes share eight bits, so dither the steps.
  if(bias>0.)s+=(vec2(hash(uv*911.+3.),hash(uv*877.+7.))-.5)/255.;
  gl_FragColor=vec4(bias+s,c.yz);
}`;

// Fine relief. x is height, y is how deep a point sits, z is speckle.
const grainShader=`
precision highp float;
varying vec2 uv;
${noise}
#define SLOPE 5.2
// Single strokes left by handling: each has its own length, angle and weight.
// None runs straight up or across the page, where it would look like a join.
float slant(float r){
  float k=floor(r*4.),t=(fract(r*4.)-.5)*(k==1.?32.:k==3.?20.:16.);
  return radians(t+(k<1.?40.:k<2.?86.:k<3.?132.:171.));
}
float scratches(vec2 p,float n,float long_,float s){
  vec2 q=p*n,i=floor(q),f=q-i;float v=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 c=vec2(float(x),float(y)),cell=wrap(i+c,vec2(n));
    vec2 r=hash2(cell+s);
    float keep=hash(cell+s+3.1),turn=slant(hash(cell+s+8.7));
    vec2 d=f-c-r,dir=vec2(cos(turn),sin(turn));
    float along=dot(d,dir),across=dot(d,vec2(-dir.y,dir.x))+.05*along*along*(r.x-.5);
    float reach=long_*mix(.25,1.,r.y);
    float w=n*mix(.00085,.0014,hash(cell+s+5.9));
    v=max(v,step(.42,keep)*mix(.25,1.,keep*keep)*exp(-across*across/(w*w))*smoothstep(reach,reach*.35,abs(along)));
  }
  return v;
}
vec4 field(vec2 p){
  float h=0.,a=.62,n=14.;vec2 q=p*n;
  for(int k=0;k<5;k++){h+=a*grad(q,vec2(n),3.+float(k)*7.7);q*=2.;n*=2.;a*=.40;}
  h-=.070*scratches(p,5.,.72,11.)+.055*scratches(p,8.,.72,23.)+.04*scratches(p,14.,.7,37.);
  // Corrosion pits of uneven size and outline, clustered rather than scattered.
  float pits=0.;
  vec2 warp=.35*vec2(fbm(p*30.,30.,41.),fbm(p*30.,30.,53.));
  for(int o=0;o<2;o++){
    float n=o==0?34.:78.;
    vec2 q=p*n+warp*(o==0?1.6:2.2),i=floor(q),f=fract(q);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 c=vec2(float(x),float(y)),cell=wrap(i+c,vec2(n));
      vec2 r=hash2(cell+float(o)*31.);
      float size=mix(.05,o==0?.34:.42,pow(hash(cell+5.5+float(o)),3.));
      float cluster=smoothstep(-.02,.26,fbm(p*5.,5.,67.));
      float d=length(c+r*.8+.1-f);
      pits=max(pits,smoothstep(size,size*.25,d)*cluster*step(.35,hash(cell+9.1)));
    }
  }
  h-=.17*pits;
  vec2 grit=vec2(fbm(p*22.,22.,83.),fbm(p*22.,22.,97.));
  float speckle=fbm((p+grit*.034)*44.,44.,71.);
  return vec4(h,clamp(.5-h*1.1+.35*pits,0.,1.),clamp(.5+speckle*1.6,0.,1.),1.);
}
${encode}`;

// Broad relief. x is the shape of the sheet, y where corrosion grew, z tarnish.
const broadShader=`
precision highp float;
varying vec2 uv;
${noise}
#define SLOPE 9.
vec4 field(vec2 p){
  vec2 w=.09*vec2(fbm(p*4.,4.,101.),fbm(p*4.,4.,113.));
  float h=.8*fbm((p+w)*4.,4.,5.);
  // Creases where the sheet was rolled and forced open.
  float ridge=1.-abs(2.2*fbm((p+w*1.6)*vec2(3.,6.),vec2(3.,6.),29.));
  h+=.10*pow(clamp(ridge,0.,1.),9.);
  float growth=fbm((p+w*2.4)*7.,7.,37.)*1.2+.5*fbm((p+w)*22.,22.,43.);
  float tarnish=fbm((p+w)*5.,5.,59.)*1.25+.35*fbm(p*18.,18.,61.);
  return vec4(h,clamp(.5+growth,0.,1.),clamp(.5+tarnish,0.,1.),1.);
}
${encode}`;

// Turn a strip of lettering into a groove: red is metal that is lost, green
// the cut itself, blue the metal the tool pushed aside. Alpha carries the dots
// that stand for lost letters, which are not cut.
const cutShader=`
precision highp float;
varying vec2 uv;
uniform sampler2D source;
uniform vec2 axis;
uniform float first;
uniform vec2 part;
void main(){
  vec2 uv=vec2(uv.x,part.x+uv.y*part.y);
  vec4 sum=vec4(0.);float near=0.,far=0.;
  for(int i=-8;i<=8;i++){
    float x=float(i);
    vec4 c=texture2D(source,uv+axis*x),w=texture2D(source,uv+axis*x*1.9);
    if(first>.5){c=c.grrb;w=w.grrb;}
    float a=exp(-x*x/3.4),b=exp(-x*x/26.);
    sum.r+=c.r*a;sum.g+=c.g*a;sum.b+=w.b*b;sum.a+=c.a*a;near+=a;far+=b;
  }
  gl_FragColor=vec4(sum.r/near,sum.g/near,sum.b/far,sum.a/near);
}`;

const sheetShader=`
precision highp float;
varying vec2 uv;
uniform sampler2D grain,broad,letters,filled,light;
uniform vec2 view,lamp,span;
uniform float down,turn,roll,pitch,slots,worn,plain,bias;
vec2 spin(vec2 p,vec2 a){return vec2(a.x*p.x-a.y*p.y,a.y*p.x+a.x*p.y);}
vec2 back(vec2 p,vec2 a){return vec2(a.x*p.x+a.y*p.y,-a.y*p.x+a.x*p.y);}

// How far the words being read have gone from dots to whole letters here.
float melt=0.;
// Strips live in a ring.
vec2 ring(vec2 p){return vec2(p.x/span.x,fract(p.y/pitch/slots));}
vec4 cut(vec2 p){
  vec4 c=texture2D(letters,ring(p));
  if(melt>0.)c=mix(c,texture2D(filled,ring(p)),melt);
  return c*step(0.,p.y)*(1.-plain);
}
vec3 room(vec3 r){
  // A dim room: a tall opening above and to one side, a warm floor below.
  float up=-r.y;
  vec3 c=mix(vec3(.040,.022,.012),vec3(.20,.155,.115),smoothstep(-.85,.95,up));
  c+=vec3(.175,.138,.100)*exp(-pow((up-.30+.18*r.x)/.30,2.));
  return c;
}
void main(){
  vec2 at=uv*view,p=vec2(at.x,at.y+down);
  float onRoll=step(at.y,roll);
  float t=mix(-.74,.985,clamp(at.y/max(roll,.001),0.,1.)),bend=sqrt(1.-t*t);
  if(onRoll<.5&&plain<.5)melt=texture2D(light,uv).b;
  if(onRoll>.5)p=vec2(at.x+371.,asin(t)*roll/1.725-turn);

  vec2 a1=vec2(.9205,.3907),a2=vec2(.8480,-.5299),a3=vec2(.9781,.2079);
  if(plain>.5){a1=a2=a3=vec2(1.,0.);}
  vec4 g=texture2D(grain,spin(p,a1)/${GRAIN}.);
  vec4 f=texture2D(grain,spin(p,a2)*(plain>.5?2.:2.37)/${GRAIN}.+.37);
  vec4 b=texture2D(broad,spin(p,a3)/${BROAD}.);
  vec2 slope=back(g.rg-bias,a1)*1.05+back(f.rg-bias,a2)*.46;
  vec2 shape=back(b.rg-bias,a3)*.56;
  float deep=g.b*.65+f.b*.35,speck=f.a,growth=b.b,tarnish=b.a;

  // Hand-cut edges wander a little, and each stroke bites to its own depth.
  vec2 q=p+(f.ba-.5)*1.5+(g.ba-.5)*1.1;
  float e=.55;
  vec4 c=cut(q),l=cut(q-vec2(e,0.)),r=cut(q+vec2(e,0.)),u=cut(q-vec2(0.,e)),d=cut(q+vec2(0.,e));
  if(onRoll>.5)c=l=r=u=d=vec4(0.);
  // Metal is lost here. The break is ragged, and its rim is bent and corroded.
  vec2 qh=p+(b.ba-.5)*13.+(f.ba-.5)*3.+(g.ba-.5)*1.;
  vec4 hole=onRoll>.5?vec4(0.):vec4(cut(qh).r,cut(qh+vec2(1.1,0.)).r,cut(qh+vec2(0.,1.1)).r,0.);
  float tear=hole.x,lost=smoothstep(.47,.53,tear);
  float rim=smoothstep(.02,.47,tear)*(1.-lost);
  float bite=2.3+1.5*(g.a-.5)+.9*(tarnish-.5);
  vec2 groove=vec2(r.g-l.g,d.g-u.g)*bite;
  vec2 lip=vec2(r.b*(1.-r.g)-l.b*(1.-l.g),d.b*(1.-d.g)-u.b*(1.-u.g))*2.6;
  groove+=(hole.yz-hole.x)*2.6;
  slope+=slope*c.g*1.4;
  vec3 n=normalize(vec3(-slope-shape*1.15+groove-lip,1.));

  float under=max(0.,at.y-roll);
  if(roll>0.&&onRoll<.5)n=normalize(n+vec3(0.,-.42*exp(-under/16.),0.));
  if(onRoll>.5){
    vec3 axis=vec3(0.,t,bend),along=vec3(0.,bend,-t);
    n=normalize(axis*1.+vec3(1.,0.,0.)*n.x*.55+along*n.y*.55);
  }

  // Three states of one metal: worn bright, browned, and grown over green.
  float brown=clamp(.30+1.05*(tarnish-.5)+.75*(deep-.5)+.70*c.g-.5*c.b*(1.-c.g),0.,1.);
  // Green starts in pits, dents and the corners of a cut, then spreads.
  float corner=c.g*(1.-smoothstep(.55,.96,c.g));
  float green=growth-.5+.50*(deep-.5)+.40*(speck-.5)+.34*corner+.07*c.g;
  green=smoothstep(.24,.50,green)*mix(.72,.94,speck);
  if(onRoll>.5){
    // The back of the sheet is grown over, and rubbed bare along the crest.
    float crest=exp(-pow((t+.50)/.20,2.));
    green=clamp(.95+.5*(growth-.5)+.3*(speck-.5)-crest*(.62+.9*(tarnish-.42)),0.,1.);
    brown=.62;
  }
  green=max(green,rim*.75*smoothstep(.35,.65,speck+.25*(growth-.5)));
  green*=1.-worn;brown*=1.-.86*worn;

  vec3 eye=normalize(vec3((.5-uv)*vec2(.55,.34),1.));
  vec3 toLamp=vec3(lamp-at,150.);
  float far=dot(toLamp,toLamp);
  vec3 L=toLamp*inversesqrt(far);
  float fall=1./(1.+max(0.,far-22500.)/150000.);
  if(plain>.5){L=normalize(vec3(-.25,-.5,1.));fall=.40+.60*worn;eye=vec3(0.,0.,1.);}
  // The near wall of a cut shades its floor.
  float shade=1.-.72*c.g*(1.-cut(q+normalize(L.xy+1e-4)*2.6).g);
  float open=(1.-.5*c.g)*(1.-.42*smoothstep(.45,.95,deep));
  // The lamp gives way a little around a chosen word, so its letters are the
  // light. The halo has no edge: it thins out with distance from the strokes.
  float halo=onRoll>.5?0.:1.-exp(-2.4*texture2D(light,uv).g);
  float calm=1.-.72*halo;

  float nl=max(0.,dot(n,L)),nv=max(.08,dot(n,eye));
  vec3 h=normalize(L+eye);
  float nh=max(0.,dot(n,h));
  float rough=mix(.31,.51,brown);
  float a=rough*rough,k=nh*nh*(a*a-1.)+1.;
  float ggx=a*a/(3.1416*k*k)*.25/mix(nv*nl+.12,1.,.5);
  vec3 bright=vec3(.98,.405,.175),dull=vec3(.42,.128,.046);
  vec3 f0=mix(bright,dull,brown);
  vec3 power=vec3(1.,.86,.66)*fall*calm;
  vec3 metal=f0*(ggx*nl*power*1.65*shade+room(reflect(-eye,n))*open*(plain>.5?1.25:.92));
  // The lamp also spreads: a wide warm pool that leaves the far copper dark.
  vec2 off=lamp-at;
  vec3 high=normalize(vec3(off,320.));
  float nw=max(0.,dot(n,normalize(high+eye))),w=1.-.75*nw*nw;
  float pool=calm*(1.-plain)*.0796/(w*w)*max(0.,dot(n,high))/(1.+dot(off,off)/130000.);
  metal+=f0*vec3(1.,.80,.56)*(pool*1.3+plain*nl*.2)*shade;
  if(halo>0.){
    // Their light falls on the copper too, and dents that face them catch it.
    vec2 far_=vec2(14.)/view;
    vec2 toward=vec2(texture2D(light,uv+vec2(far_.x,0.)).g-texture2D(light,uv-vec2(far_.x,0.)).g,
      texture2D(light,uv+vec2(0.,far_.y)).g-texture2D(light,uv-vec2(0.,far_.y)).g);
    float caught=max(0.,dot(n,normalize(vec3(toward*3.2,.62))));
    metal+=f0*vec3(1.,.50,.15)*halo*halo*caught*caught*.42;
  }
  metal*=1.-.34*c.g;

  // Green copper salts are chalky and uneven, never one colour.
  vec3 crust=mix(vec3(.050,.088,.066),vec3(.215,.300,.232),smoothstep(.36,.80,speck+.35*(growth-.5)));
  crust=mix(crust,vec3(.105,.190,.178),.55*smoothstep(.45,.72,tarnish));
  crust=mix(crust,vec3(.085,.062,.036),.55*smoothstep(.52,.86,deep));
  if(onRoll>.5)crust=vec3(.026,.066,.051)*(.72+.42*speck+.5*(tarnish-.4))+vec3(.010,.008,.004)*growth;
  vec3 mineral=crust*(nl*power*1.5*shade+vec3(1.,.90,.74)*pool*1.9*shade+.26*open);
  vec3 color=mix(metal,mineral,green);
  if(onRoll>.5){
    // Round it: a lit crest, a dark belly, and warm light thrown back by the sheet.
    float ripple=(g.a-.5)*.10+(deep-.5)*.16+(tarnish-.5)*.10;
    float near=plain>.5?.55:1./(1.+pow((lamp.x-at.x)/(view.x*.34),2.));
    float sheen=exp(-pow((t+.60+ripple)/.10,2.)),spread=exp(-pow((t+.52)/.34,2.));
    vec3 body=mix(f0*.085,crust*.62,green);
    color=body*(.34+.66*smoothstep(1.,-.35,t)+spread*.55);
    color+=mix(vec3(.60,.295,.155),vec3(.135,.165,.125),green*.85)*sheen*(.22+.62*near)*(.55+.9*(1.-deep));
    color+=vec3(.125,.052,.022)*exp(-pow((t-.91)/.07,2.))*(.35+.65*near)*(.55+.9*speck);
    color*=1.-smoothstep(.955,1.,t);
    color*=.35+.65*smoothstep(-.99,-.80,t);
  }else if(roll>0.){
    // The roll stands off the sheet and throws its shadow down it.
    color*=1.-.86*exp(-under*under/420.)-.13*exp(-under/70.);
  }

  if(onRoll<.5&&lost>0.){
    // Through the hole: a dark table, shaded by the edge that stands above it.
    float above=cut(qh+normalize(L.xy+1e-4)*11.).r,nearby=cut(qh+normalize(L.xy+1e-4)*4.).r;
    vec3 table=vec3(.0085,.0052,.0036)*(1.+.7*(b.a-.5)+.5*(speck-.5))*(1.+pool*7.)*(.2+.45*smoothstep(.3,.9,above)+.35*smoothstep(.3,.9,nearby));
    color=mix(color,table,lost);
  }
  // Lost letters are dotted on, not cut: dark on the copper, pale over a hole.
  float bare=onRoll>.5?0.:1.-smoothstep(.1,.5,c.g);
  // Halfway to whole letters both are there at half strength, so that the
  // light never dips between them.
  vec4 before=cut(p),after=before,deepest=c,whole=c;
  if(melt>0.){
    before=texture2D(letters,ring(p));after=texture2D(filled,ring(p));
    deepest=texture2D(letters,ring(q));whole=texture2D(filled,ring(q));
  }
  float dots=(1.-smoothstep(.1,.5,deepest.g))*smoothstep(.05,.30,before.a),kept=(1.-smoothstep(.1,.5,whole.g))*smoothstep(.05,.30,after.a);
  dots=onRoll>.5?0.:mix(dots,kept,melt);
  float edge=bare*smoothstep(.05,.30,cut(p-vec2(.7,1.1)).a)*(1.-dots);
  color*=1.+edge*.7*(1.-lost);
  color=mix(color,mix(color*.07,vec3(.26,.21,.16),lost),dots*mix(.92,.75,lost));
  float on=onRoll>.5?0.:texture2D(light,uv).r;
  if(on>0.){
    // Light standing in the cut: hot at the bottom, amber up its walls, and the
    // edge left dark so the letters keep their shape on bright metal.
    vec2 pair=vec2(1.-melt,melt),g=vec2(deepest.g,whole.g),b=vec2(deepest.b,whole.b);
    float lit=dot(pair,smoothstep(.30,1.,g)),core=dot(pair,smoothstep(.35,1.05,b)*smoothstep(.70,1.,g));
    // The floor of the cut is uneven, and its own dents shade the glow.
    vec3 flame=mix(vec3(.62,.115,.010),vec3(2.8,.98,.14),core)*(.50+.95*(1.-deep))*(.55+.50*max(0.,dot(n,normalize(vec3(-.35,-.45,1.)))));
    color=mix(color,color*.24,on*smoothstep(.02,.45,c.g));
    color+=on*(flame*lit+vec3(.34,.12,.025)*c.b*(1.-c.g)*.5+vec3(2.,.90,.20)*dots);
  }
  color=color*(1.+color*.10)/(1.+color*.62);
  color=pow(color,vec3(1./2.2));
  color+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  gl_FragColor=vec4(color,1.);
}`;

// Without a graphics card a browser imitates one on the processor, which takes
// seconds over what a card does in milliseconds. Ask a spare canvas first,
// because a canvas that has held one kind of context cannot hold another.
let emulated;
function noCard(){
  if(emulated===undefined){
    const gl=document.createElement('canvas').getContext('webgl',{failIfMajorPerformanceCaveat:true});
    const info=gl?.getExtension('WEBGL_debug_renderer_info');
    emulated=!gl||/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return emulated;
}

export function copperSheet(canvas,{preserve=false}={}){
  if(noCard())return null;
  const options={alpha:false,antialias:false,depth:false,powerPreference:'low-power',preserveDrawingBuffer:preserve};
  const gl=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
  if(!gl)return null;
  const programs=[],textures=[],buffers=[];
  function program(vertex,fragment){
    const p=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'Shader');
      gl.attachShader(p,shader);gl.deleteShader(shader);
    }
    gl.bindAttribLocation(p,0,'point');
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'Program');
    programs.push(p);
    const known={};
    return {p,at:name=>known[name]??=gl.getUniformLocation(p,name)};
  }
  // Half-float slopes keep broad dents smooth; eight bits would show steps.
  const modern=typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext;
  let float=modern&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
  function texture(w,h,{wrap=gl.CLAMP_TO_EDGE,down=wrap,mip=false,deep=false}={}){
    const t=gl.createTexture();textures.push(t);
    gl.bindTexture(gl.TEXTURE_2D,t);
    if(deep)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,down);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    return t;
  }
  const points=gl.createBuffer();buffers.push(points);
  gl.bindBuffer(gl.ARRAY_BUFFER,points);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const frame=gl.createFramebuffer();
  function into(target,x,y,w,h){
    gl.bindFramebuffer(gl.FRAMEBUFFER,target?frame:null);
    if(target)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,target,0);
    gl.viewport(x,y,w,h);
  }
  if(float){
    into(texture(4,4,{deep:true}),0,0,4,4);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)float=null;
    gl.deleteTexture(textures.pop());
  }
  const bias=float?0:.5;
  const bind=(unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);};

  function bake(fragment,size){
    const t=texture(size,size,{wrap:gl.REPEAT,mip:true,deep:!!float}),b=program(flat_,fragment);
    gl.useProgram(b.p);gl.uniform1f(b.at('texel'),1/size);gl.uniform1f(b.at('bias'),bias);
    into(t,0,0,size,size);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  const grain=bake(grainShader,1024),broad=bake(broadShader,512);
  const cut=program(flat_,cutShader),sheet=program(quad,sheetShader);
  const strip=document.createElement('canvas'),pen=strip.getContext('2d',{willReadFrequently:false});
  const spot=document.createElement('canvas'),brush=spot.getContext('2d'),spare=document.createElement('canvas'),soft=spare.getContext('2d');
  const glowing=texture(1,1);
  let was='';
  // Two rings: the sheet as it is, and the strips with words being read, whose
  // lost letters are whole there. The picture melts from one into the other.
  let ring=texture(1,1),second=texture(1,1),raw=null,half=null,slots=1,density=1,held=[],ready=[],layout=null;

  // Strips are cut at close to screen resolution. The profile is soft, so they
  // never need to be sharper than this. Each is drawn with a margin, so that
  // the blur finds the letters on both sides of a join.
  const MARGIN=12;
  let tall=1;
  function fit(next,perUnit){
    layout=next;held=[];ready=[];was='';
    density=Math.min(2.6,Math.max(1.5,perUnit));
    slots=Math.ceil(next.H/next.band)+3;
    const w=Math.round(next.W*density),h=Math.round(next.band*density);
    tall=h+2*Math.round(MARGIN*density);
    strip.width=w;strip.height=tall;
    for(const t of [ring,second,raw,half])if(t){gl.deleteTexture(t);textures.splice(textures.indexOf(t),1);}
    ring=texture(w,h*slots,{down:modern?gl.REPEAT:gl.CLAMP_TO_EDGE});second=texture(w,h*slots,{down:modern?gl.REPEAT:gl.CLAMP_TO_EDGE});raw=texture(w,tall);half=texture(w,tall);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    spot.width=Math.round(next.W*.6);spot.height=Math.round(next.H*.6);
    // The halo is all blur, so half of that is enough.
    spare.width=Math.ceil(spot.width/2);spare.height=Math.ceil(spot.height/2);
  }
  // Cut a strip. Given spans of words, cut it with their lost letters like the
  // rest, and with an edge between letters that meet.
  function engrave(index,spans=[]){
    const slot=index%slots,done=spans.length?ready:held,name=[index,...spans].join(' ');
    if(done[slot]===name)return false;
    done[slot]=name;
    const w=strip.width,h=Math.round(layout.band*density),edge=(tall-h)/2,ky=h/layout.band,from=index*layout.band;
    pen.setTransform(1,0,0,1,0,0);pen.globalCompositeOperation='source-over';
    pen.fillStyle='#000';pen.fillRect(0,0,w,tall);
    pen.setTransform(w/layout.W,0,0,ky,0,edge-from*ky);
    pen.strokeStyle='#f00';inscribe(pen,layout,from-MARGIN,from+layout.band+MARGIN);
    for(const span of spans)parted(pen,layout,...span,()=>{pen.strokeStyle='#000';},()=>{pen.strokeStyle='#f00';});
    pen.globalCompositeOperation='lighter';
    pen.strokeStyle='#900';cracks(pen,layout,from-MARGIN,from+layout.band+MARGIN);
    pen.globalCompositeOperation='source-over';
    pen.fillStyle='#0f0';gaps(pen,layout,from-MARGIN,from+layout.band+MARGIN);
    pen.globalCompositeOperation='lighter';
    pen.strokeStyle='#00f';
    let next=0;
    for(const [start,end] of [...spans,[Infinity,0]]){ghosts(pen,layout,from-MARGIN,from+layout.band+MARGIN,next,start-1);next=end+1;}
    // A lost letter may stand over a hole, so only the cut gives way around it.
    for(const span of spans)parted(pen,layout,...span,()=>{pen.globalCompositeOperation='multiply';pen.strokeStyle='#0ff';},
      ()=>{pen.globalCompositeOperation='lighter';pen.strokeStyle='#f00';},layout.filled);
    bind(3,raw);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,strip);
    gl.useProgram(cut.p);gl.uniform1i(cut.at('source'),3);
    // Small letters are cut with a smaller tool.
    const step=density*.42*Math.min(1,Math.max(.6,layout.k/.6));
    gl.uniform1f(cut.at('first'),1);gl.uniform2f(cut.at('axis'),step/w,0);gl.uniform2f(cut.at('part'),0,1);
    into(half,0,0,w,tall);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    bind(3,half);
    gl.uniform1f(cut.at('first'),0);gl.uniform2f(cut.at('axis'),0,step/tall);gl.uniform2f(cut.at('part'),edge/tall,h/tall);
    into(spans.length?second:ring,0,slot*h,w,h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    return true;
  }
  // Have the strips in view ready for the words being read. Those that already
  // show are cut at once, the others two in a frame, so that opening a long
  // sentence does not hold the picture up. True when nothing is left to cut.
  function prepare(first,last,filled){
    const spans=[];
    for(const {start,end} of [...filled].sort((a,b)=>a.start-b.start)){
      const before=spans.at(-1);
      if(before&&start<=before[1]+1)before[1]=Math.max(before[1],end);else spans.push([start,end]);
    }
    const reach=(start,end)=>{
      const words=layout.targets.slice(start,end+1);
      return [Math.floor((Math.min(...words.map(t=>t.low))-MARGIN)/layout.band),Math.floor((Math.max(...words.map(t=>t.high))+MARGIN)/layout.band)];
    };
    const far=spans.map(([start,end])=>reach(start,end)),seen=filled.filter(f=>f.level>0).map(f=>reach(f.start,f.end));
    let free=2;
    for(let i=first;i<=last;i++){
      const here=spans.filter((_,n)=>far[n][0]<=i&&far[n][1]>=i);
      if(!here.length)continue;
      const shows=seen.some(([a,b])=>a<=i&&b>=i);
      if(!shows&&!free){if(ready[i%slots]!==[i,...here].join(' '))return false;continue;}
      if(engrave(i,here)&&!shows)free--;
    }
    return true;
  }
  // Which letters are lit: red follows their strokes, green is the calm around
  // them. Blue is how far their lost letters have gone from dots to strokes.
  function shine(down,spans,filled){
    const key=spans.length||filled.length?JSON.stringify([down,spans,filled]):'none';
    if(key===was)return;
    was=key;
    const k=spot.width/layout.W,fine=spare.width/layout.W,away=spare.width*2;
    for(const p of [brush,soft]){p.shadowColor='transparent';p.setTransform(1,0,0,1,0,0);p.globalCompositeOperation='source-over';p.fillStyle='#000';p.fillRect(0,0,spot.width,spot.height);}
    brush.globalCompositeOperation='lighter';brush.setTransform(k,0,0,k,0,-down*k);
    // The halo is the shadow of strokes drawn off the canvas, because Safari
    // has no other blur here. A word lit twice is no brighter than once.
    soft.globalCompositeOperation='lighten';soft.setTransform(fine,0,0,fine,-away,-down*fine);
    soft.shadowOffsetX=away;soft.shadowBlur=layout.reach*2*fine;soft.strokeStyle='#000';
    for(const [start,end,level] of spans){
      const v=Math.round(255*level);
      soft.shadowColor='rgb(0 '+v+' 0)';
      words(soft,layout,start,end,layout.reach*1.3,layout.marks);
      brush.strokeStyle='rgb('+v+' 0 0)';
      words(brush,layout,start,end,layout.stroke*1.9,layout.marks);
    }
    for(const {start,end,level} of filled){
      brush.strokeStyle='rgb(0 0 '+Math.round(255*level)+')';
      words(brush,layout,start,end,layout.stroke*2.2,layout.marks);
    }
    brush.setTransform(1,0,0,1,0,0);brush.drawImage(spare,0,0,spot.width,spot.height);
    bind(4,glowing);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,spot);
  }
  function draw({down=0,turn=0,roll=0,lamp,word=null,glow=0,was:was_=null,ember=0,range=null,level=0,filled=[],worn=0,plain=0,view}){
    const {W,H}=view||layout;let done=true;
    if(layout&&!plain){
      const first=Math.max(0,Math.floor(down/layout.band)),last=Math.floor((down+H)/layout.band)+1;
      for(let i=first;i<=last;i++)engrave(i);
      done=prepare(first,last,filled);
      shine(down,[word&&[word.index,word.index,glow],was_&&[was_.index,was_.index,ember],range&&[range[0],range[1],level]].filter(x=>x&&x[2]>0),filled.filter(f=>f.level>0));
    }
    into(null,0,0,canvas.width,canvas.height);
    gl.useProgram(sheet.p);
    bind(0,grain);bind(1,broad);bind(2,ring);bind(4,glowing);bind(5,second);
    const u=sheet.at;
    gl.uniform1i(u('grain'),0);gl.uniform1i(u('broad'),1);gl.uniform1i(u('letters'),2);gl.uniform1i(u('light'),4);gl.uniform1i(u('filled'),5);
    gl.uniform2f(u('view'),W,H);gl.uniform2f(u('lamp'),lamp[0],lamp[1]);
    gl.uniform2f(u('span'),layout?layout.W:1,1);
    gl.uniform1f(u('down'),down);gl.uniform1f(u('turn'),turn);gl.uniform1f(u('roll'),roll);
    gl.uniform1f(u('pitch'),layout?layout.band:1);gl.uniform1f(u('slots'),slots);
    gl.uniform1f(u('worn'),worn);gl.uniform1f(u('bias'),bias);gl.uniform1f(u('plain'),plain);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    return done;
  }
  return {fit,draw,gl,dispose(){
    for(const p of programs)gl.deleteProgram(p);
    for(const t of textures)gl.deleteTexture(t);
    for(const b of buffers)gl.deleteBuffer(b);
    gl.deleteFramebuffer(frame);
  }};
}

// Homepage built from the Atlas landing component, text adapter and continuous copper renderer.
import {i as getReact,n as getRuntime} from "./index-C7DXu8sk.js";
import {t as AtlasSiteNav} from "./atlas-site-nav-B8eGlxbr.js";
import text from "./atlas-text-Ds3uYHYC.js";
const {useLayoutEffect,useRef,useState}=getReact();
const {jsx:_jsx,jsxs:_jsxs}=getRuntime();
// ETCBC DSS 2.0.1, Abegg, Bowley & Cook, CC BY-NC 4.0.
// The Atlas edition supplies the readings, lexical glosses and English sentences.

function inscription({
  h,
  n
}) {
  // Leave a space for signs whose value alone is recorded. A facsimile of
  // their strokes cannot be inferred from a decimal transcription.
  let text = n == null ? '' : '\u2003';
  for (const [part, kind] of h) {
    if (kind === 'x' || kind === 'd') continue;
    if (kind === 'r' || kind === 'c') text += '\u2002'.repeat([...part].length);else text += part.replace(/[◦…]/gu, '\u2002');
  }
  return text;
}

// Translation follows the Atlas English punctuation, including sentences
// crossing column breaks. These are the only intra-line English stops.
// The zero-based index includes every token, even omitted numerals. Check
// the first word of the next sentence before assigning either piece.
const breaks = {
  'I 6': [2, 'בבור', 'In the great cistern'],
  'I 11': [2, 'פתחו', 'Its opening'],
  'III 9': [3, 'ביאתא', 'Its entrance'],
  'XII 1': [5, 'ביאתו', 'Its entrance'],
  'XII 2': [4, 'תחת', 'Under the threshold']
};
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const unavailable = 'Translation unavailable';

// Keep lexical meanings separate from the edition's usage notes.
function meaning(word, glossary) {
  if (!word.m || word.greek) return unavailable;
  const parts = [];
  for (const [, lemma] of word.m) {
    const entry = glossary[lemma];
    if (!entry || /^(?:illegible|a stray|a partly|a word the editors|meaning unclear)/.test(entry)) return unavailable;
    if (/transcriber cancels/.test(entry)) continue;
    if (lemma === 'צויח') {
      parts.push('chamber?');
      continue;
    }
    if (lemma === 'פֶּרַע_9') {
      parts.push('a valley name?');
      continue;
    }
    let value = entry.split(';')[0].split(' (')[0];
    if (/meaning (unclear|debated)|\?/.test(entry) || lemma === 'דֹּוק') value += '?';
    if (!value || /[\u0590-\u05ff]/.test(value)) return unavailable;
    parts.push(value);
  }
  return parts.join(' · ') || unavailable;
}
function plainEnglish(text) {
  return text.replace(/\.\s+[Α-Ω]+$/u, '.').replace(/ \((?:an unclear word|the line is corrupt)\)/g, '').replace(/◦+/g, '…').trim();
}

// The opening line group has several inflections and a split number.
// These short, contextual readings are verbatim spans of its Atlas sentence.
// Match the token AND the English phrase before using a span.
const opening = new Map([['בחרובא', 'In the ruin'], ['שבעמק', 'that is in the Valley'], ['עכור', 'Achor'], ['תחת', 'under'], ['המעלות', 'the steps'], ['הביאה', 'that go in'], ['למזרח', 'toward the east'], ['אמות', 'cubits'], ['ארבעין', 'forty'], ['שדת', 'a chest'], ['כסף', 'silver'], ['וכליה', 'and its vessels'], ['משקל', 'weighing'], ['ככרין', 'talents'], ['שבעשרה', 'seventeen']]);

// Entry order differs from manuscript order. A shared line such as I 6
// appears twice, with the complete wording in each entry.
function landingText({
  entries,
  gloss: glossary
}) {
  const unique = new Map();
  for (const entry of Object.values(entries)) for (const line of entry) {
    const [id, n] = line.ref.split(' ');
    const column = roman.indexOf(id) + 1;
    if (!column || !Number.isInteger(Number(n))) throw Error('Unknown line ' + line.ref);
    unique.set(line.ref, {
      ...line,
      column,
      line: Number(n)
    });
  }
  const source = [...unique.values()].sort((a, b) => a.column - b.column || a.line - b.line);
  const lines = source.map(({
    column,
    line,
    w
  }) => ({
    column,
    line,
    words: w.map(inscription).filter(Boolean)
  }));
  const tokens = [];
  let phrase = [],
    members = [];
  for (const line of source) {
    const ref = line.ref;
    const text = plainEnglish(line.tr.map(s => typeof s === 'string' ? s : s[0]).join(''));
    const split = breaks[ref];
    const pieces = text.split(/(?<=\.)\s+/);
    if (pieces.length !== (split ? 2 : 1) || split && (line.w[split[0]].h.map(([s]) => s).join('') !== split[1] || !pieces[1].startsWith(split[2]))) throw Error('Unverified sentence break at ' + ref);
    for (const [part, fragment] of pieces.entries()) {
      const start = part ? split[0] : 0,
        end = split && !part ? split[0] : line.w.length;
      for (const word of line.w.slice(start, end)) {
        const shown = inscription(word);
        if (!shown.trim()) continue;
        const token = {
          gloss: meaning(word, glossary),
          ref,
          shown,
          index: tokens.length,
          sentence: null
        };
        tokens.push(token);
        // The terminal Greek groups are not translated by the edition.
        if (!word.greek) members.push(token);
      }
      phrase.push(fragment);
      if (fragment.endsWith('.')) {
        const sentence = {
          text: phrase.join(' ').replace(/-\s+-?/g, ''),
          start: members[0].index,
          end: members.at(-1).index
        };
        for (const token of members) {
          token.sentence = sentence;
          const phrase = opening.get(token.shown);
          if (sentence.start === 0 && phrase && sentence.text.includes(phrase)) token.gloss = phrase;
        }
        members = [];
        phrase = [];
      }
    }
  }
  if (phrase.length) throw Error('Unterminated translation');
  return {
    lines,
    tokens
  };
}
// Derived from the Atlas opening plate at 1fa3ad8 (Copper Scroll Experimental Approaches).
// Generate the original seeded copper in a single coordinate system. The
// vertical blur and pit footprints continue through the texture boundary.
// Two guard rows let the GPU interpolate across it even in WebGL 1.
const width=900,period=1536;
function copper(){
  const W=width,H=period,N=W*H;
  let seed=19;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function blur(source,radius){
    const mid=new Float32Array(N),out=new Float32Array(N),d=radius*2+1;
    for(let y=0;y<H;y++){
      let sum=0;
      for(let x=-radius;x<=radius;x++)sum+=source[y*W+Math.max(0,x)];
      for(let x=0;x<W;x++){
        mid[y*W+x]=sum/d;
        sum+=source[y*W+Math.min(W-1,x+radius+1)]-source[y*W+Math.max(0,x-radius)];
      }
    }
    for(let x=0;x<W;x++){
      let sum=0;
      for(let y=-radius;y<=radius;y++)sum+=mid[((y+H)%H)*W+x];
      for(let y=0;y<H;y++){
        out[y*W+x]=sum/d;
        sum+=mid[((y+radius+1)%H)*W+x]-mid[((y+H-radius)%H)*W+x];
      }
    }
    return out;
  }
  const noise=new Float32Array(N);
  for(let i=0;i<N;i++)noise[i]=random();
  const broad=blur(blur(noise,22),22),fine=blur(noise,1),mid=blur(noise,4);
  const heights=new Float32Array(N),patina=new Float32Array(N);
  for(let i=0;i<N;i++){
    // Keep the normalization of the original 900 × 408 plate independent
    // of where the camera is. The entire width has the same surface model.
    const b=(broad[i]-.4592326)/.10637018;
    heights[i]=b*14+(mid[i]-.5)*5+(fine[i]-.5)*1.2;
    patina[i]=Math.max(0,Math.min(1,(b-.42)*2.4+(mid[i]-.5)*1.6));
  }
  for(let k=0;k<Math.round(700*H/408);k++){
    const px=Math.floor(random()*W),py=Math.floor(random()*H),r=1+random()*2.5;
    for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
      const X=px+x,Y=(py+y+H)%H,d=x*x+y*y;
      if(X<0||X>=W||d>=r*r)continue;
      heights[Y*W+X]-=1.6*(1-d/(r*r));
      patina[Y*W+X]=Math.min(1,patina[Y*W+X]+.25);
    }
  }
  // RG stores height in fixed point. B holds oxidation and A carries grain.
  const field=new Uint8ClampedArray((H+2)*W*4);
  for(let i=0;i<N;i++){
    const h=Math.round((heights[i]+8)*2048),p=(W+i)*4;
    field[p]=h>>8;field[p+1]=h&255;
    field[p+2]=255*patina[i];field[p+3]=255*fine[i];
  }
  field.copyWithin(0,H*W*4,(H+1)*W*4);
  field.copyWithin((H+1)*W*4,W*4,W*8);
  return field;
}

// Balance short rows on phones without breaking words or joining two lines
// of the source. Keep gaps inside their original line.
function layout(lines,viewport){
  const phone=viewport.width<640&&viewport.width<viewport.height*1.15;
  const W=phone?400:Math.round(Math.min(900,Math.max(660,408*viewport.width/viewport.height)));
  const H=W*viewport.height/viewport.width;
  const right=W-(phone?32:45),limit=right-(phone?32:45);
  const pitch=phone?80:88;
  const pen=document.createElement('canvas').getContext('2d');
  const font='600 52px "Times New Roman", serif';
  pen.font=font;
  const measure=word=>pen.measureText(word).width;
  const space=measure(' ');
  const rows=[],targets=[];
  let y=phone?60:72;
  for(const {column,line,words} of lines){
    const sizes=words.map(measure);
    const full=sizes.reduce((a,b)=>a+b+space,-space);
    const rowCount=Math.min(words.length,Math.max(1,Math.ceil(full/(limit*(phone?1.16:1.5)))));
    let start=0,remaining=full;
    for(let r=rowCount;r>0;r--){
      const goal=remaining/r;
      let end=start+1,length=sizes[start];
      while(end<=words.length-r){
        const next=length+space+sizes[end];
        if(r>1&&Math.abs(next-goal)>Math.abs(length-goal))break;
        length=next;end++;
      }
      const text=words.slice(start,end).join(' ');
      const ratio=Math.min(1,limit/measure(text));
      let x=right;
      for(let i=start;i<end;i++){
        const left=x-sizes[i]*ratio;
        if(words[i].trim())targets.push({index:targets.length,shown:words[i],column,line,
          left:left-space*ratio/2,right:x+space*ratio/2,y});
        x=left-space*ratio;
      }
      rows.push({column,line,text,y});
      y+=pitch;
      remaining-=length+space;start=end;
    }
  }
  // The last frame ends in ordinary copper after the last line.
  return {W,H,rows,targets,right,limit,font,length:y-pitch+(phone?64:76)};
}

// Only draw nearby lettering. Cache enough above and below for continuous
// travel. All redraws use integral world pixels, including large scroll jumps.
function lettering(){
  const mask=document.createElement('canvas');
  const pen=mask.getContext('2d',{willReadFrequently:true});
  let last=null,origin=-Infinity;
  return {mask,update(view,offset){
    if(last===view&&offset>=origin+36&&offset+view.H<=origin+mask.height/2-36)return false;
    last=view;
    origin=Math.floor(offset)-256;
    const w=view.W*2,h=2*Math.ceil(view.H+512);
    if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h;}
    pen.setTransform(2,0,0,2,0,0);
    pen.clearRect(0,0,w/2,h/2);
    pen.font=view.font;pen.direction='rtl';pen.textAlign='right';pen.textBaseline='middle';
    pen.fillStyle='white';
    for(const row of view.rows){
      const y=row.y-origin;
      if(y>=-60&&y<=h/2+60)pen.fillText(row.text,view.right,y,view.limit);
    }
    return true;
  },get origin(){return origin;},pixels(){return pen.getImageData(0,0,mask.width,mask.height).data;}};
}
// Full-length version of the public Atlas spotlight. The viewport moves in
// document coordinates. Neither lighting nor the metal restarts at a line.


const vertex=`
attribute vec2 point;
varying vec2 uv;
void main(){
  uv=vec2(point.x,1.0-point.y);
  gl_Position=vec4(point*2.0-1.0,0.,1.);
}`;
const fragment=`
precision highp float;
varying vec2 uv;
uniform sampler2D field;
uniform sampler2D letters;
uniform vec2 lamp,view,maskSize;
uniform float distanceDown,maskTop;
uniform vec3 glow;
// Right edge and row of the start, then left edge and row of the end (RTL).
uniform vec4 selected;

vec4 copperAt(vec2 p){
  float y=mod(p.y,${period}.0);
  return texture2D(field,vec2(p.x/${width}.0,(y+1.0)/${period+2}.0));
}
float heightAt(vec2 p){
  return dot(copperAt(p).rg,vec2(256.,1.))*(255./2048.);
}
float ink(vec2 p){return texture2D(letters,p/maskSize).a;}
float bevel(vec2 p){
  return (ink(p)*2.+ink(p+vec2(.9,0.))+ink(p-vec2(.9,0.))+
          ink(p+vec2(0.,.9))+ink(p-vec2(0.,.9)))/6.;
}
void main(){
  vec2 local=uv*view;
  vec2 world=local+vec2(${width}.0-view.x,distanceDown);
  vec2 written=local+vec2(0.,distanceDown-maskTop);
  vec4 metal=copperAt(world);
  vec2 ex=vec2(.5,0.),ey=ex.yx;
  vec2 slope=vec2(heightAt(world-ex)-heightAt(world+ex),
                  heightAt(world-ey)-heightAt(world+ey));
  float depth=bevel(written);
  slope+=6.5*vec2(bevel(written+ex)-bevel(written-ex),
                   bevel(written+ey)-bevel(written-ey));
  // The plate bends gently under the viewer. Its grain moves with the page.
  slope.y+=(uv.y-.5)*.294;
  vec2 rough=texture2D(field,fract((world*2.0)/vec2(${width}.0,${period+2}.0))).ba;
  slope+=(rough.yx-vec2(.5,.04))*.35;
  vec3 n=normalize(vec3(slope,1.));
  float p=min(1.,metal.b+depth*.54);
  float g=clamp((p-.45)*1.6,0.,.85);
  float grain=(metal.a-.5)*36.+(rough.y-.5)*10.;
  vec3 base=vec3(196.,118.,70.)+grain*vec3(1.,.75,.5);
  base=mix(mix(base,vec3(112.,58.,30.),.35*p),vec3(78.,140.,118.),g);

  vec2 d=lamp-local;
  float r2=dot(d,d),inv=inversesqrt(r2+22500.);
  float illum=dot(n,vec3(d,150.))*inv;
  float fall=1./(1.+r2/420000.);
  float shine=max(0.,illum+n.z)*inversesqrt(2.+300.*inv);
  float spec=pow(shine,32.)*fall*(1.-p*.55)*.88;
  float light=.22+1.03*max(0.,illum)*fall;
  vec3 rgb=base*(light/255.)+spec*vec3(1.,.8,.61);
  bool inside=local.y>selected.y-35. && local.y<selected.w+35.
    && (local.y>selected.y+35. || local.x<=selected.x)
    && (local.y<selected.w-35. || local.x>=selected.z);
  if(inside || (local.x>glow.x && local.x<glow.y && abs(local.y-glow.z)<36.)){
    rgb=mix(rgb,vec3(1.,.93,.63),smoothstep(.05,.92,depth)*.97);
    rgb+=vec3(.24,.11,.035)*ink(written);
  }
  gl_FragColor=vec4(rgb,1.);
}`;

function hardware(canvas,field,writing){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false});
  if(!gl)return null;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const quad=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  const point=gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
  const location=name=>gl.getUniformLocation(program,name);
  const textures=['field','letters'].map((name,i)=>{
    const texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    if(!i)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,period+2,0,gl.RGBA,gl.UNSIGNED_BYTE,field);
    gl.uniform1i(location(name),i);
    return texture;
  });
  const lamp=location('lamp'),view=location('view'),down=location('distanceDown'),
    size=location('maskSize'),top=location('maskTop'),glow=location('glow'),selected=location('selected');
  return {
    draw(frame,offset,x,y,word,first,last){
      if(writing.update(frame,offset)){
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,writing.mask);
        gl.uniform2f(size,writing.mask.width/2,writing.mask.height/2);
        gl.uniform1f(top,writing.origin);
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(view,frame.W,frame.H);gl.uniform2f(lamp,x,y);
      gl.uniform1f(down,offset);
      gl.uniform3f(glow,word?.left??0,word?.right??0,(word?.y??0)-offset);
      gl.uniform4f(selected,first?.right??0,(first?.y??-100)-offset,last?.left??0,(last?.y??-100)-offset);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    },
    dispose(){
      for(const texture of textures)gl.deleteTexture(texture);
      gl.deleteBuffer(quad);gl.deleteProgram(program);
    }
  };
}

// Canvas fallback for browsers with WebGL disabled. Sample the same data,
// with one pixel per plate unit to keep the cost bounded on high-DPI screens.
function software(canvas,field,writing){
  const ctx=canvas.getContext('2d',{alpha:false});
  const stride=4*width;
  const height=i=>((field[i]<<8)+field[i+1])/2048;
  let image,ink;
  return {
    draw(view,offset,lx,ly,word,first,last){
      const W=canvas.width,H=canvas.height;
      if(!image||image.width!==W||image.height!==H)image=ctx.createImageData(W,H);
      if(writing.update(view,offset))ink=writing.pixels();
      const pixels=image.data,row=writing.mask.width*4;
      for(let y=0;y<H;y++){
        const sy=Math.round(offset)+y,dy=ly-y;
        let f=(sy%period+1)*stride+(width-W)*4;
        let m=(sy-writing.origin)*row*2+3;
        for(let x=0;x<W;x++,f+=4,m+=8){
          const dx=lx-x,r2=dx*dx+dy*dy,inv=1/Math.sqrt(r2+22500);
          const a=ink[m]/255;
          const nx=(height(f-4)-height(f+4))*.5+(ink[m+8]-ink[m-8])*(3.25/255);
          const ny=(height(f-stride)-height(f+stride))*.5+(ink[m+2*row]-ink[m-2*row])*(3.25/255)+.294*(y/H-.5);
          const nz=1/Math.sqrt(1+nx*nx+ny*ny);
          const dot=(nx*dx+ny*dy+150)*nz*inv,fall=1/(1+r2/420000);
          const p=Math.min(1,field[f+2]/255+a*.54),g=Math.min(.85,Math.max(0,p-.45)*1.6);
          const grain=(field[f+3]/255-.5)*36;
          let shine=Math.max(0,dot+nz)/Math.sqrt(2+300*inv);
          for(let i=0;i<5;i++)shine*=shine;
          const spec=shine*fall*(1-p*.55)*224;
          const light=.22+1.03*Math.max(0,dot)*fall;
          const selected=first&&sy>first.y-35&&sy<last.y+35&&
            (sy>first.y+35||x<=first.right)&&(sy<last.y-35||x>=last.left);
          const lit=selected||(word&&x>=word.left&&x<=word.right&&Math.abs(sy-word.y)<36)?a:0;
          const k=(y*W+x)*4;
          pixels[k]=(((196+grain)*(1-.35*p)+112*.35*p)*(1-g)+78*g)*light+spec+lit*222;
          pixels[k+1]=(((118+grain*.75)*(1-.35*p)+58*.35*p)*(1-g)+140*g)*light+spec*.8+lit*206;
          pixels[k+2]=(((70+grain*.5)*(1-.35*p)+30*.35*p)*(1-g)+118*g)*light+spec*.61+lit*122;
          pixels[k+3]=255;
        }
      }
      ctx.putImageData(image,0,0);
    },dispose(){}
  };
}

function mountCopperPlate(canvas,lines,select){
  const host=canvas.parentElement;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const field=copper();
  const gpu=hardware(canvas,field,lettering());
  const renderer=gpu||software(canvas,field,lettering());
  let view,scale,animation=0,previous=0,elapsed=0,painted=0,dirty=true;
  let pointer=null,focus=-1,offset=0,lx=.63,ly=.18;
  let touch=null,gesture=null,ignoreClick=false,active=null;

  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(view&&view.width===w&&view.height===h)return;
    if(active)close();
    view=layout(lines,{width:w,height:h});
    view.width=w;view.height=h;
    scale=w/view.W;
    host.style.height=Math.ceil(view.length*scale)+'px';
    const resolution=gpu?Math.min(2,Math.max(1.5,scale*devicePixelRatio)):1;
    canvas.width=Math.round(view.W*resolution);
    canvas.height=Math.round(view.H*resolution);
    if(focus>=view.targets.length)focus=-1;
    refresh();
  }
  function draw(time){
    animation=0;
    if(document.hidden||!view)return;
    const dt=previous?Math.min(80,time-previous):16;
    previous=time;
    if(!motion.matches)elapsed+=dt;
    const rect=canvas.getBoundingClientRect();
    offset=Math.max(0,(rect.top-host.getBoundingClientRect().top)/scale);
    const phone=view.W===400;
    const px=pointer?(pointer.x-rect.left)/rect.width:0;
    const py=pointer?(pointer.y-rect.top)/rect.height:0;
    const keyboard=view.targets[focus];
    const word=keyboard||(pointer&&hit(pointer.x,pointer.y));
    canvas.style.cursor=word?'pointer':'default';
    const targetX=pointer?px:.55+.22*Math.sin(elapsed/7500+.68);
    const targetY=pointer ? py : (phone ? .48+.28*Math.sin(elapsed/4500) : .19+.13*Math.sin(elapsed/11000));
    const ease=1-Math.exp(-dt/(pointer?115:650));
    if(motion.matches){lx=.62;ly=phone ? .42 : .25;}
    else {lx+=(targetX-lx)*ease;ly+=(targetY-ly)*ease;}
    if(dirty||time-painted>=(pointer?14:40)){
      renderer.draw(view,offset,lx*view.W,ly*view.H,
        gesture?.drag?null:word,view.targets[active?.start],view.targets[active?.end]);
      painted=time;dirty=false;
    }
    if(!motion.matches&&(!pointer||Math.abs(lx-targetX)+Math.abs(ly-targetY)>.0004)){
      animation=requestAnimationFrame(draw);
    }
  }
  function refresh(){
    dirty=true;
    if(!animation)animation=requestAnimationFrame(draw);
  }
  function hit(x,y){
    const r=host.getBoundingClientRect();
    const px=(x-r.left)/scale,py=(y-r.top)/scale;
    return view.targets.find(w=>px>=w.left&&px<=w.right&&Math.abs(py-w.y)<35);
  }
  // The copper and its hit targets stay fixed. Find the closest clear space
  // on the left using the same rows as the renderer, including phone wraps.
  function present(el,index,start,end){
    active={index,start,end,anchor:active?.anchor};
    const rect=canvas.getBoundingClientRect(),origin=host.getBoundingClientRect().top;
    const top=Math.ceil(rect.top)+8,bottom=Math.floor(rect.bottom)-8;
    const left=Math.max(8,Math.min(32,Math.round(rect.width*.02)));
    const anchor=origin+view.targets[index].y*scale;
    const clearance=Math.ceil(25*scale)+2;
    const rows=new Map();
    for(const word of view.targets){
      const y=origin+word.y*scale;
      if(y+clearance<top)continue;
      if(y-clearance>bottom)break;
      // Words run right to left. The final word sets the free width.
      rows.set(y,Math.floor(word.left*scale)-left-6);
    }

    const wide=Math.min(390,rect.width-2*left);
    const minimum=el.classList.contains('complete')?180:116;
    const widths=new Set([wide,...rows.values()]);
    el.style.maxHeight=(bottom-top)+'px';
    let best;
    for(const limit of [...widths].sort((a,b)=>b-a)){
      if(limit>wide||limit<minimum)continue;
      el.style.maxWidth=limit+'px';
      const w=el.offsetWidth,h=el.offsetHeight;
      if(el.scrollWidth>el.clientWidth)continue;
      // Test the vertical intervals between rows that extend into this card.
      let from=top;
      function fit(to){
        if(to-from<h)return;
        const y=Math.max(from,Math.min(anchor-h/2,to-h));
        const score=Math.abs(y+h/2-anchor)+h*.2;
        if(!best||score<best.score)best={score,y,limit};
      }
      for(const [y,room] of rows){
        if(room>=w)continue;
        fit(y-clearance);
        from=y+clearance;
      }
      fit(bottom);
      if(best&&best.score<=h*.2)break;
    }

    // On dense screens a long quotation may have no clear margin. Keep it
    // opposite the selected word and scroll inside the card if necessary.
    if(!best){
      const below=bottom-anchor>=anchor-top;
      const room=(below?bottom-anchor:anchor-top)-clearance;
      el.style.maxWidth=wide+'px';
      el.style.maxHeight=Math.max(52,room)+'px';
      best={limit:wide,y:below?bottom-el.offsetHeight:top};
    }
    el.style.maxWidth=best.limit+'px';
    el.style.left=left+'px';
    el.style.top=Math.round(best.y)+'px';
    refresh();
  }
  function close(restore=false){
    active=null;gesture=null;
    select(null);
    if(restore)canvas.focus({preventScroll:true});
    refresh();
  }
  function choose(index,mode='word',anchor=index){
    active={index,start:Math.min(index,anchor),end:Math.max(index,anchor),anchor};
    select({index,mode,anchor});
    refresh();
  }
  function point(e){
    if(e.pointerType==='touch'&&touch===null)return;
    pointer={x:e.clientX,y:e.clientY};focus=-1;
    if(gesture&&gesture.id===e.pointerId){
      const distance=Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y);
      if(distance>7)ignoreClick=true;
      const next=hit(e.clientX,e.clientY);
      if(next&&distance>7&&gesture.index!==next.index){
        if(!gesture.drag){select(null);gesture.drag=true;}
        gesture.index=next.index;
        active={index:next.index,start:Math.min(gesture.start,next.index),end:Math.max(gesture.start,next.index)};
      }
    }
    refresh();
  }
  function start(e){
    if(!e.isPrimary||e.button!==0)return;
    if(e.pointerType==='touch')touch=e.pointerId;
    ignoreClick=false;
    const word=hit(e.clientX,e.clientY);
    if(word){
      gesture={id:e.pointerId,start:word.index,index:word.index,x:e.clientX,y:e.clientY};
      canvas.setPointerCapture(e.pointerId);
    }
    point(e);
  }
  function release(e){
    if(gesture?.id===e.pointerId){
      const {start,index,drag}=gesture;
      gesture=null;
      if(drag)choose(index,index===start?'word':'range',start);
    }
    if(e.pointerType==='touch')leave();
  }
  function click(e){
    if(ignoreClick){ignoreClick=false;return;}
    const word=hit(e.clientX,e.clientY);
    if(!word){close();return;}
    const sentence=e.detail>1&&active?.index===word.index;
    choose(word.index,sentence?'sentence':'word');
  }
  function leave(){pointer=null;touch=null;refresh();}
  function cancel(){
    if(gesture?.drag)close();
    gesture=null;ignoreClick=true;leave();
  }
  function blur(){focus=-1;refresh();}
  function scroll(){
    if(active&&!gesture?.drag)close();
    if(focus>=0){
      const y=host.getBoundingClientRect().top+view.targets[focus].y*scale;
      if(y<canvas.getBoundingClientRect().top||y>innerHeight)focus=-1;
    }
    refresh();
  }
  function key(e){
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
    e.preventDefault();pointer=null;
    const from=focus<0?active?.index:focus;
    const first=view.targets.findIndex(w=>w.y>offset+28);
    focus=from??Math.max(0,first);
    if(e.key==='Enter'||e.key===' '){
      choose(focus,e.shiftKey?'sentence':'word');return;
    }
    const anchor=active?.anchor??from??focus;
    if(from!=null)focus=Math.max(0,Math.min(view.targets.length-1,focus+(e.key==='ArrowLeft'?1:-1)));
    if(e.shiftKey){
      choose(focus,focus===anchor?'word':'range',anchor);active.anchor=anchor;
    }else if(active)close();
    const next=view.targets[focus];
    if(next&&(next.y-offset>view.H-35||next.y<offset+35))window.scrollBy(0,(next.y-offset-view.H/2)*scale);
    refresh();
  }
  function outside(e){if(active&&!host.contains(e.target))close();}
  function escape(e){
    if(active&&e.key==='Escape'){e.preventDefault();close(true);}
    else if(e.key==='Escape')blur();
  }
  function copy(){
    if(!active)return '';
    const tokens=view.targets.slice(active.start,active.end+1);
    return tokens.map((word,i)=>{
      const prev=tokens[i-1];
      return (prev?(word.line===prev.line&&word.column===prev.column?' ':'\n'):'')+word.shown;
    }).join('');
  }
  function clipboard(e){
    if(active&&host.contains(document.activeElement)&&window.getSelection().isCollapsed){
      e.clipboardData.setData('text/plain',copy());e.preventDefault();
    }
  }
  const events=[
    [canvas,'pointerdown',start],[canvas,'pointermove',point],[canvas,'pointerup',release],
    [canvas,'pointerleave',leave],[canvas,'pointercancel',cancel],[canvas,'keydown',key],
    [canvas,'click',click],[document,'pointerdown',outside],[document,'keydown',escape],
    [document,'copy',clipboard],[canvas,'blur',blur],[window,'scroll',scroll],[motion,'change',refresh],
    [document,'visibilitychange',refresh]
  ];
  for(const [el,name,fn] of events)el.addEventListener(name,fn,{passive:name!=='keydown'&&name!=='copy'});
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);resize();
  return {present,close,copy,dispose(){
    observer.disconnect();cancelAnimationFrame(animation);
    for(const [el,name,fn] of events)el.removeEventListener(name,fn);
    renderer.dispose();
  }};
}
// The home route is lazy. Use the same complete edition as the Scroll route.

const {
  lines,
  tokens
} = landingText(text);
function Translation({
  reading,
  control,
  select
}) {
  const card = useRef(null);
  const [copied, setCopied] = useState(false);
  const {
    index,
    mode,
    anchor = index
  } = reading;
  const token = tokens[index];
  const sentence = token.sentence;
  const range = mode === 'range';
  const left = Math.min(anchor, index),
    right = Math.max(anchor, index);
  const same = sentence && tokens[left].sentence === sentence && tokens[right].sentence === sentence;
  const full = sentence && (mode === 'sentence' || range && same && left === sentence.start && right === sentence.end);
  const message = full ? sentence.text : range ? '' : token.gloss;
  const start = full ? sentence.start : left,
    end = full ? sentence.end : right;
  useLayoutEffect(() => {
    const el = card.current;
    el.scrollTop = 0;
    const reposition = () => {
      var _control$current;
      return (_control$current = control.current) === null || _control$current === void 0 ? void 0 : _control$current.present(el, index, start, end);
    };
    reposition();
    const observer = new ResizeObserver(reposition);
    observer.observe(el);
    return () => observer.disconnect();
  }, [control, index, start, end]);
  return /*#__PURE__*/_jsxs("div", {
    className: 'translation' + (full ? ' complete' : ''),
    ref: card,
    role: "group",
    "aria-label": "Translation",
    children: [message && /*#__PURE__*/_jsx("div", {
      className: "english",
      role: "status",
      "aria-live": "polite",
      children: message === 'Translation unavailable' ? message : ('"' + message + '"').split(/(\[[^\]]+\])/g).map((part, i) => part.startsWith('[') ? /*#__PURE__*/_jsx("em", {
        children: part.slice(1, -1)
      }, i) : part)
    }), /*#__PURE__*/_jsxs("div", {
      className: "translation-actions",
      children: [range && !full && /*#__PURE__*/_jsx("button", {
        type: "button",
        onClick: async () => {
          try {
            if (!control.current) return;
            await navigator.clipboard.writeText(control.current.copy());
            setCopied(true);
          } catch {
            setCopied(false);
          }
        },
        children: copied ? 'Copied' : 'Copy'
      }), same && /*#__PURE__*/_jsx("button", {
        type: "button",
        className: "mode",
        onClick: () => select({
          index,
          mode: full ? 'word' : 'sentence'
        }),
        children: full ? 'Word' : 'Sentence'
      }), /*#__PURE__*/_jsx("button", {
        type: "button",
        className: "dismiss",
        "aria-label": "Close translation",
        onClick: () => {
          var _control$current2;
          return (_control$current2 = control.current) === null || _control$current2 === void 0 ? void 0 : _control$current2.close(true);
        },
        children: /*#__PURE__*/_jsx("svg", {
          width: "17",
          height: "17",
          viewBox: "0 0 20 20",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: "1.7",
          strokeLinecap: "round",
          "aria-hidden": true,
          children: /*#__PURE__*/_jsx("path", {
            d: "M4 4L16 16M4 16L16 4"
          })
        })
      })]
    })]
  });
}
export default function AtlasLanding({
  entry = '21'
}) {
  const canvas = useRef(null);
  const control = useRef(null);
  const [selection, select] = useState(null);
  useLayoutEffect(() => {
    const el = canvas.current;
    const main = el.closest('main');
    const header = main.parentElement.querySelector('.atlas-site-nav');
    const size = () => main.style.setProperty('--nav-height', header.offsetHeight + 'px');
    const observer = new ResizeObserver(size);
    observer.observe(header);
    size();
    const plate = mountCopperPlate(el, lines, select);
    control.current = plate;
    return () => {
      observer.disconnect();
      plate.dispose();
      control.current = null;
    };
  }, []);
  return /*#__PURE__*/_jsxs("div", {
    className: "copper-reader",
    children: [/*#__PURE__*/_jsx("a", {
      className: "landing-skip",
      href: "#copper-plate",
      onClick: event => {
        var _canvas$current;
        event.preventDefault();
        (_canvas$current = canvas.current) === null || _canvas$current === void 0 || _canvas$current.focus({
          preventScroll: true
        });
      },
      children: "Skip to scroll"
    }), /*#__PURE__*/_jsx(AtlasSiteNav, {
      entry: entry,
      active: "home"
    }), /*#__PURE__*/_jsxs("main", {
      className: "manuscript",
      "aria-label": "The Copper Scroll",
      children: [/*#__PURE__*/_jsx("canvas", {
        id: "copper-plate",
        ref: canvas,
        className: "metal",
        tabIndex: 0,
        role: "group",
        "aria-label": "Illustrated Copper Scroll. Use the left and right arrows for words. Enter translates a word. Shift Enter translates its sentence. Escape closes the translation.",
        "aria-describedby": "copper-credit"
      }), selection && /*#__PURE__*/_jsx(Translation, {
        reading: selection,
        control: control,
        select: select
      }, selection.index + '-' + selection.anchor)]
    }), /*#__PURE__*/_jsx("p", {
      className: "sr-only",
      id: "copper-credit",
      children: "Modern illustration with approximate lettering and layout. Surface adapted from Copper Scroll Experimental Approaches. Reading adapted from Martin G. Abegg Jr., James E. Bowley and Edward M. Cook, ETCBC DSS 2.0.1, CC BY-NC 4.0. Unreadable or supplied text and unverified numeral shapes appear as spaces. The Scroll section includes the edition and its notes."
    })]
  });
}

/** Adapted from the animated copper plate supplied in Copper Scroll Experimental
 * Approaches (2).zip. Procedural illustration, not a manuscript photograph or
 * measured surface. Text: M. G. Abegg Jr., ETCBC, CC BY-NC 4.0 (credit in page).
 * No source-document scripts, remote fonts, images or event handlers are loaded.
 */
export const openingLines = [
 'בחרובא שבעמק עכור תחת',
 'המעלות הביאה למזרח אמות',
 'ארבעין שדת כסף וכליה',
 'משקל ככרין שבעשרה ΚΕΝ',
] as const;

// Build the original seeded relief in plate coordinates. Only the lettering
// and the fine surface grain need to be sampled at display resolution.
function makeSurface(width:number,height:number) {
 const W=900,H=408,N=W*H;
 let seed=19;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function blur(source:Float32Array,radius:number){
  const mid=new Float32Array(N),out=new Float32Array(N),d=radius*2+1;
  for(let y=0;y<H;y++){
   let sum=0;for(let x=-radius;x<=radius;x++)sum+=source[y*W+Math.max(0,Math.min(W-1,x))];
   for(let x=0;x<W;x++){mid[y*W+x]=sum/d;sum+=source[y*W+Math.min(W-1,x+radius+1)]-source[y*W+Math.max(0,x-radius)];}
  }
  for(let x=0;x<W;x++){
   let sum=0;for(let y=-radius;y<=radius;y++)sum+=mid[Math.max(0,Math.min(H-1,y))*W+x];
   for(let y=0;y<H;y++){out[y*W+x]=sum/d;sum+=mid[Math.min(H-1,y+radius+1)*W+x]-mid[Math.max(0,y-radius)*W+x];}
  }
  return out;
 }
 const noise=new Float32Array(N);
 for(let i=0;i<N;i++)noise[i]=random();
 const broad=blur(blur(noise,22),22),fine=blur(noise,1),mid=blur(noise,4);
 let low=Infinity,high=-Infinity;for(const v of broad){low=Math.min(low,v);high=Math.max(high,v);}
 const heights=new Float32Array(N),patina=new Float32Array(N),seam=Math.round(W*.69);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,b=(broad[i]-low)/(high-low),s=Math.abs(x-seam);
  heights[i]=-Math.pow(y/H-.5,2)*60+b*14+(mid[i]-.5)*5+(fine[i]-.5)*1.2-(s<3?9*(1-s/3):0);
  patina[i]=Math.max(0,Math.min(1,(b-.42)*2.4+(mid[i]-.5)*1.6+(s<8?.4:0)));
 }
 for(let k=0;k<700;k++){
  const px=Math.floor(random()*W),py=Math.floor(random()*H),r=1+random()*2.5;
  for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
   const X=px+x,Y=py+y,d=x*x+y*y;if(X<0||X>=W||Y<0||Y>=H||d>=r*r)continue;
   heights[Y*W+X]-=1.6*(1-d/(r*r));patina[Y*W+X]=Math.min(1,patina[Y*W+X]+.25);
  }
 }

 const mask=document.createElement('canvas');
 mask.width=width;mask.height=height;
 const pen=mask.getContext('2d')!;
 pen.scale(width/W,height/H);
 pen.direction='rtl';pen.textAlign='right';pen.textBaseline='middle';
 pen.font='600 52px "Times New Roman", serif';
 openingLines.forEach((line,i)=>pen.fillText(line,W-45,72+i*88,570));
 const ink=pen.getImageData(0,0,width,height).data;
 const scale=width/W,size=width*height;
 const surface=new Float32Array(size);
 const normals=new Float32Array(size*3),material=new Uint8ClampedArray(size*4);
 // A light bevel on the edges of the incisions keeps narrow strokes legible.
 const bevel=new Float32Array(size);
 for(let i=width;i<size-width;i++){
  const a=i*4+3,row=width*4;
  bevel[i]=(ink[a]*4+ink[a-4]+ink[a+4]+ink[a-row]+ink[a+row])/(8*255);
 }
 for(let y=0;y<height;y++){
  const sy=y/scale,top=sy|0,v=sy-top,offset=top*W,below=Math.min(offset+W,N-W);
  for(let x=0;x<width;x++){
   const sx=x/scale,left=sx|0,right=Math.min(left+1,W-1),u=sx-left,i=y*width+x;
   const a=offset+left,b=offset+right,c=below+left,d=below+right;
   const h=(heights[a]*(1-u)+heights[b]*u)*(1-v)+(heights[c]*(1-u)+heights[d]*u)*v;
   const relief=y<2||y>=height-2?0:
    (bevel[i]*2+bevel[i-2]+bevel[i+2]+bevel[i-2*width]+bevel[i+2*width])/6;
   const p=Math.min(1,patina[a]+relief*.54);
   const fleck=random()-.5;
   surface[i]=h-relief*(6.5+fleck*.4)+fleck*(.12+p*.08);
   const g=Math.min(.85,Math.max(0,p-.45)*1.6);
   const grain=(fine[a]-.5)*36+fleck*10;
   material[i*4]=((196+grain)*(1-.35*p)+112*.35*p)*(1-g)+78*g;
   material[i*4+1]=((118+grain*.75)*(1-.35*p)+58*.35*p)*(1-g)+140*g;
   material[i*4+2]=((70+grain*.5)*(1-.35*p)+30*.35*p)*(1-g)+118*g;
   material[i*4+3]=255*(1-p*.55);
  }
 }
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=y*width+x;
  const dx=(surface[x>0?i-1:i]-surface[x<width-1?i+1:i])*.5*scale;
  const dy=(surface[y>0?i-width:i]-surface[y<height-1?i+width:i])*.5*scale;
  const inv=1/Math.sqrt(1+dx*dx+dy*dy);
  normals[i*3]=dx*inv;normals[i*3+1]=dy*inv;normals[i*3+2]=inv;
 }
 return {normals,material};
}

export function mountCopperPlate(canvas: HTMLCanvasElement) {
 const context=canvas.getContext('2d',{alpha:false});
 if(!context)return;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 // Cap work independently of device pixel ratio, especially on small screens.
 const scale=canvas.clientWidth<900||canvas.clientWidth*window.devicePixelRatio<1400?1.5:2;
 const width=canvas.width=900*scale,height=canvas.height=408*scale;
 const {normals,material}=makeSurface(width,height);
 const image=context.createImageData(width,height);
 const pixels=image.data;
 let lx=630,ly=62,targetX=lx,targetY=ly;
 let frame=0,previous=0,elapsed=0,lastDraw=0,release=0,tracking=false,visible=true;
 let drag:{x:number;y:number}|null=null;
 function draw(){
  const step=1/scale;
  for(let y=0;y<height;y++){
   const dy=ly-y*step;
   for(let x=0,i=y*width;x<width;x++,i++){
    const dx=lx-x*step,r2=dx*dx+dy*dy,inv=1/Math.sqrt(r2+22500);
    const dot=(normals[i*3]*dx+normals[i*3+1]*dy+normals[i*3+2]*150)*inv;
    const diffuse=Math.max(0,dot),fall=1/(1+r2/420000);
    let shine=Math.max(0,dot+normals[i*3+2])/Math.sqrt(2+300*inv);
    shine*=shine;shine*=shine;shine*=shine;shine*=shine;shine*=shine;
    const k=i*4,spec=shine*fall*material[k+3]*.88,light=.22+1.03*diffuse*fall;
    pixels[k]=material[k]*light+spec;
    pixels[k+1]=material[k+1]*light+spec*.8;
    pixels[k+2]=material[k+2]*light+spec*.61;
    pixels[k+3]=255;
   }
  }
  context!.putImageData(image,0,0);
 }
 function tick(time:number){
  frame=0;
  if(!visible||document.hidden||motion.matches)return;
  const dt=previous?Math.min(100,time-previous):16;previous=time;elapsed+=dt;
  if(!tracking&&time>=release){
   targetX=900*(.59+.19*Math.sin(elapsed/7500+.68));
   targetY=408*(.17+.12*Math.sin(elapsed/11000));
  }
  const ease=1-Math.exp(-dt/(tracking?115:600));
  lx+=(targetX-lx)*ease;ly+=(targetY-ly)*ease;
  if(time-lastDraw>(tracking?32:66)){
   draw();lastDraw=time;
   if(tracking&&Math.abs(lx-targetX)+Math.abs(ly-targetY)<.4)return;
  }
  frame=requestAnimationFrame(tick);
 }
 function resume(){
  previous=0;cancelAnimationFrame(frame);
  if(visible&&!document.hidden&&!motion.matches)frame=requestAnimationFrame(tick);
 }
 const plate=canvas.parentElement!;
 function start(event:PointerEvent){
  if(event.pointerType==='touch')drag={x:event.clientX,y:event.clientY};
 }
 function point(event:PointerEvent){
  if(motion.matches)return;
  if(event.pointerType==='touch'){
   if(!drag||Math.abs(event.clientX-drag.x)<Math.max(7,Math.abs(event.clientY-drag.y)))return;
  }
  const r=canvas.getBoundingClientRect();
  targetX=Math.max(295,(event.clientX-r.left)/r.width*900);
  targetY=(event.clientY-r.top)/r.height*408;
  tracking=true;
  if(!frame)resume();
 }
 function leave(){
  if(!tracking&&!drag)return;
  release=performance.now()+(drag?1600:80);tracking=false;drag=null;
  if(!frame)resume();
 }
 function end(event:PointerEvent){if(event.pointerType==='touch')leave();}
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume();});
 observer.observe(canvas);
 plate.addEventListener('pointerdown',start);
 plate.addEventListener('pointermove',point);
 plate.addEventListener('pointerleave',leave);
 plate.addEventListener('pointerup',end);
 plate.addEventListener('pointercancel',leave);
 document.addEventListener('visibilitychange',resume);motion.addEventListener('change',resume);
 draw();resume();
 return ()=>{
  cancelAnimationFrame(frame);observer.disconnect();
  plate.removeEventListener('pointerdown',start);
  plate.removeEventListener('pointermove',point);
  plate.removeEventListener('pointerleave',leave);
  plate.removeEventListener('pointerup',end);
  plate.removeEventListener('pointercancel',leave);
  document.removeEventListener('visibilitychange',resume);motion.removeEventListener('change',resume);
 };
}

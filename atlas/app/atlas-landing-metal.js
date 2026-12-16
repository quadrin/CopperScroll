// Derived from the Atlas opening plate at 1fa3ad8 (Copper Scroll Experimental Approaches).
// Generate the original seeded copper in a single coordinate system. The
// vertical blur and pit footprints continue through the texture boundary.
// Two guard rows let the GPU interpolate across it even in WebGL 1.
export const width=900,period=1536;
export function copper(){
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
export function layout(lines,viewport){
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
export function lettering(){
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

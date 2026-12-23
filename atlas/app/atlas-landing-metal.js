// Set the scroll's own columns on the sheet, one below the other. The letters
// are centre lines traced from the scroll; positions are sheet units, y down.
import letters from './atlas-letters.json';

export const LETTERS='500 52px Atlas, "Frank Ruhl Libre", "Times New Roman", serif';
export const SCRIPTS='\u05d0\u039a';

// The traced points are stored at twice the size of the drawing.
const TRACE=2;
// A blunt tool leaves a groove about a seventh of a letter wide.
const GROOVE=8.8;
// Cracks and saw cuts are narrower than a stroke of the tool.
const CRACK=2.6;
// Letters lost from the metal are only dotted in, in a thinner line than a cut.
const DOTS=4.7;
// Metal left standing between two letters that meet, while their word is lit.
const EDGE=2.1;
// Height of the strips the renderer cuts, in sheet units.
const BAND=96;

const widest=Math.max(...letters.map(c=>c.box[2]-c.box[0]));

// Letters lost from the metal: the column, line and word, and their places in the word.
export const missing=new Map(letters.flatMap(({column,missing})=>
  missing.map(([line,word,places])=>[[column,line,word].join(' '),places])));

export function layout(lines,viewport){
  const phone=viewport.phone??(viewport.width<700&&viewport.width<viewport.height*1.15);
  const W=phone?410:Math.round(Math.min(1120,Math.max(700,520*viewport.width/viewport.height)));
  const scale=viewport.width/W,H=viewport.height/scale;
  const margin=(phone?52:viewport.height<=480?100:70)/scale;
  const right=W-(phone?14:52),limit=right-(phone?margin:Math.max(74,margin));
  // One scale for every column, so their real sizes can be compared.
  const k=limit/widest;
  const first=(viewport.roll||0)/scale;
  // The columns follow one another on one sheet, a line apart.
  const gap=62*k;
  const targets=[],columns=[],strokes=[],apart=[],lost=[],filled=[],holes=[],cracks=[];
  let top=first+(phone?34:46);
  for(const source of letters){
    const [,y0,x1,y1]=source.box;
    const across=x=>right-(x1-x)*k;
    const down=y=>top+(y-y0)*k;
    columns.push({column:source.column,y:top});
    const of=new Map();
    for(const {line,words} of source.lines){
      const {labels}=lines.find(l=>l.column===source.column&&l.line===line);
      words.forEach(([l,r,yl,yr],i)=>{
        const t={index:targets.length,shown:labels[i],column:source.column,line,
          left:across(l),right:across(r),y:down((yr+yl)/2),yl:down(yl),yr:down(yr),ink:[]};
        of.set(line+' '+i,t.index);targets.push(t);
      });
    }
    const place=p=>{
      const points=new Float32Array(p.length);let low=1e9,high=-1e9;
      for(let i=0;i<p.length;i+=2){
        points[i]=across(p[i]/TRACE);const y=points[i+1]=down(p[i+1]/TRACE);
        low=Math.min(low,y);high=Math.max(high,y);
      }
      return {points,low,high};
    };
    // The strokes of a letter follow one another. Where two letters meet, the
    // one that is cut across the other's end comes later.
    let whose='';
    const collect=(letters,id,stroke)=>{
      if(id===whose)letters[letters.length-1].push(stroke);else letters.push([stroke]);
      whose=id;
    };
    for(const [line,word_,p,letter] of source.strokes){
      const {points,low,high}=place(p);
      const word=of.get(line+' '+word_)??-1;
      if(word>=0)targets[word].ink.push(points);
      else{
        // A mark no one has read opens the word beside it, but does not light with it.
        const x=points[0],beside=targets.filter(t=>t.column===source.column&&t.line===line);
        const gap=t=>Math.max(0,t.left-x,x-t.right);
        beside.sort((a,b)=>gap(a)-gap(b))[0]?.ink.push(points);
      }
      const stroke={points,low,high,force:[.84,.95,1.06,1.17][(p[0]*7+p[1]*13)%4],word};
      strokes.push(stroke);
      collect(apart,[line,word_,letter].join(' '),stroke);
    }
    // Not traced: shapes of the scroll's own clear letters, set where one is lost.
    for(const [line,word_,p,letter] of source.lost){
      const mark=place(p),word=of.get(line+' '+word_);
      targets[word].ink.push(mark.points);
      const stroke={...mark,force:1,word};
      lost.push(stroke);collect(filled,['lost',line,word_,letter].join(' '),stroke);
    }
    for(const p of source.holes){
      const points=p.map((v,i)=>i%2?down(v/TRACE):across(v/TRACE));
      const ys=points.filter((_,i)=>i%2);
      holes.push({points,low:Math.min(...ys),high:Math.max(...ys)});
    }
    for(const p of source.cracks){
      const points=p.map((v,i)=>i%2?down(v/TRACE):across(v/TRACE));
      const ys=points.filter((_,i)=>i%2);
      cracks.push({points,low:Math.min(...ys),high:Math.max(...ys)});
    }
    for(const t of targets)if(t.column===source.column){
      const xs=t.ink.flatMap(p=>[...p].filter((_,i)=>i%2===0));
      t.from=Math.min(t.left,...xs);t.to=Math.max(t.right,...xs);
      const ys=t.ink.flatMap(p=>[...p].filter((_,i)=>i%2));
      t.low=Math.min(t.y,...ys);t.high=Math.max(t.y,...ys);
    }
    top=down(y1)+gap;
  }
  // On a phone the reading and the label rest on the bottom edge. Leave room
  // to bring the last lines above them.
  const length=Math.max(H,top+(phone?250:50));
  strokes.sort((a,b)=>a.low-b.low);
  return {W,H,targets,columns,strokes,apart,lost,filled,marks:[...strokes,...lost],holes,cracks,right,limit,first,phone,k,
    band:BAND,pitch:113*k,reach:46*k,stroke:GROOVE*k,crack:CRACK*k,edge:Math.max(1,EDGE*k),dots:Math.max(phone?1.55:1.9,DOTS*k),length};
}

function path(pen,points){
  pen.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)pen.lineTo(points[i],points[i+1]);
  if(points.length===2||points.length===4&&points[0]===points[2]&&points[1]===points[3])pen.lineTo(points[0]+.01,points[1]);
}
// Draw what lies between two heights of the sheet, in the pen's present colour.
export function inscribe(pen,view,from,to,width=view.stroke){
  pen.lineCap=pen.lineJoin='round';
  // No two blows of the tool land alike.
  for(const force of [.84,.95,1.06,1.17]){
    pen.lineWidth=width*force;pen.beginPath();
    for(const s of view.strokes)if(s.force===force&&s.high>from-width&&s.low<to+width)path(pen,s.points);
    pen.stroke();
  }
}
export function gaps(pen,view,from,to){
  // One at a time: outlines that overlap may run in opposite directions.
  for(const h of view.holes)if(h.high>from&&h.low<to){pen.beginPath();path(pen,h.points);pen.closePath();pen.fill();}
}
// Do something to the bare table that shows through each hole.
export function inside(pen,view,from,to,act){
  for(const h of view.holes)if(h.high>from&&h.low<to){pen.save();pen.beginPath();path(pen,h.points);pen.clip();act();pen.restore();}
}
// Cracks and the saw cuts between segments, as fine lines.
export function cracks(pen,view,from,to){
  pen.lineCap=pen.lineJoin='round';pen.lineWidth=view.crack;pen.beginPath();
  for(const c of view.cracks)if(c.high>from&&c.low<to)path(pen,c.points);
  pen.stroke();
}
// The lost letters, as rows of dots. Given two words, only those between them.
export function ghosts(pen,view,from,to,start=0,end=Infinity,width=view.dots){
  pen.lineCap=pen.lineJoin='round';pen.lineWidth=width;
  pen.setLineDash([.01,view.dots*1.9]);pen.beginPath();
  for(const s of view.lost)if(s.high>from-width&&s.low<to+width&&s.word>=start&&s.word<=end)path(pen,s.points);
  pen.stroke();pen.setLineDash([]);
}
// The letters of some words, and a soft patch around each. Given the lost
// letters instead, it draws those as whole strokes.
export function words(pen,view,start,end,width,marks=view.strokes){
  pen.lineCap=pen.lineJoin='round';pen.lineWidth=width;pen.beginPath();
  for(const s of marks)if(s.word>=start&&s.word<=end)path(pen,s.points);
  pen.stroke();
}
// The same letters one by one, each with a thin edge left around it, so that
// letters cut into each other can be told apart. `rub` and `ink` set the pen.
export function parted(pen,view,start,end,rub,ink,letters=view.apart){
  pen.lineCap=pen.lineJoin='round';
  for(const letter of letters){
    if(!(letter[0].word>=start&&letter[0].word<=end))continue;
    for(const [set,more] of [[rub,2*view.edge],[ink,0]]){
      set();
      for(const s of letter){pen.lineWidth=view.stroke*s.force+more;pen.beginPath();path(pen,s.points);pen.stroke();}
    }
  }
}
export function patches(pen,view,start,end,grow=0){
  const h=view.reach+grow;pen.beginPath();
  for(let i=start;i<=end;i++){
    const t=view.targets[i];
    pen.moveTo(t.left-grow,t.yl-h);pen.lineTo(t.right+grow,t.yr-h);pen.lineTo(t.right+grow,t.yr+h);pen.lineTo(t.left-grow,t.yl+h);pen.closePath();
  }
  pen.fill();
}
// How far a point is from a word: from its letters, or from the box around them.
export function reach(word,x,y,view){
  const half=view.pitch*.3,dy=Math.abs(y-lineAt(word,x));
  let near=Math.hypot(Math.max(0,word.left-x,x-word.right),Math.max(0,dy-half))+view.stroke+dy*.1;
  for(const p of word.ink)for(let i=0;i<p.length;i+=2){
    const j=Math.min(i+2,p.length-2),dx=p[j]-p[i],dz=p[j+1]-p[i+1];
    const t=Math.max(0,Math.min(1,((x-p[i])*dx+(y-p[i+1])*dz)/(dx*dx+dz*dz||1)));
    near=Math.min(near,Math.hypot(x-p[i]-t*dx,y-p[i+1]-t*dz));
  }
  return near;
}
// The middle of a word's line at x.
export const lineAt=(t,x)=>t.yl+(t.yr-t.yl)*Math.min(1,Math.max(0,(x-t.left)/(t.right-t.left||1)));

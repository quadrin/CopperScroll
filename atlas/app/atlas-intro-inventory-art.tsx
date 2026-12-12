"use client";
import {useEffect,useState,useId} from 'react';
import catalogue from './atlas-data.json';
import {StoryJar} from './atlas-story-cave';
import './atlas-story-plates.css';

const base=import.meta.env?.BASE_URL??'/';
const names=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const clamp=(t:number)=>Math.max(0,Math.min(1,t));
const ease=(t:number)=>clamp(t)**2*(3-2*clamp(t));
function useCompactPlate(){
 const [compact,setCompact]=useState(false);
 useEffect(()=>{
  const query=matchMedia('(max-width:690px) and (orientation:portrait)');
  const update=()=>setCompact(query.matches);
  update();query.addEventListener('change',update);
  return ()=>query.removeEventListener('change',update);
 },[]);
 return compact;
}

// Align the diagram with the reader. End brackets stay open where an entry
// crosses a column boundary. Two entries can also share a single line.
type Group={id:string;first:number;last:number;fromPrevious?:boolean;toNext?:boolean};
const columns=names.map(name=>({name,groups:[] as Group[],lineCount:0}));
for(const {id,lines} of catalogue.entries){
 const ref=/^([IVX]+) (\d+)(?:\s*[-–]\s*(?:([IVX]+) )?(\d+))?$/.exec(lines);
 if(!ref)continue;
 const [,name,start,next,end]=ref;
 const first=Number(start),last=Number(end??start);
 const column=columns[names.indexOf(name)];
 if(next){
  column.groups.push({id,first,last:first,toNext:true});
  columns[names.indexOf(next)].groups.push({id,first:1,last,fromPrevious:true});
 }else column.groups.push({id,first,last});
}
for(const column of columns){
 column.lineCount=Math.max(...column.groups.map(g=>g.last));
}
const pitch=12;
function bracketPath(group:Group,index:number,groups:Group[]){
 const {first,last,fromPrevious,toNext}=group;
 const start=34+(first-1)*pitch-(groups[index-1]?.last===first?-2:4);
 const end=34+(last-1)*pitch+(groups[index+1]?.first===last?-2:4);
 return (fromPrevious?'M40 22':'M34 '+start+'h6')+(toNext?'V'+(end+6):'V'+end+'h-6');
}

// All three chapters share these positions, including the two-row phone layout.
type DiagramProps={progress:number;groups?:number;select?:number;zoom?:number};
export function ColumnDiagram({progress,groups=0,select=0,zoom=0}:DiagramProps){
 const compact=useCompactPlate();
 const w=compact?600:1200,h=compact?622:468;
 const centre=w/2,rows=compact?6:12;
 const focusX=w-550,focusY=(compact?21:94)+34+2.5*pitch;
 const centerX=centre+(focusX-centre)*(1-zoom),centerY=h/2+(focusY-h/2)*(1-zoom);
 const scale=1+zoom*(compact?.65:1.05);
 return <svg className={'story-column-diagram'+(select?' investigation-column-locator':'')}
  viewBox={'0 0 '+w+' '+h} role="img" data-column-focus={select?'VI':undefined}
  aria-label={select?'Entry 25 occupies lines 1–6 in column VI. Schematic locator.':'Twelve columns numbered right to left. Each stroke stands for one line of writing.'}>
  <g transform={`translate(${centerX} ${centerY}) scale(${scale}) translate(${-focusX} ${-focusY})`}>
   {columns.map(({name,groups:entries,lineCount},i)=>{
    const x=w-50-(i%rows)*100,y=compact?21+Math.floor(i/6)*310:94;
    const vi=i===5,lit=vi?select:0;
    const visibility=ease(progress*14-i)*(vi?1:(1-.76*select)*(1-ease(zoom*1.65)));
    const bracket=ease(groups*1.5-i/22)*(1-select);
    return <g key={name} data-writing-column={i+1} transform={`translate(${x} ${y})`} opacity={visibility}>
     <path d="M-34 14V3H34V14" stroke="#a46035" strokeWidth="1.8" fill="none" opacity={1-lit}/>
     <g transform={`translate(0 ${-zoom*6}) scale(${1+zoom*2.35} 1)`}>
      {Array.from({length:lineCount},(_,j)=><path key={j} data-line={j+1} d={`M28 ${34+j*pitch}h-${56-(i*13+j*17)%16}`} stroke={lit>.2&&j<6?'#a15b34':'#506555'} strokeWidth={2.65+lit*.45}
       opacity={(vi&&j>=6?1-.84*lit:1)*(.66+(j%3)*.09)} />)}
     </g>
     {bracket>0&&entries.map((entry,j)=>
      <path key={entry.id} data-entry-bracket={entry.id} d={bracketPath(entry,j,entries)}
       stroke="#9d5733" strokeWidth={2} fill="none" opacity={bracket}/>
     )}
     {lit>0&&<path data-selected-lines="1-6" d="M-30 25h-10v78h10M30 25h10v78H30"
      transform={`scale(${1+2.2*zoom} 1)`} fill="none" stroke="#995330" strokeWidth="2.6"
      pathLength={1} strokeDasharray="1" strokeDashoffset={1-lit} opacity={lit}/>}
     <text x={0} y={265} textAnchor="middle" fontFamily="Georgia,serif" fontSize={compact?32:27} fill={vi&&select?'#974f2e':'#76563d'}>{name}</text>
    </g>;
   })}
  </g>
 </svg>;
}

// A single landscape with different rates of movement at the ridge, mouth and
// foreground. The route is illustrative and carries no site coordinates.
function Directions({amount,compact}:{amount:number;compact:boolean}){
 const id=useId().replace(/:/g,'');
 const width=compact?690:1200,height=compact?800:620;
 const path=compact?'M92 256C305 302 308 352 183 418S12 621 212 657 Q301 666 396 598':
  'M155 319C318 292 465 344 408 404S421 570 597 524Q679 489 761 413';
 const route=ease((amount-.12)/.68),jar=ease((amount-.61)/.39);
 const distance=1-amount;
 return <svg className="story-inventory-art" style={{opacity:ease(amount*2)}} role="img" viewBox={'0 0 '+width+' '+height}
  aria-label="An illustrative route through the hills to a cave and a concealed jar.">
  <defs>
   <radialGradient id={id+'-wash'}>
    <stop offset=".4" stopColor="white"/><stop offset=".8" stopColor="white" stopOpacity=".75"/><stop offset="1" stopColor="white" stopOpacity="0"/>
   </radialGradient>
   <mask id={id+'-ridge'} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
    <ellipse cx={compact?310:442} cy={compact?264:271} rx={compact?374:466} ry={compact?259:279} fill={'url(#'+id+'-wash)'}/>
   </mask>
  </defs>
  <g mask={'url(#'+id+'-ridge)'} opacity=".7">
   <image href={base+'introduction/inventory-illustrations/landscape.svg'} x={(compact?-74:-65)+32*distance}
    y={compact?-132:-168} width={compact?850:994} height={compact?780:920} preserveAspectRatio="xMidYMid slice"/>
  </g>
  <g transform={compact?`translate(${38+distance*64} 267) scale(.525)`:`translate(${452+distance*90} 69) scale(.61)`}>
   <image href={base+'introduction/entry-investigation/limestone-cave.svg'} width={1200} height={800}/>
  </g>
  <path data-inventory-route d={path} stroke="#9f542f" strokeWidth={3} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1-route}/>
  <circle cx={compact?92:155} cy={compact?256:319} r={5} fill="#9f542f" opacity={route}/>
  <g data-inventory-deposit="true" opacity={jar} transform={`translate(${compact?373:727} ${(compact?501:336)+(1-jar)*12})`}>
   <StoryJar x={0} y={0} width={98} height={126}/>
  </g>
 </svg>;
}

export function InventoryVisual({position}:{position:number}){
 const compact=useCompactPlate();
 const landscape=1-Math.abs(1-position),entering=position<=1;
 const blend=ease(landscape*2);
 return <>
  {blend<1&&<ColumnDiagram progress={1} groups={entering?0:ease((position-1.55)/.45)}/>}
  {landscape>0&&<Directions amount={landscape} compact={compact}/>}
 </>;
}

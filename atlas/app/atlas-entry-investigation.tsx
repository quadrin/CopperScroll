"use client";
import {lazy,Suspense,useCallback,useEffect,useRef,useState,type CSSProperties} from 'react';
import {useStoryReducedMotion} from './atlas-story-mode';
import {StoryPassage} from './atlas-story-passage';
import {CaveArt} from './atlas-story-cave';
import CandidateMap from './atlas-intro-candidate-map';
import {INTRO_PRIVATE_IMAGES} from './atlas-intro-media';
import {MysteryReflection} from './atlas-intro-reflections';
import ReaderLandscape from './atlas-reader-landscape';
import './atlas-entry-investigation.css';
const IntroExplore=lazy(()=>import('./atlas-intro-explore'));

const base=import.meta.env.BASE_URL??'/';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
type Scene='source'|'hebrew'|'cave'|'map'|'comparison'|'alteration'|'surface'|'datum'|'result'|'mystery'|'reader-landscape'|'explore';
type Cue={id:string;scene:Scene;line:string;he?:string;action?:number;reflection?:boolean};
export const entryCues:Cue[]=[
 {id:'source',scene:'source',line:'Let’s follow one: Entry 25.'},
 {id:'hebrew',scene:'hebrew',line:'Here is what it says:'},
 {id:'pillar',scene:'cave',action:0,he:'מערת העמוד',line:'“[In] the cave of the pillar…”'},
 {id:'openings',scene:'cave',action:1,he:'של שני [ה]פתחין צופא מזרח',line:'“…with two entrances, facing east…”'},
 {id:'north',scene:'cave',action:2,he:'[ב]פתח הצפוני',line:'“…[at] the northern entrance…”'},
 {id:'measure',scene:'cave',action:3,he:'חפור [א]מות שלוש',line:'“…dig three cubits.”'},
 {id:'jar',scene:'cave',action:4,he:'שמ קלל',line:'“There is a jar…”'},
 {id:'manuscript',scene:'cave',action:5,he:'בו ספר אחד',line:'“…in it one scroll…”'},
 {id:'silver',scene:'cave',action:6,he:'תחתו ככ 42',line:'“…beneath it, 42 silver-weight units.”'},
 {id:'find',scene:'map',action:0,line:'Could we find that cave?'},
 {id:'regions',scene:'map',action:1,line:'Three caves have been suggested.'},
 {id:'look',scene:'comparison',line:'But—what would we look for?'},
 {id:'features',scene:'comparison',action:3,line:'A pillar—and two entrances facing east.'},
 {id:'compare-pillar',scene:'comparison',action:0,line:'A pillar is described at all three.'},
 {id:'compare-openings',scene:'comparison',action:1,line:'Twin Cave and IV/17 also have two openings.'},
 {id:'compare-direction',scene:'comparison',action:2,line:'...Are these the openings the scribe knew?'},
 {id:'alteration',scene:'alteration',line:'Over thousands of years, entrances have collapsed, been rebuilt, or been built over.'},
 {id:'ancient-surface',scene:'surface',line:'Rockfalls have buried openings. Floods have filled them with silt.'},
 {id:'datum',scene:'datum',line:'And “dig three cubits” only helps if we know where to start.'},
 {id:'result',scene:'result',line:'We still need to establish what these caves looked like when the instructions were written.'},
 {id:'mystery',scene:'mystery',action:0,reflection:true,line:'But setting the proposed locations aside, there is still the scroll itself to explain.'},
 {id:'commission',scene:'mystery',action:1,reflection:true,line:'We don’t know who commissioned it, or exactly when it was written.'},
 {id:'dating',scene:'mystery',action:2,reflection:true,line:'Some scholars place it in the first century CE; others argue for a later date.'},
 {id:'temple-context',scene:'mystery',action:3,reflection:true,line:'Was it recording valuables hidden around the destruction of Jerusalem’s Temple in 70 CE?'},
 {id:'ownership',scene:'mystery',action:4,reflection:true,line:'If so, did they belong to the Temple, to a community, or to somebody else?'},
 {id:'practical-record',scene:'mystery',action:5,reflection:true,line:'Its detailed instructions sound like something a person could actually follow.'},
 {id:'legendary-treasure',scene:'mystery',action:6,reflection:true,line:'Yet some scholars have interpreted it as an account of legendary treasure.'},
 {id:'why-copper',scene:'mystery',action:7,reflection:true,line:'If it was intended to guide recovery of valuable items, why choose copper?'},
 {id:'preserve-directions',scene:'reader-landscape',action:0,reflection:true,line:'Perhaps someone wanted these directions to survive for a long time... until it was safe to return.'},
 {id:'intended-reader',scene:'reader-landscape',action:1,reflection:true,line:'For someone who already knew the landscape, a cave name or a familiar landmark might have been enough.'},
 {id:'familiar-landmark',scene:'reader-landscape',action:2,reflection:true,line:'Could we reconstruct enough of that landscape to follow the directions today?'},
 {id:'predictions',scene:'reader-landscape',action:3,reflection:true,line:'We can use the surviving clues to propose places—and work out what we should find there if a proposal is right.'},
 {id:'field-prediction',scene:'reader-landscape',action:4,reflection:true,line:'For this cave, that might mean an older entrance floor, or evidence that both openings existed at the same time.'},
 {id:'fieldwork',scene:'reader-landscape',action:5,reflection:true,line:'Those are hypotheses we can take into the field. Archaeological records, a site survey or excavation could help us test them.'},
 {id:'atlas-hypotheses',scene:'explore',action:0,reflection:true,line:'The Atlas lets us compare readings and proposed locations, then ask what evidence would distinguish one possibility from another.'},
 {id:'where-start',scene:'explore',action:1,reflection:true,line:'Where would you start?'},
];
// Scroll alone chooses a cue. The animation ends on a complete illustration
// followed by its caption, and does no more work until the next cue.
const OUT_MS=90, IN_MS=170, MAP_WAIT_MS=240;
type Playback={index:number;previous:number;progress:number;caption:number;opacity:number;settled:boolean};
const initialPlay:Playback={index:0,previous:0,progress:0,caption:-1,opacity:0,settled:false};

function useInvestigation(){
 const ref=useRef<HTMLDivElement>(null);
 const mapReady=useRef(false);
 const markMapReady=useCallback(()=>{mapReady.current=true;},[]);
 const reduced=useStoryReducedMotion();
 const [play,setPlay]=useState(initialPlay);
 useEffect(()=>{
  const el=ref.current;
  if(reduced||!el)return;
  let animation=0,scheduled=0,current=-1,started=0,duration=0,fadeTime=0,wait=0;
  let shown=initialPlay,from=initialPlay;
  const paint=(next:Playback)=>{shown=next;setPlay(next);};

  const frame=(now:number)=>{
   const elapsed=now-started;
   if(elapsed<fadeTime){
    paint({...from,opacity:from.opacity*(1-ease(elapsed/fadeTime)),settled:false});
   }else{
    const time=elapsed-fadeTime;
    // Retain the outgoing artwork while the terrain loads, but a stalled
    // request must never prevent the next sentence from appearing.
    if(entryCues[current].scene==='map'&&!mapReady.current)wait=Math.min(time,MAP_WAIT_MS);
    const action=time-wait;
    const settled=action>=duration+IN_MS;
    paint({
     index:current,previous:from.index,progress:ease(action/duration),
     caption:action>=duration?current:-1,opacity:ease((action-duration)/IN_MS),settled,
    });
   }
   if(!shown.settled)animation=requestAnimationFrame(frame);
  };
  const update=()=>{
   scheduled=0;
   const rect=el.getBoundingClientRect(),height=(el.firstElementChild as HTMLElement|null)?.offsetHeight||innerHeight;
   el.toggleAttribute('data-onstage',rect.top<=.5);
   if(rect.top>.5||rect.bottom<height*.2){
    if(rect.top>.5&&current!==-1){
     cancelAnimationFrame(animation);current=-1;paint(initialPlay);
    }
    return;
   }
   const beat=clamp(-rect.top/Math.max(1,rect.height-height))*entryCues.length;
   const target=Math.min(entryCues.length-1,Math.floor(beat));
   if(target===current)return;
   // Ignore tiny reversals at the boundary between adjacent cues.
   if(current>=0&&Math.abs(target-current)===1&&(target>current?beat<current+1.035:beat>current-.035))return;

   cancelAnimationFrame(animation);
   // A fast swipe can skip a cue before it was even painted. Transition from
   // what the reader actually saw, without flashing the skipped sentence.
   const interrupted=current>=0&&!shown.settled;
   from=current<0?{...initialPlay,index:target,previous:target}:shown;
   current=target;
   const scene=entryCues[current].scene,prior=entryCues[from.index].scene;
   if(scene==='map'&&prior!=='map')mapReady.current=false;
   // The camera gets a longer move than a change of annotation. Stay
   // responsive if the reader flicks past a scene before it has resolved.
   const index=Math.max(current,from.index);
   const readingCut=index<=2&&Math.abs(from.index-current)===1;
   if(interrupted)duration=300;
   else if(readingCut)duration=index===1?1060:1430;
   else if(current===0)duration=750;
   else if(scene==='cave')duration=[820,1080,840,1140,850,820,820][entryCues[current].action??0];
   else if(scene==='surface'||scene==='datum'||scene==='alteration')duration=950;
   else duration=scene==='reader-landscape'?540:scene!==prior?460:350;
   fadeTime=from.opacity*OUT_MS;
   wait=0;
   started=performance.now();
   animation=requestAnimationFrame(frame);
  };
  const schedule=()=>{if(!scheduled)scheduled=requestAnimationFrame(update);};
  const visibility=()=>{
   cancelAnimationFrame(animation);
   if(!document.hidden&&current>=0&&!shown.settled)animation=requestAnimationFrame(frame);
  };
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  document.addEventListener('visibilitychange',visibility);
  const observer=new ResizeObserver(schedule);
  observer.observe(el);
  schedule();
  return()=>{
   cancelAnimationFrame(animation);
   cancelAnimationFrame(scheduled);
   observer.disconnect();
   window.removeEventListener('scroll',schedule);
   window.removeEventListener('resize',schedule);
   document.removeEventListener('visibilitychange',visibility);
  };
 },[reduced]);
 return {ref,play,reduced,markMapReady};
}

const candidateNames=['Twin Cave','IV/17','IV/11'];
function EvidenceComparison({action,progress,summary=false}:{action:number;progress:number;summary?:boolean}){
 return <div className="investigation-comparison" data-comparison-clue={summary?'summary':['pillar','openings','direction','combined'][action]}>{candidateNames.map((name,i)=><figure key={name}>
  <a className="investigation-evidence-image" href={i===0&&!INTRO_PRIVATE_IMAGES?'https://github.com/quadrin/CopperScroll/blob/main/research/assessments/entry25_iv17/README.md':base+'introduction/'+['twin-cave-figure.webp','iv17-plan.webp','iv11-plan.png'][i]} target="_blank" rel="noreferrer" aria-label={'Open '+name+' source '+(i===0?'photograph':'plan')}>
   {i===0&&!INTRO_PRIVATE_IMAGES?<div className="investigation-public-locator"><svg viewBox="0 0 660 615" aria-label="Regional locator near Qumran, not a photograph of Twin Cave"><path d="M80 100Q260 40 490 220L570 515L305 475L85 220Z" fill="#d8cfbb"/><path d="M440 265L570 515L470 480L395 320Z" fill="#a5b5ac"/><circle cx="330" cy="265" r="9" fill="#9c603b"/><text x="330" y="310" textAnchor="middle">Near Qumran</text></svg></div>:<svg viewBox={i===2?'0 0 594 510':i===1?'0 0 660 615':'0 0 1200 520'} role="img" aria-label={name+': '+(i===0?'published exterior photograph':'complete published survey plan, retaining scale and north arrow')}>
    <image href={base+'introduction/'+['twin-cave-figure.webp','iv17-plan.webp','iv11-plan.png'][i]} width={i===2?594:i===1?660:1200} height={i===2?510:i===1?615:520} preserveAspectRatio="xMidYMid meet"/>
    {i===1&&!summary&&<g opacity={progress} fill="#ad713b" fillOpacity=".12" stroke="#a15d32" strokeWidth="3">{action===3?<><ellipse cx="415" cy="380" rx="80" ry="82"/><ellipse cx="562" cy="416" rx="34" ry="35"/><ellipse cx="231" cy="442" rx="44" ry="30"/></>:action===0?<ellipse cx="415" cy="380" rx="80" ry="82"/>:action===1?<><ellipse cx="562" cy="416" rx="34" ry="35"/><ellipse cx="231" cy="442" rx="44" ry="30"/></>:<ellipse cx="133" cy="119" rx="49" ry="62"/>}</g>}
   </svg>}
  </a>
  <figcaption><strong>{name}</strong><span>{i===0?'near Qumran':'near Jericho'}</span></figcaption>

 </figure>)}</div>;
}
function InvestigationVisual({cue,previousCue,progress,onMapReady}:{cue:Cue;previousCue?:Cue;progress:number;onMapReady?:()=>void}){
 if(cue.scene==='mystery')return <MysteryReflection action={cue.action??0} previousAction={previousCue?.scene==='mystery'?previousCue.action??0:cue.action??0} progress={progress}/>;
 if(cue.scene==='reader-landscape')return <ReaderLandscape stage={cue.action??0} previousStage={previousCue?.scene==='reader-landscape'&&previousCue!==cue?previousCue.action??0:(cue.action??0)-1} progress={progress}/>;
 if(cue.scene==='explore')return <Suspense fallback={<div className="intro-atlas-loading"/>}><IntroExplore progress={cue.action===0?progress:1} active={cue.action===1&&progress===1}/></Suspense>;
 if(cue.scene==='source'||cue.scene==='hebrew')return <StoryPassage position={cue.scene==='source'?0:1} selection={progress}/>;
 if(['cave','surface','alteration','datum'].includes(cue.scene))return <CaveArt action={cue.action??3} previousAction={previousCue?.scene===cue.scene?previousCue.action:undefined} progress={progress} surface={cue.scene==='surface'||cue.scene==='datum'} alteration={cue.scene==='alteration'} datum={cue.scene==='datum'}/>;
 if(cue.scene==='map')return <div className="investigation-map"><CandidateMap progress={cue.action===0?.24*progress:.24+.76*progress} onReady={onMapReady}/></div>;
 return <EvidenceComparison action={cue.action??0} progress={progress} summary={cue.scene==='result'||cue.id==='look'}/>;
}
export default function EntryInvestigation(){
 const {ref,play,reduced,markMapReady}=useInvestigation(),cue=entryCues[play.index],old=entryCues[play.previous],sameScene=cue.scene===old.scene;
 const passage=play.progress<1&&Math.max(play.index,play.previous)<=2&&Math.abs(play.index-play.previous)===1;
 const pillar=passage&&Math.max(play.index,play.previous)===2;
 const he=pillar?entryCues[2].he:cue.he;
 if(reduced)return <section className="entry-investigation-static"  aria-label="Following Entry 25">{entryCues.map(cue=><article key={cue.id} data-cue={cue.id} data-reflection={!!cue.reflection}>
  {cue.id!=='find'&&cue.id!=='atlas-hypotheses'&&<div className="investigation-static-art"><InvestigationVisual cue={cue} progress={1}/></div>}{cue.he&&<p className="investigation-hebrew" lang="he" dir="rtl">{cue.he}</p>}<p className="investigation-static-caption">{cue.line}</p>
 </article>)}<FurtherReading/></section>;
 return <><div ref={ref} className="entry-investigation" aria-label="Following Entry 25" style={{'--investigation-beats':entryCues.length} as CSSProperties} data-cue={cue.id} data-index={play.index} data-cue-count={entryCues.length} data-reflection={!!cue.reflection} data-settled={play.settled} data-action-complete={play.progress===1} data-caption-index={play.caption} data-motion="single-controller">
  <div className="investigation-sticky">
   <div className="investigation-art" data-carry-phrase={pillar}>
    {passage?<div className="investigation-art-layer"><StoryPassage position={play.previous+(play.index-play.previous)*play.progress}/></div>:<>
    {!sameScene&&play.progress<.5&&<div key={old.scene} className="investigation-art-layer" aria-hidden="true" inert style={{opacity:1-ease(play.progress*2)}}><InvestigationVisual cue={old} progress={1}/></div>}
    <div key={cue.scene} className="investigation-art-layer" style={{opacity:sameScene?1:ease(play.progress*2)}}><InvestigationVisual cue={cue} previousCue={old} progress={play.progress} onMapReady={markMapReady}/></div>
    </>}
   </div>
   <div className="investigation-reading">
    {he&&<div className="investigation-phrase" aria-hidden="true" style={{opacity:pillar?0:play.index===2&&play.previous===1?1:play.opacity}}>
     <p className="investigation-hebrew" lang="he" dir="rtl">{he}</p>
    </div>}
    <p className="investigation-caption" style={{opacity:play.opacity}}>{play.caption>=0?entryCues[play.caption].line:'\u00a0'}</p>
   </div>
  </div>
 </div><FurtherReading/></>;
}
function FurtherReading(){return <aside className="investigation-further"><details><summary>Notes on the reading and the proposed caves</summary><div>
 <p>The illustration follows one reading of Entry 25. “Pillar” may instead mean a platform or terrace; the direction of the three-cubit instruction and the ancient starting surface remain uncertain. “Beneath it” can refer to the jar or the manuscript, and the silver’s weight unit is disputed.</p>
 <p>The map marks the Qumran and Jericho regions, not individual cave mouths. IV/17 has two present openings facing roughly southeast; IV/11’s report does not establish two exterior entrances. The illustration follows one possible reading and is not a surveyed reconstruction. No deposit has been verified at these proposed locations.</p>
 <p>For the whole scroll, proposed explanations include a practical recovery record, Temple property, property of another community, and a literary account. The material and detailed instructions do not settle its ownership or purpose.</p>
 <p>The final entry mentions another copy with explanations and measurements. That copy remains unidentified; it is a separate reference from the manuscript listed in Entry 25.</p>
 <a href="#entry-25/scroll">Read the passage and its alternatives</a>
 </div></details></aside>;}

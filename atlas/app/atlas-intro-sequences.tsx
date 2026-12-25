"use client";
import {InventoryVisual} from './atlas-intro-inventory-art';
import {Narration,beatTiming,useScrollScene} from './atlas-intro-motion';
import {AnimatedWords} from './atlas-intro-words';
const inventory=[
 'What did they say?',
 'They described hidden valuables—and gave instructions for finding them.',
 'Scholars divide the writing into more than sixty entries.',
];
export function StorySequence({chapter}:{chapter:'inventory'}){
 const {ref,value,reduced}=useScrollScene('inventory'),timing=beatTiming(value,inventory.length);
 const position=timing.index===0?0:timing.index-1+timing.animation;
 return <section className={'story-scene story-sequence story-sequence-'+chapter} ref={ref}
  data-chapter={chapter} data-progress={value.toFixed(3)} data-reduced={reduced} data-beat={timing.index}
  style={reduced?undefined:{height:'275svh'}}>
  {reduced?<div className="story-sequence-static">{inventory.map((text,i)=><div key={text}>
   <div className="story-plate"><InventoryVisual position={i}/></div>
   <p><AnimatedWords text={text} reduced/></p>
  </div>)}</div>:<div className="story-sticky">
   <div className="story-visual-beat story-plate" data-visual-beat={timing.index} data-visual-complete={timing.animation===1}>
    <InventoryVisual position={position}/>
   </div>
   <Narration lines={inventory} progress={value}/>
  </div>}
 </section>;
}

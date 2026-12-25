// The tabs in the header sound like paper: a sheet is shuffled when one is chosen,
// and when the research tools open or close. The logo and Search are silent. The
// clips are recordings (atlas-tab-sounds.json names the sources).
import {mountCopperSound} from './atlas-copper-sound.js';
import clips from './atlas-tab-sounds.json';

const LEVEL=.5;
export const TABS='.atlas-site-nav nav a,.atlas-research-menu summary,.atlas-research-menu a';

// Every page brings its own header, so the listener stands on the document. The
// sheet still sounds while the old header gives way to the new one.
export function mountTabSound(page=document){
  const sound=mountCopperSound(clips,undefined,LEVEL);
  const press=event=>{if(event.target.closest?.(TABS))sound.strike('rustle');};
  // Ahead of the page's own handlers, which may take the tab away.
  page.addEventListener('click',press,{capture:true,passive:true});
  return ()=>{
    page.removeEventListener('click',press,{capture:true});
    sound.dispose();
  };
}

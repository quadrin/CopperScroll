// One switch for every sound of the Atlas: the chime on the home page, the paper
// of the tabs and the clicks and ticks of the map. The key on the scroll and the line in the menu both
// turn it, and each follows the other.
const KEY='atlas-copper-sound',OLDER='atlas-paper-sound';
const listeners=new Set();
let choice; // Kept here too, for browsers that refuse storage.

// What the reader chose: 'on', 'off', or null before any choice. Readers who
// had silenced the old page turn, which had a switch of its own, stay in silence.
export function soundChoice(){
  try{return localStorage.getItem(KEY)??choice??(localStorage.getItem(OLDER)==='off'?'off':null);}
  catch{return choice??null;}
}
export const soundOn=()=>soundChoice()!=='off';
export function setSound(on){
  choice=on?'on':'off';
  try{localStorage.setItem(KEY,choice);}catch{}
  for(const listener of [...listeners])listener(on);
}
export function onSound(listener){
  listeners.add(listener);
  return ()=>{listeners.delete(listener);};
}

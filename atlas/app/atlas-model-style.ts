// The ways a site model can be drawn. "Drawn" is offered only for the plans that have been
// made and checked in it. Elsewhere it reads as Smooth, and the choice is kept.
export type ModelStyle="minecraft"|"smooth"|"drawn";
const DRAWN=new Set(["qumran-settlement"]),KEY="atlas-model-style";
export const canBeDrawn=(planId?:string)=>!!planId&&DRAWN.has(planId);
export function savedStyle():ModelStyle{
  try{const style=typeof window==="undefined"?null:localStorage.getItem(KEY);return style==="minecraft"||style==="drawn"?style:"smooth";}catch{return "smooth";}
}
export function saveStyle(style:ModelStyle){try{localStorage.setItem(KEY,style);}catch{}}

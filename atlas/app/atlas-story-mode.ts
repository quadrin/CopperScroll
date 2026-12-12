"use client";
import {createContext, useContext, useSyncExternalStore} from 'react';

function subscribe(update:()=>void) {
  const query=window.matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change',update);
  return ()=>query.removeEventListener('change',update);
}
export function useSystemMotionPreference() {
  return useSyncExternalStore(subscribe,
    ()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches, ()=>false);
}

export const StoryMode=createContext(false);
export const useStoryReducedMotion=()=>useContext(StoryMode);

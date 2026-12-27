/* atlas-sound-setting.js */
const KEY = "atlas-copper-sound", OLDER = "atlas-paper-sound";
const listeners = /* @__PURE__ */ new Set();
let choice;
export function soundChoice() {
  try {
    return localStorage.getItem(KEY) ?? choice ?? (localStorage.getItem(OLDER) === "off" ? "off" : null);
  } catch {
    return choice ?? null;
  }
}
export const soundOn = () => soundChoice() !== "off";
export function setSound(on) {
  choice = on ? "on" : "off";
  try {
    localStorage.setItem(KEY, choice);
  } catch {
  }
  for (const listener of [...listeners]) listener(on);
}
export function onSound(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

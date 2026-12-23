/* atlas-map-sound.js */
import { mountCopperSound } from "/CopperScroll/atlas-site/assets/ui-517258bb153d/app/atlas-copper-sound.js.js";
import clips from "/CopperScroll/atlas-site/assets/ui-517258bb153d/app/atlas-map-sounds.json.js";
const LEVEL = 0.45;
const PANELS = ".flow-dock,.scroll-road,.flow-back,.flow-layers,.research-layer-panel";
const KEYS = 'button,summary,a[href^="#"],input[type=checkbox],input[type=radio]';
const PINS = ".site-pin,.site-cluster";
const STEPS = ".scroll-road li button,.flow-choice button";
const OPENS = ".flow-layers,.flow-actions button,.flow-actions a";
const CLOSES = ".flow-fold,.research-layer-panel>header button,.at-tabs [aria-pressed=true]";
export function soundOf({ type, target }) {
  if (!target.closest) return null;
  if (type !== "click") {
    if (!target.matches("select") || !target.closest(PANELS)) return null;
    return type === "change" ? "open" : "press";
  }
  if (target.closest(PINS)) return "step";
  const key = target.closest(PANELS) && target.closest(KEYS);
  if (!key || key.getAttribute("aria-disabled") === "true") return null;
  if (key.matches(STEPS)) return "step";
  if (key.matches(CLOSES)) return "close";
  if (key.matches(OPENS)) return "open";
  if (key.matches("summary")) return key.parentElement.open ? "close" : "open";
  return "press";
}
export function mountMapSound(surface) {
  const sound = mountCopperSound(clips, void 0, LEVEL);
  const press = (event) => {
    const kind = soundOf(event);
    if (kind) sound.strike(kind);
  };
  const types = ["click", "mousedown", "change"];
  for (const type of types) surface.addEventListener(type, press, { capture: true, passive: true });
  return () => {
    for (const type of types) surface.removeEventListener(type, press, { capture: true });
    sound.dispose();
  };
}

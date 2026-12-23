/* atlas-map-sound.js */
import { mountCopperSound } from "/CopperScroll/atlas-site/assets/ui-a51bbbe6e037/app/atlas-copper-sound.js.js";
import clips from "/CopperScroll/atlas-site/assets/ui-a51bbbe6e037/app/atlas-copper-sounds.json.js";
const LEVEL = 0.18;
const PANELS = ".flow-dock,.scroll-road,.flow-back,.flow-layers,.research-layer-panel";
const KEYS = 'button,summary,a[href^="#"],input[type=checkbox],input[type=radio]';
export function pressed({ type, target }) {
  if (!target.closest?.(PANELS)) return false;
  if (type !== "click") return target.matches("select");
  const key = target.closest(KEYS);
  return Boolean(key) && key.getAttribute("aria-disabled") !== "true";
}
export function mountMapSound(surface) {
  const sound = mountCopperSound(clips, void 0, LEVEL);
  const press = (event) => {
    if (pressed(event)) sound.strike();
  };
  const types = ["click", "mousedown", "change"];
  for (const type of types) surface.addEventListener(type, press, { capture: true, passive: true });
  return () => {
    for (const type of types) surface.removeEventListener(type, press, { capture: true });
    sound.dispose();
  };
}

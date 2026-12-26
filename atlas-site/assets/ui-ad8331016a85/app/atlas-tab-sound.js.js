/* atlas-tab-sound.js */
import { mountCopperSound } from "/CopperScroll/atlas-site/assets/ui-ad8331016a85/app/atlas-copper-sound.js.js";
import clips from "/CopperScroll/atlas-site/assets/ui-ad8331016a85/app/atlas-tab-sounds.json.js";
const LEVEL = 0.5;
export const TABS = ".atlas-site-nav nav a,.atlas-research-menu summary,.atlas-research-menu a";
export function mountTabSound(page = document) {
  const sound = mountCopperSound(clips, void 0, LEVEL);
  const press = (event) => {
    if (event.target.closest?.(TABS)) sound.strike("rustle");
  };
  page.addEventListener("click", press, { capture: true, passive: true });
  return () => {
    page.removeEventListener("click", press, { capture: true });
    sound.dispose();
  };
}

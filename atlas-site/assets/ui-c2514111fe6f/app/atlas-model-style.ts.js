/* atlas-model-style.ts */
const DRAWN = /* @__PURE__ */ new Set(["qumran-settlement"]), KEY = "atlas-model-style";
export const canBeDrawn = (planId) => !!planId && DRAWN.has(planId);
export function savedStyle() {
  try {
    const style = typeof window === "undefined" ? null : localStorage.getItem(KEY);
    return style === "minecraft" || style === "drawn" ? style : "smooth";
  } catch {
    return "smooth";
  }
}
export function saveStyle(style) {
  try {
    localStorage.setItem(KEY, style);
  } catch {
  }
}

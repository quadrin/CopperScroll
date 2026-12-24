/* atlas-page-loading.js */
import { warmAtlasMap } from "/CopperScroll/atlas-site/assets/ui-39b139836f48/app/atlas-map-runtime.ts.js";
import { onSound, setSound, soundOn } from "/CopperScroll/atlas-site/assets/ui-39b139836f48/app/atlas-sound-setting.js.js";
function section(hash) {
  if (!hash || hash === "#home") return "home";
  if (hash === "#what-is-the-copper-scroll") return "intro";
  if (hash === "#changelog" || hash === "#field-notes") return "notes";
  if (/^#(?:entry-[\da-z]+\/)?scroll\b/.test(hash)) return "scroll";
  if (/^#(?:entry-[\da-z]+\/)?(?:2d|3d|site|history)\b/.test(hash) || /^#entry-[\da-z]+$/.test(hash)) return "map";
  return null;
}
export function installPageLoading() {
  const root = document.getElementById("root") || document.body;
  const events = new AbortController();
  const listen = (node, type, fn, options = {}) => node.addEventListener(type, fn, { ...options, signal: events.signal });
  const progress = document.createElement("div");
  progress.id = "page-progress";
  progress.setAttribute("role", "status");
  progress.setAttribute("aria-atomic", "true");
  progress.hidden = true;
  const paper = document.createElement("i"), label = document.createElement("span");
  paper.setAttribute("aria-hidden", "true");
  progress.append(paper, label);
  document.body.append(progress);
  const control = document.createElement("button");
  const state = document.createElement("span");
  control.type = "button";
  control.id = "paper-sound";
  control.setAttribute("aria-label", "Sound");
  control.append("Sound", state);
  function updateControl() {
    state.textContent = soundOn() ? "On" : "Off";
    control.setAttribute("aria-pressed", String(soundOn()));
  }
  updateControl();
  listen(document, "toggle", (event) => {
    const menu = event.target;
    if (menu.open && menu.matches?.(".atlas-site-nav .atlas-research-menu")) {
      const list = menu.querySelector(":scope > div");
      if (list && control.parentNode !== list) list.append(control);
    }
  }, { capture: true });
  listen(control, "click", () => setSound(!soundOn()));
  const unfollow = onSound(updateControl);
  let pending, frame, expiry;
  const observer = new MutationObserver(check);
  const visibleMap = () => root.querySelector('.map-canvas:not([aria-hidden="true"])');
  function show(text) {
    if (label.textContent !== text) label.textContent = text;
    progress.hidden = false;
    document.body.classList.add("atlas-loading");
  }
  function finish() {
    observer.disconnect();
    clearTimeout(expiry);
    cancelAnimationFrame(frame);
    pending = null;
    progress.hidden = true;
    document.body.classList.remove("atlas-loading");
  }
  function check() {
    if (!pending || pending.kind !== section(location.hash)) return;
    if (root.querySelector(".atlas-startup[role=alert], .atlas-route-error")) return finish();
    if (root.querySelector(".atlas-startup")) return;
    switch (pending.kind) {
      case "map": {
        const map = visibleMap();
        if (!map) return;
        if (map.dataset.mapFrame === "unavailable" || root.querySelector(".map-status button")) return finish();
        if (map.dataset.mapFrame !== "ready") return;
        if (map.closest(".map-surface")?.dataset.siteState === "loading") {
          show("Loading 3D site…");
          return;
        }
        break;
      }
      case "home":
        if (!root.querySelector(".manuscript canvas")) return;
        break;
      case "scroll":
        if (!root.querySelector(".reading-desk")) return;
        break;
      // Both the full introduction and the shorter reviewed edition use this link.
      case "intro":
        if (!root.querySelector('.atlas-intro-link[aria-current="page"]')) return;
        break;
      case "notes":
        if (!root.querySelector(".fa-title")) return;
        break;
    }
    finish();
  }
  function begin(kind) {
    if (pending) finish();
    pending = { kind };
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-map-frame", "data-site-state", "aria-hidden", "aria-current"]
    });
    progress.dataset.kind = kind;
    show(kind === "map" ? "Loading map…" : kind === "scroll" ? "Opening Scroll…" : "Opening page…");
    frame = requestAnimationFrame(check);
    expiry = setTimeout(() => finish(), 3e4);
    check();
  }
  listen(document, "click", (event) => {
    const link = event.target.closest?.(".atlas-site-nav a[href]");
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || link.hasAttribute("download") || link.target && link.target !== "_self") return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash || url.hash === location.hash) return;
    const kind = section(url.hash);
    if (!kind || kind === section(location.hash) || new URLSearchParams(url.hash.split("?")[1]).has("inspect")) return;
    if (kind === "map" && !root.querySelector(".map-canvas")) warmAtlasMap();
    begin(kind);
  });
  function routeChanged() {
    const kind = section(location.hash);
    if (pending?.kind === kind) return check();
    if (pending) finish();
    if (kind === "map" && !visibleMap()) {
      if (!root.querySelector(".map-canvas")) warmAtlasMap();
      begin(kind);
    }
  }
  listen(window, "hashchange", routeChanged);
  listen(window, "atlas:modechange", routeChanged);
  listen(window, "pagehide", () => finish());
  const mapObserver = new MutationObserver(() => {
    if (pending || section(location.hash) !== "map") return;
    const map = visibleMap();
    if (map && (map.dataset.mapFrame === "loading" || map.closest(".map-surface")?.dataset.siteState === "loading")) begin("map");
  });
  mapObserver.observe(root, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-site-state", "data-map-frame", "aria-hidden"]
  });
  routeChanged();
  return () => {
    finish();
    mapObserver.disconnect();
    events.abort();
    unfollow();
    control.remove();
    progress.remove();
  };
}

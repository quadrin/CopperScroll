/* atlas-film.tsx */
"use client";
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { useEffect, useRef } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import AtlasSiteNav from "/CopperScroll/atlas-site/assets/ui-03d454691391/app/atlas-site-nav.tsx.js";
const FILM = (define_import_meta_env_default?.BASE_URL ?? "/") + "film/";
const TITLE = "What is the Copper Scroll?";
export default function AtlasFilm() {
  const frame = useRef(null);
  useEffect(() => {
    document.title = TITLE + " · Copper Scroll Atlas";
    return () => {
      document.title = "The Copper Scroll Atlas";
    };
  }, []);
  const ready = () => {
    const film = frame.current?.contentWindow;
    if (!film) return;
    if (document.activeElement === document.body) film.focus();
    film.addEventListener("pointerdown", () => document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })));
    film.addEventListener("keydown", (event) => {
      if (event.key !== "/" && !(event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey))) return;
      const same = new KeyboardEvent("keydown", { key: event.key, ctrlKey: event.ctrlKey, metaKey: event.metaKey, altKey: event.altKey, shiftKey: event.shiftKey, repeat: event.repeat, cancelable: true, bubbles: true });
      document.dispatchEvent(same);
      if (same.defaultPrevented) event.preventDefault();
    });
  };
  return /* @__PURE__ */ jsxs("div", { className: "atlas-film", children: [
    /* @__PURE__ */ jsx(AtlasSiteNav, { entry: "25", active: "introduction" }),
    /* @__PURE__ */ jsx("main", { children: /* @__PURE__ */ jsx("iframe", { ref: frame, src: FILM, title: TITLE, onLoad: ready }) })
  ] });
}

/* atlas-walk-references.tsx */
"use client";
var define_import_meta_env_default = { BASE_URL: "/CopperScroll/atlas-site/", PROD: true, VITE_WSRP_PHOTO_SITE: "" };
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { useEffect, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { Camera, X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import galleryData from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-site-gallery.json.js";
import sceneData from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-scenes.json.js";
import PhotoView from "/CopperScroll/atlas-site/assets/ui-189351fbecaf/app/atlas-photo-view.tsx.js";
import { viewpointFor, viewpointStatus } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-photo-viewpoints.ts.js";
const gallery = galleryData;
const scenes = sceneData;
function photosFor(placeId) {
  if (!placeId) return [];
  return [
    ...scenes.filter((s) => s.placeId === placeId).map((s) => ({ key: s.src, src: s.src, thumb: s.src, title: s.title, credit: s.author, license: s.license, licenseUrl: s.licenseUrl, sourceUrl: s.sourceUrl, date: s.date, caption: s.caption, width: s.width, height: s.height })),
    ...gallery.filter((g) => g.placeId === placeId).map((g) => ({ key: g.id, src: `dossiers/site-photos/gallery/${g.web}`, thumb: `dossiers/site-photos/gallery/${g.thumb}`, title: g.title, credit: g.credit.replace(/,?\s*(CC[\w .-]*|Public domain|No known restrictions[^,]*)$/i, ""), license: g.license, licenseUrl: g.licenseUrl, sourceUrl: g.sourceUrl, date: g.date, caption: g.caption, width: g.webWidth, height: g.webHeight }))
  ];
}
export default function WalkReferences({ placeId, planId, walker, site, container }) {
  const photos = photosFor(placeId);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [viewing, setViewing] = useState(null);
  const base = define_import_meta_env_default?.BASE_URL ?? "/";
  const shown = open && !viewing;
  useEffect(() => {
    if (!shown) return;
    const away = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.pointerLockElement) return;
      event.preventDefault();
      setOpen(false);
      document.activeElement?.blur();
    };
    window.addEventListener("keydown", away, true);
    return () => window.removeEventListener("keydown", away, true);
  }, [shown]);
  if (!photos.length) return null;
  const photo = photos[Math.min(index, photos.length - 1)];
  const viewpoint = planId ? viewpointFor(photo.key, planId) : null, tools = !!(planId && walker && site && container);
  const release = () => document.activeElement?.blur();
  if (viewing && tools) return /* @__PURE__ */ jsx(PhotoView, { photo: viewing.photo, start: viewpointFor(viewing.photo.key, planId), edit: viewing.edit, planId, walker, site, container, onExit: () => {
    setViewing(null);
    release();
  } }, `${viewing.photo.key}/${viewing.edit}`);
  if (!open) return /* @__PURE__ */ jsxs("button", { className: "walk-reference-toggle", onMouseDown: (e) => e.preventDefault(), onClick: () => {
    setOpen(true);
    release();
  }, "aria-label": `Show ${photos.length} reference photographs`, children: [
    /* @__PURE__ */ jsx(Camera, { size: 18 }),
    /* @__PURE__ */ jsx("span", { children: "Reference photos" }),
    photos.length
  ] });
  return /* @__PURE__ */ jsxs("aside", { className: "walk-references", "aria-label": "Reference photographs", children: [
    /* @__PURE__ */ jsx("header", { children: /* @__PURE__ */ jsx("button", { className: "walk-close", onMouseDown: (e) => e.preventDefault(), onClick: () => {
      setOpen(false);
      release();
    }, "aria-label": "Hide reference photographs", children: /* @__PURE__ */ jsx(X, { size: 18 }) }) }),
    /* @__PURE__ */ jsx("a", { className: "walk-reference-photo", href: photo.sourceUrl, target: "_blank", rel: "noreferrer", title: "Open the photograph at its source", children: /* @__PURE__ */ jsx("img", { src: `${base}${photo.src}`, alt: photo.caption }) }),
    /* @__PURE__ */ jsx("p", { className: "walk-reference-caption", children: photo.caption }),
    /* @__PURE__ */ jsxs("p", { className: "walk-reference-credit", children: [
      photo.date && /* @__PURE__ */ jsxs("span", { children: [
        photo.date,
        " · "
      ] }),
      /* @__PURE__ */ jsx("a", { href: photo.sourceUrl, target: "_blank", rel: "noreferrer", children: photo.credit }),
      " · ",
      photo.licenseUrl ? /* @__PURE__ */ jsx("a", { href: photo.licenseUrl, target: "_blank", rel: "noreferrer", children: photo.license }) : /* @__PURE__ */ jsx("span", { children: photo.license })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "walk-reference-strip", role: "listbox", "aria-label": "Choose a reference photograph", children: photos.map((p, i) => /* @__PURE__ */ jsx("button", { role: "option", "aria-selected": i === index, "aria-label": `${i + 1}. ${p.title}${planId && viewpointFor(p.key, planId) ? " (viewpoint)" : ""}`, onMouseDown: (e) => e.preventDefault(), onClick: () => {
      setIndex(i);
      release();
    }, children: /* @__PURE__ */ jsx("img", { src: `${base}${p.thumb}`, alt: "", loading: "lazy" }) }, p.key)) }),
    /* @__PURE__ */ jsx("p", { className: "walk-reference-limit", children: viewpoint ? "This photo has a viewpoint aligned by eye: an inference, not a measured camera position." : "For comparison only: the model is not aligned to this photo’s camera." }),
    tools && /* @__PURE__ */ jsxs("div", { className: "walk-reference-viewpoint", children: [
      viewpoint && /* @__PURE__ */ jsx("button", { className: "at-key-primary", onMouseDown: (e) => e.preventDefault(), onClick: () => setViewing({ photo, edit: false }), title: "Stand where the photo was taken and compare it with the model", children: "View from here" }),
      /* @__PURE__ */ jsx("button", { className: "walk-reference-align at-link", onMouseDown: (e) => e.preventDefault(), onClick: () => setViewing({ photo, edit: true }), title: "For the people who set viewpoints: align this photo from the current camera and copy the viewpoint as JSON", children: "Align (editors)" }),
      viewpoint && /* @__PURE__ */ jsx("small", { children: viewpointStatus(viewpoint) })
    ] })
  ] });
}

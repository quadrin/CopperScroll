"use client";

import { useState } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js";
import { Camera, X } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/icons.js";
import galleryData from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-site-gallery.json.js";
import sceneData from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-scenes.json.js";
import PhotoView from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-photo-view.tsx.js";
import { viewpointFor, viewpointStatus } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-photo-viewpoints.ts.js";
import { jsx as _jsx, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const gallery = galleryData;
const scenes = sceneData;
function photosFor(placeId) {
  if (!placeId) return [];
  return [...scenes.filter(s => s.placeId === placeId).map(s => ({
    key: s.src,
    src: s.src,
    thumb: s.src,
    title: s.title,
    credit: s.author,
    license: s.license,
    licenseUrl: s.licenseUrl,
    sourceUrl: s.sourceUrl,
    date: s.date,
    caption: s.caption,
    width: s.width,
    height: s.height
  })), ...gallery.filter(g => g.placeId === placeId).map(g => ({
    key: g.id,
    src: `dossiers/site-photos/gallery/${g.web}`,
    thumb: `dossiers/site-photos/gallery/${g.thumb}`,
    title: g.title,
    credit: g.credit.replace(/,?\s*(CC[\w .-]*|Public domain|No known restrictions[^,]*)$/i, ""),
    license: g.license,
    licenseUrl: g.licenseUrl,
    sourceUrl: g.sourceUrl,
    date: g.date,
    caption: g.caption,
    width: g.webWidth,
    height: g.webHeight
  }))];
}
// Photographs of the place, beside the eye-level model, for comparing the render with the real ground.
// A photo with a recorded viewpoint (atlas-photo-viewpoints.json) can be shown from where it was taken,
// over the model; the others are not registered to the model's camera.
export default function WalkReferences({
  placeId,
  planId,
  walker,
  site,
  container
}) {
  var _import$meta$env$BASE, _import$meta$env;
  const photos = photosFor(placeId);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [viewing, setViewing] = useState(null);
  const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";
  if (!photos.length) return null;
  const photo = photos[Math.min(index, photos.length - 1)];
  const viewpoint = planId ? viewpointFor(photo.key, planId) : null,
    tools = !!(planId && walker && site && container);
  // Keep keyboard focus off the buttons so W/A/S/D keep moving the walker.
  const release = () => {
    var _document$activeEleme;
    return (_document$activeEleme = document.activeElement) === null || _document$activeEleme === void 0 ? void 0 : _document$activeEleme.blur();
  };
  if (viewing && tools) return /*#__PURE__*/_jsx(PhotoView, {
    photo: viewing.photo,
    start: viewpointFor(viewing.photo.key, planId),
    edit: viewing.edit,
    planId: planId,
    walker: walker,
    site: site,
    container: container,
    onExit: () => {
      setViewing(null);
      release();
    }
  }, `${viewing.photo.key}/${viewing.edit}`);
  if (!open) return /*#__PURE__*/_jsxs("button", {
    className: "walk-reference-toggle",
    onMouseDown: e => e.preventDefault(),
    onClick: () => {
      setOpen(true);
      release();
    },
    "aria-label": `Show ${photos.length} reference photographs`,
    children: [/*#__PURE__*/_jsx(Camera, {
      size: 15
    }), "Reference photos \xB7 ", photos.length]
  });
  return /*#__PURE__*/_jsxs("aside", {
    className: "walk-references",
    "aria-label": "Reference photographs",
    children: [/*#__PURE__*/_jsxs("header", {
      children: [/*#__PURE__*/_jsx("strong", {
        children: "Reference photos"
      }), /*#__PURE__*/_jsx("button", {
        onMouseDown: e => e.preventDefault(),
        onClick: () => {
          setOpen(false);
          release();
        },
        "aria-label": "Hide reference photographs",
        children: /*#__PURE__*/_jsx(X, {
          size: 15
        })
      })]
    }), /*#__PURE__*/_jsx("a", {
      className: "walk-reference-photo",
      href: photo.sourceUrl,
      target: "_blank",
      rel: "noreferrer",
      title: "Open the photograph at its source",
      children: /*#__PURE__*/_jsx("img", {
        src: `${base}${photo.src}`,
        alt: photo.caption
      })
    }), /*#__PURE__*/_jsxs("p", {
      className: "walk-reference-credit",
      children: [photo.date && /*#__PURE__*/_jsxs("span", {
        children: [photo.date, " \xB7 "]
      }), /*#__PURE__*/_jsx("a", {
        href: photo.sourceUrl,
        target: "_blank",
        rel: "noreferrer",
        children: photo.credit
      }), " \xB7 ", photo.licenseUrl ? /*#__PURE__*/_jsx("a", {
        href: photo.licenseUrl,
        target: "_blank",
        rel: "noreferrer",
        children: photo.license
      }) : /*#__PURE__*/_jsx("span", {
        children: photo.license
      })]
    }), tools && /*#__PURE__*/_jsxs("div", {
      className: "walk-reference-viewpoint",
      children: [viewpoint && /*#__PURE__*/_jsx("button", {
        onMouseDown: e => e.preventDefault(),
        onClick: () => setViewing({
          photo,
          edit: false
        }),
        title: "Stand where the photo was taken and compare it with the model",
        children: "View from here"
      }), /*#__PURE__*/_jsx("button", {
        className: "walk-reference-align",
        onMouseDown: e => e.preventDefault(),
        onClick: () => setViewing({
          photo,
          edit: true
        }),
        title: "For the people who set viewpoints: align this photo from the current camera and copy the viewpoint as JSON",
        children: "Align (editors)"
      }), viewpoint && /*#__PURE__*/_jsx("small", {
        children: viewpointStatus(viewpoint)
      })]
    }), /*#__PURE__*/_jsx("div", {
      className: "walk-reference-strip",
      role: "listbox",
      "aria-label": "Choose a reference photograph",
      children: photos.map((p, i) => /*#__PURE__*/_jsx("button", {
        role: "option",
        "aria-selected": i === index,
        "aria-label": `${i + 1}. ${p.title}${planId && viewpointFor(p.key, planId) ? " (viewpoint)" : ""}`,
        onMouseDown: e => e.preventDefault(),
        onClick: () => {
          setIndex(i);
          release();
        },
        children: /*#__PURE__*/_jsx("img", {
          src: `${base}${p.thumb}`,
          alt: "",
          loading: "lazy"
        })
      }, p.key))
    }), /*#__PURE__*/_jsx("p", {
      className: "walk-reference-limit",
      children: viewpoint ? "This photo has a viewpoint aligned by eye: an inference, not a measured camera position." : "For comparison only: the model is not aligned to this photo’s camera."
    })]
  });
}

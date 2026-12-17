"use client";

import { useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { Camera, ExternalLink, Eye, EyeOff, Minus, Move, Plus, RotateCcw } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import sceneData from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-scenes.json.js";
import galleryData from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-site-gallery.json.js";

// licenseUrl is null for the project owner's own photographs: shown with his permission, no open licence.
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
const annotated = sceneData;
const gallery = galleryData.map(g => ({
  placeId: g.placeId,
  src: `dossiers/site-photos/gallery/${g.web}`,
  thumb: `dossiers/site-photos/gallery/${g.thumb}`,
  sourceUrl: g.sourceUrl,
  title: g.title,
  author: g.author,
  credit: g.credit,
  license: g.license,
  licenseUrl: g.licenseUrl,
  width: g.webWidth,
  height: g.webHeight,
  alt: g.alt,
  caption: g.caption,
  highlights: [],
  date: g.date,
  kind: g.kind,
  relevance: g.relevance
}));
const scenes = [...annotated, ...gallery];
const photographedPlaces = [...new Set(scenes.map(s => s.placeId))];
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const licence = s => s.licenseUrl ? /*#__PURE__*/_jsx("a", {
  href: s.licenseUrl,
  target: "_blank",
  rel: "noreferrer",
  children: s.license
}) : /*#__PURE__*/_jsx("span", {
  children: s.license
});
export default function GroundView({
  place,
  entry,
  places,
  onPlace
}) {
  var _placeScenes$photoInd, _import$meta$env$BASE, _import$meta$env, _scene$highlights$0$i, _scene$highlights$, _place$shortName;
  const placeScenes = scenes.filter(s => s.placeId === (place === null || place === void 0 ? void 0 : place.id));
  const [photoIndex, setPhotoIndex] = useState(0);
  const scene = (_placeScenes$photoInd = placeScenes[photoIndex]) !== null && _placeScenes$photoInd !== void 0 ? _placeScenes$photoInd : placeScenes[0];
  const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";
  const viewport = useRef(null);
  const [size, setSize] = useState({
    width: 600,
    height: 350
  });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({
    x: 0,
    y: 0
  });
  const [showHighlights, setShowHighlights] = useState(true);
  const [active, setActive] = useState((_scene$highlights$0$i = scene === null || scene === void 0 || (_scene$highlights$ = scene.highlights[0]) === null || _scene$highlights$ === void 0 ? void 0 : _scene$highlights$.id) !== null && _scene$highlights$0$i !== void 0 ? _scene$highlights$0$i : "");
  const [imageState, setImageState] = useState("loading");
  const drag = useRef(null);
  const feature = scene === null || scene === void 0 ? void 0 : scene.highlights.find(h => h.id === active);
  const ratio = scene ? scene.width / scene.height : 1;
  const baseWidth = Math.max(size.width, size.height * ratio);
  const imageWidth = baseWidth * zoom,
    imageHeight = imageWidth / ratio;
  const maxX = Math.max(0, (imageWidth - size.width) / 2),
    maxY = Math.max(0, (imageHeight - size.height) / 2);
  const panX = clamp(offset.x, -maxX, maxX),
    panY = clamp(offset.y, -maxY, maxY);
  const minimumZoom = Math.min(1, size.width / baseWidth, size.height / (baseWidth / ratio));
  const streetUrl = (place === null || place === void 0 ? void 0 : place.lat) != null && place.lon != null ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${place.lat}%2C${place.lon}` : null;
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(([r]) => setSize({
      width: r.contentRect.width,
      height: r.contentRect.height
    }));
    observer.observe(element);
    return () => observer.disconnect();
  }, [scene]);
  function choosePhoto(index) {
    var _placeScenes$index$hi, _placeScenes$index;
    setPhotoIndex(index);
    setZoom(1);
    setOffset({
      x: 0,
      y: 0
    });
    setActive((_placeScenes$index$hi = (_placeScenes$index = placeScenes[index]) === null || _placeScenes$index === void 0 || (_placeScenes$index = _placeScenes$index.highlights[0]) === null || _placeScenes$index === void 0 ? void 0 : _placeScenes$index.id) !== null && _placeScenes$index$hi !== void 0 ? _placeScenes$index$hi : "");
    setImageState("loading");
  }
  function changeZoom(value) {
    setZoom(clamp(value, minimumZoom, 4));
    setOffset({
      x: panX,
      y: panY
    });
  }
  function reset() {
    setZoom(1);
    setOffset({
      x: 0,
      y: 0
    });
  }
  function selectFeature(h) {
    setActive(h.id);
    setShowHighlights(true);
    setOffset({
      x: clamp((50 - h.x) / 100 * imageWidth, -maxX, maxX),
      y: clamp((50 - h.y) / 100 * imageHeight, -maxY, maxY)
    });
  }
  return /*#__PURE__*/_jsxs("div", {
    className: "ground-view",
    children: [/*#__PURE__*/_jsxs("header", {
      className: "ground-heading",
      children: [/*#__PURE__*/_jsx("span", {
        className: "small-caps",
        children: "At ground level"
      }), /*#__PURE__*/_jsx("h2", {
        children: (_place$shortName = place === null || place === void 0 ? void 0 : place.shortName) !== null && _place$shortName !== void 0 ? _place$shortName : "Location unresolved"
      }), /*#__PURE__*/_jsx("p", {
        children: scene ? scene.highlights.length ? "Pan & zoom a real photograph. Select a highlight to read the landscape." : "Pan & zoom a real photograph." : "This candidate has no photograph in the atlas yet."
      })]
    }), scene ? /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsxs("div", {
        ref: viewport,
        className: "photo-viewport",
        tabIndex: 0,
        role: "region",
        "aria-label": `${scene.title}. Drag to pan; arrow keys to move; plus or minus to zoom.`,
        onPointerDown: event => {
          if (event.target.closest("button,[role=button]")) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            originX: panX,
            originY: panY
          };
          event.currentTarget.classList.add("dragging");
        },
        onPointerMove: event => {
          if (!drag.current) return;
          setOffset({
            x: clamp(drag.current.originX + event.clientX - drag.current.x, -maxX, maxX),
            y: clamp(drag.current.originY + event.clientY - drag.current.y, -maxY, maxY)
          });
        },
        onPointerUp: event => {
          drag.current = null;
          event.currentTarget.classList.remove("dragging");
        },
        onPointerCancel: event => {
          drag.current = null;
          event.currentTarget.classList.remove("dragging");
        },
        onKeyDown: event => {
          const moves = {
            ArrowLeft: [60, 0],
            ArrowRight: [-60, 0],
            ArrowUp: [0, 60],
            ArrowDown: [0, -60]
          };
          if (moves[event.key]) {
            event.preventDefault();
            setOffset({
              x: clamp(panX + moves[event.key][0], -maxX, maxX),
              y: clamp(panY + moves[event.key][1], -maxY, maxY)
            });
          } else if (event.key === "+" || event.key === "=") {
            event.preventDefault();
            changeZoom(zoom * 1.25);
          } else if (event.key === "-") {
            event.preventDefault();
            changeZoom(zoom / 1.25);
          }
        },
        onWheel: event => {
          changeZoom(zoom * (event.deltaY < 0 ? 1.08 : .92));
        },
        children: [/*#__PURE__*/_jsxs("div", {
          className: "photo-sheet",
          style: {
            width: imageWidth,
            height: imageHeight,
            left: (size.width - imageWidth) / 2 + panX,
            top: (size.height - imageHeight) / 2 + panY
          },
          children: [/*#__PURE__*/_jsx("img", {
            src: /^https?:/.test(scene.src) ? scene.src : `${base}${scene.src}`,
            alt: scene.alt,
            draggable: false,
            onLoad: () => setImageState("ready"),
            onError: () => setImageState("error")
          }), showHighlights && imageState === "ready" && /*#__PURE__*/_jsxs(_Fragment, {
            children: [/*#__PURE__*/_jsx("svg", {
              className: "photo-regions",
              viewBox: "0 0 100 100",
              preserveAspectRatio: "none",
              "aria-hidden": "true",
              children: scene.highlights.map(h => /*#__PURE__*/_jsx("polygon", {
                points: h.points,
                className: active === h.id ? "active" : "",
                vectorEffect: "non-scaling-stroke"
              }, h.id))
            }), scene.highlights.map((h, index) => /*#__PURE__*/_jsxs("button", {
              className: `photo-hotspot ${active === h.id ? "active" : ""}`,
              style: {
                left: `${h.x}%`,
                top: `${h.y}%`
              },
              onClick: () => selectFeature(h),
              "aria-label": h.label,
              "aria-pressed": active === h.id,
              children: [/*#__PURE__*/_jsx("span", {
                children: index + 1
              }), /*#__PURE__*/_jsx("strong", {
                children: h.label
              })]
            }, h.id))]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "photo-view-label",
          children: [/*#__PURE__*/_jsx(Camera, {
            size: 13
          }), "Photographic view \xB7 limited field of view"]
        }), /*#__PURE__*/_jsxs("div", {
          className: "photo-controls",
          children: [/*#__PURE__*/_jsx("button", {
            "aria-label": showHighlights ? "Hide photographic highlights" : "Show photographic highlights",
            "aria-pressed": showHighlights,
            onClick: () => setShowHighlights(v => !v),
            children: showHighlights ? /*#__PURE__*/_jsx(Eye, {
              size: 17
            }) : /*#__PURE__*/_jsx(EyeOff, {
              size: 17
            })
          }), /*#__PURE__*/_jsx("button", {
            "aria-label": "Zoom out photograph",
            onClick: () => changeZoom(zoom / 1.25),
            disabled: zoom <= minimumZoom + .001,
            children: /*#__PURE__*/_jsx(Minus, {
              size: 17
            })
          }), /*#__PURE__*/_jsx("button", {
            "aria-label": "Zoom in photograph",
            onClick: () => changeZoom(zoom * 1.25),
            disabled: zoom >= 4,
            children: /*#__PURE__*/_jsx(Plus, {
              size: 17
            })
          }), /*#__PURE__*/_jsx("button", {
            "aria-label": "Reset photograph view",
            onClick: reset,
            children: /*#__PURE__*/_jsx(RotateCcw, {
              size: 15
            })
          })]
        }), imageState === "loading" && /*#__PURE__*/_jsx("div", {
          className: "photo-status",
          role: "status",
          children: "Opening the field photograph\u2026"
        }), imageState === "error" && /*#__PURE__*/_jsxs("div", {
          className: "photo-status",
          role: "status",
          children: ["The photograph could not load.", /*#__PURE__*/_jsxs("a", {
            href: scene.sourceUrl,
            target: "_blank",
            rel: "noreferrer",
            children: ["View it at the source ", /*#__PURE__*/_jsx(ExternalLink, {
              size: 12
            })]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "photo-drag-hint",
          children: [/*#__PURE__*/_jsx(Move, {
            size: 13
          }), "Drag to look around \xB7 scroll to zoom"]
        })]
      }), placeScenes.length > 1 && /*#__PURE__*/_jsx("div", {
        className: "photo-gallery-strip",
        role: "listbox",
        "aria-label": `${placeScenes.length} photographs of this place`,
        children: placeScenes.map((s, index) => {
          var _s$thumb, _s$thumb2, _s$thumb3;
          return /*#__PURE__*/_jsx("button", {
            role: "option",
            "aria-selected": s === scene,
            "aria-label": `${index + 1}. ${s.title}${s.date ? `, ${s.date}` : ""}`,
            onClick: () => choosePhoto(index),
            children: /*#__PURE__*/_jsx("img", {
              src: /^https?:/.test((_s$thumb = s.thumb) !== null && _s$thumb !== void 0 ? _s$thumb : s.src) ? (_s$thumb2 = s.thumb) !== null && _s$thumb2 !== void 0 ? _s$thumb2 : s.src : `${base}${(_s$thumb3 = s.thumb) !== null && _s$thumb3 !== void 0 ? _s$thumb3 : s.src}`,
              alt: "",
              loading: "lazy",
              decoding: "async",
              draggable: false
            })
          }, s.src);
        })
      }), /*#__PURE__*/_jsxs("div", {
        className: "ground-notes",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "scroll-comparison",
          children: [/*#__PURE__*/_jsxs("span", {
            className: "small-caps",
            children: ["Entry ", entry.id, " \xB7 ", entry.title]
          }), /*#__PURE__*/_jsx("p", {
            children: entry.description
          })]
        }), /*#__PURE__*/_jsx("div", {
          className: "feature-tabs",
          "aria-label": "Photograph highlights",
          children: scene.highlights.map((h, index) => /*#__PURE__*/_jsxs("button", {
            "aria-pressed": active === h.id,
            onClick: () => selectFeature(h),
            children: [/*#__PURE__*/_jsx("span", {
              children: index + 1
            }), h.label]
          }, h.id))
        }), feature && /*#__PURE__*/_jsxs("div", {
          className: "feature-reading",
          "aria-live": "polite",
          children: [/*#__PURE__*/_jsx("span", {
            className: "small-caps",
            children: feature.entryIds.includes(entry.id) ? `Compare with entry ${entry.id}` : "Visible landscape context"
          }), /*#__PURE__*/_jsx("p", {
            children: feature.note
          })]
        }), !scene.highlights.length && (scene.kind || scene.date) && /*#__PURE__*/_jsx("p", {
          className: "gallery-title",
          children: /*#__PURE__*/_jsx("span", {
            children: [scene.kind, scene.date].filter(Boolean).join(", ")
          })
        }), /*#__PURE__*/_jsx("p", {
          className: "scene-caption",
          children: scene.caption
        }), scene.relevance && /*#__PURE__*/_jsx("p", {
          className: "scene-relevance",
          children: scene.relevance
        }), /*#__PURE__*/_jsx("div", {
          className: "photo-credit",
          children: scene.credit ? /*#__PURE__*/_jsxs(_Fragment, {
            children: ["Photo: ", /*#__PURE__*/_jsx("a", {
              href: scene.sourceUrl,
              target: "_blank",
              rel: "noreferrer",
              title: scene.title,
              children: scene.credit.replace(/,?\s*(CC[\w .-]*|Public domain|No known restrictions[^,]*)$/i, "")
            }), " \xB7 ", licence(scene), ". Shown resized; framing changes as you pan."]
          }) : /*#__PURE__*/_jsxs(_Fragment, {
            children: ["Photo: ", /*#__PURE__*/_jsx("a", {
              href: scene.sourceUrl,
              target: "_blank",
              rel: "noreferrer",
              children: scene.author
            }), " \xB7 ", licence(scene), ". Atlas overlays added; framing changes as you pan."]
          })
        })]
      })]
    }) : /*#__PURE__*/_jsxs("div", {
      className: "ground-empty",
      children: [/*#__PURE__*/_jsx(Camera, {
        size: 34,
        strokeWidth: 1
      }), /*#__PURE__*/_jsx("h3", {
        children: "Explore another viewpoint"
      }), /*#__PURE__*/_jsx("p", {
        children: (place === null || place === void 0 ? void 0 : place.lat) == null ? "This proposal has no defensible coordinate for a Street View search." : "Try nearby Google Street View imagery, or open one of the photographed candidates below. Coverage may be absent or some distance from the site."
      }), /*#__PURE__*/_jsx("div", {
        className: "scene-shortcuts",
        children: photographedPlaces.filter(id => places.some(p => p.id === id)).map(id => {
          var _places$find;
          return /*#__PURE__*/_jsxs("button", {
            onClick: () => onPlace(id),
            children: [/*#__PURE__*/_jsx(Camera, {
              size: 14
            }), (_places$find = places.find(p => p.id === id)) === null || _places$find === void 0 ? void 0 : _places$find.shortName]
          }, id);
        })
      })]
    }), streetUrl && /*#__PURE__*/_jsxs("div", {
      className: "street-view-link",
      children: [/*#__PURE__*/_jsxs("a", {
        href: streetUrl,
        target: "_blank",
        rel: "noreferrer",
        children: ["Open nearby Google Street View ", /*#__PURE__*/_jsx(ExternalLink, {
          size: 13
        })]
      }), /*#__PURE__*/_jsx("span", {
        children: "Opens separately; imagery coverage varies. Atlas highlights stay in this view."
      })]
    })]
  });
}

"use client";

import { useCallback, useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { ChevronLeft, ChevronRight, Focus, Minus, Plus, RotateCcw, SlidersHorizontal } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import photo from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-photo-data.json.js";
import { plain, ReadingCard, Segments, useScrollText } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-text.tsx.js";
import ReaderBranches from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-reader-branches.tsx.js";
import { photoTarget, wordOwner } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-reader-model.ts.js";
import { parseAtlasHash } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-navigation.ts.js";

import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
const START = {
  x: 170,
  y: 330,
  width: 700,
  height: 1000
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const viewDescriptions = {
  photo: "The published museum photograph, full size.",
  grooves: "Computed groove contrast from the photograph. Corrosion pits and cracks can also appear as dark lines.",
  relief: "Computed grayscale with noise reduction and local contrast."
};
function bounded(b) {
  return {
    ...b,
    x: clamp(b.x, -300, photo.width - b.width + 300),
    y: clamp(b.y, -300, photo.height - b.height + 300)
  };
}
// Image, hit regions and strokes share a single SVG coordinate system.
// Panning and zooming only change its viewBox; nothing is positioned in CSS pixels.
export default function PhotoReader({
  entryId,
  onEntry,
  onText,
  onUnavailable
}) {
  var _data$entries, _import$meta$env$BASE, _import$meta$env, _photo$views$find, _word$m;
  const {
    data,
    failed,
    lineWords,
    notesFor
  } = useScrollText();
  const [selection, setSelection] = useState(() => ({
    entryId,
    index: data ? photoTarget(data, entryId).index : null
  }));
  const selected = selection.entryId === entryId && selection.index !== null ? selection.index : data ? photoTarget(data, entryId).index : 1;
  const [view, setView] = useState(START);
  const [tracing, setTracing] = useState(false);
  const [viewId, setViewId] = useState("photo");
  const [opacity, setOpacity] = useState(.85);
  const [original, setOriginal] = useState(false);
  const [imageState, setImageState] = useState("loading");
  const [retry, setRetry] = useState(0);
  const svg = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  const pinch = useRef(null);
  const pointers = useRef(new Map());
  const item = photo.words[selected];
  const line = Object.values((_data$entries = data === null || data === void 0 ? void 0 : data.entries) !== null && _data$entries !== void 0 ? _data$entries : {}).flat().find(l => l.ref === item.line);
  const word = line === null || line === void 0 ? void 0 : line.w[item.word];
  const owner = data ? wordOwner(data, item.line, item.word) : undefined;
  const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";
  const layer = (_photo$views$find = photo.views.find(v => v.id === viewId)) !== null && _photo$views$find !== void 0 ? _photo$views$find : photo.views.find(v => v.id === "photo");
  // Register changes without image coverage return to that entry's full text.
  // Opening the labelled example is a separate explicit action in ScrollView.
  useEffect(() => {
    var _parseAtlasHash;
    if (!data) return;
    const target = photoTarget(data, entryId);
    // A hash change can reach the child before the atlas restores its entry.
    // Wait for that entry rather than replacing the new route with the old one.
    const requestedEntry = (_parseAtlasHash = parseAtlasHash(window.location.hash)) === null || _parseAtlasHash === void 0 ? void 0 : _parseAtlasHash.entryId;
    if (target.entryId !== entryId && (!requestedEntry || requestedEntry === entryId)) onUnavailable();
  }, [data, entryId, onUnavailable]);
  function chooseView(id) {
    if (id === viewId) return;
    setImageState("loading");
    setViewId(id);
  }
  const zoom = useCallback((factor, cx, cy) => {
    setView(b => {
      const w = clamp(b.width * factor, 150, 1400),
        f = w / b.width;
      const x = cx !== null && cx !== void 0 ? cx : b.x + b.width / 2,
        y = cy !== null && cy !== void 0 ? cy : b.y + b.height / 2;
      return bounded({
        x: x - (x - b.x) * f,
        y: y - (y - b.y) * f,
        width: w,
        height: b.height * f
      });
    });
  }, []);
  function focus(index = selected) {
    var _svg$current;
    const [x, y, w, h] = photo.words[index].box;
    const rect = (_svg$current = svg.current) === null || _svg$current === void 0 ? void 0 : _svg$current.getBoundingClientRect();
    const aspect = rect ? rect.width / rect.height : .8;
    const width = Math.max(w + 100, (h + 160) * aspect);
    const height = width / aspect;
    setView(bounded({
      x: x + w / 2 - width / 2,
      y: y + h / 2 - height / 2,
      width,
      height
    }));
  }
  function pick(index, center = false) {
    const word = photo.words[index];
    const nextOwner = data ? wordOwner(data, word.line, word.word) : undefined;
    setSelection({
      entryId: nextOwner !== null && nextOwner !== void 0 ? nextOwner : entryId,
      index
    });
    if (nextOwner && nextOwner !== entryId) onEntry(nextOwner);
    if (center) focus(index);
  }
  function next(delta) {
    pick((selected + delta + photo.words.length) % photo.words.length, true);
  }
  function start(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY
    });
    const rect = e.currentTarget.getBoundingClientRect();
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      view,
      scale: Math.min(rect.width / view.width, rect.height / view.height),
      moved: false
    };
    moved.current = false;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = {
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        view
      };
    }
  }
  function move(e) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY
    });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()],
        p = pinch.current;
      const width = clamp(p.view.width * p.distance / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), 150, 1400);
      const height = p.view.height * width / p.view.width;
      setView(bounded({
        x: p.view.x + (p.view.width - width) / 2,
        y: p.view.y + (p.view.height - height) / 2,
        width,
        height
      }));
      moved.current = true;
      return;
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) > 4) {
      d.moved = true;
      moved.current = true;
    }
    if (d.moved) setView(bounded({
      ...d.view,
      x: d.view.x - dx / d.scale,
      y: d.view.y - dy / d.scale
    }));
  }
  function end(e) {
    const wasPinch = pointers.current.size > 1 || !!pinch.current;
    pointers.current.delete(e.pointerId);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    // Pointer capture retargets clicks to the SVG. Hit-test in the same viewBox
    // coordinates instead of relying on the browser's click target.
    if (!moved.current && !wasPinch && e.type !== "pointercancel") {
      const matrix = e.currentTarget.getScreenCTM();
      if (matrix) {
        const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
        const i = photo.words.findIndex(({
          box: [x, y, w, h]
        }) => point.x >= x && point.x <= x + w && point.y >= y && point.y <= y + h);
        if (i >= 0) pick(i);
      }
    }
    drag.current = null;
    pinch.current = null;
  }
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    function wheel(e) {
      e.preventDefault();
      const matrix = el.getScreenCTM();
      const p = matrix ? new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse()) : null;
      zoom(Math.exp(clamp(e.deltaY, -150, 150) * .002), p === null || p === void 0 ? void 0 : p.x, p === null || p === void 0 ? void 0 : p.y);
    }
    el.addEventListener("wheel", wheel, {
      passive: false
    });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoom]);
  if (data && photoTarget(data, entryId).entryId !== entryId) return /*#__PURE__*/_jsx("div", {
    className: "reader-reader reader-original-desk",
    children: /*#__PURE__*/_jsxs("p", {
      className: "scroll-status",
      role: "status",
      children: ["Entry ", entryId, " has no aligned photograph. Opening its full text\u2026"]
    })
  });
  return /*#__PURE__*/_jsxs("div", {
    className: "reader-reader reader-original-desk",
    children: [/*#__PURE__*/_jsxs("header", {
      className: "reader-head",
      children: [/*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsxs("span", {
          className: "small-caps",
          children: [layer.id === "photo" ? "Original photograph" : `${layer.label} · computed`, " \xB7 Jordan Museum"]
        }), /*#__PURE__*/_jsx("h2", {
          children: photo.title
        }), /*#__PURE__*/_jsxs("span", {
          className: "reader-context",
          children: ["Entry ", owner !== null && owner !== void 0 ? owner : "…", " \xB7 ", item.line]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "reader-head-actions",
        children: [/*#__PURE__*/_jsx("button", {
          className: "reader-text-button",
          onClick: onText,
          children: "Full text"
        }), /*#__PURE__*/_jsxs("details", {
          className: "reader-image-tools",
          children: [/*#__PURE__*/_jsxs("summary", {
            children: [/*#__PURE__*/_jsx(SlidersHorizontal, {
              size: 14
            }), "Image tools"]
          }), /*#__PURE__*/_jsxs("div", {
            className: "reader-tools-panel",
            children: [/*#__PURE__*/_jsxs("div", {
              className: "reader-controls",
              "aria-label": "Photograph controls",
              children: [/*#__PURE__*/_jsx("button", {
                onClick: () => zoom(1.3),
                "aria-label": "Zoom out",
                children: /*#__PURE__*/_jsx(Minus, {
                  size: 17
                })
              }), /*#__PURE__*/_jsx("button", {
                onClick: () => zoom(1 / 1.3),
                "aria-label": "Zoom in",
                children: /*#__PURE__*/_jsx(Plus, {
                  size: 17
                })
              }), /*#__PURE__*/_jsx("button", {
                onClick: () => setView(START),
                "aria-label": "Reset photograph view",
                children: /*#__PURE__*/_jsx(RotateCcw, {
                  size: 16
                })
              }), /*#__PURE__*/_jsx("button", {
                onClick: () => focus(),
                "aria-label": "Focus selected word",
                children: /*#__PURE__*/_jsx(Focus, {
                  size: 17
                })
              }), /*#__PURE__*/_jsxs("span", {
                children: [Math.round(START.width / view.width * 100), "%"]
              })]
            }), /*#__PURE__*/_jsxs("label", {
              className: "reader-view-choice",
              children: ["Image version", /*#__PURE__*/_jsx("select", {
                "aria-label": "Image version",
                value: layer.id,
                onChange: e => chooseView(e.target.value),
                children: [...photo.views].sort((a, b) => Number(b.id === "photo") - Number(a.id === "photo")).map(v => /*#__PURE__*/_jsx("option", {
                  value: v.id,
                  children: v.id === "photo" ? "Original photograph" : `${v.label} · computed`
                }, v.id))
              })]
            }), /*#__PURE__*/_jsx("p", {
              className: "reader-view-description",
              children: viewDescriptions[layer.id]
            }), /*#__PURE__*/_jsxs("div", {
              className: "reader-options",
              children: [/*#__PURE__*/_jsxs("label", {
                children: [/*#__PURE__*/_jsx("input", {
                  type: "checkbox",
                  checked: tracing,
                  onChange: e => setTracing(e.target.checked)
                }), "Provisional tracing"]
              }), /*#__PURE__*/_jsxs("label", {
                className: "reader-opacity",
                children: ["Trace opacity", /*#__PURE__*/_jsx("input", {
                  type: "range",
                  min: ".15",
                  max: "1",
                  step: ".05",
                  value: opacity,
                  onChange: e => setOpacity(+e.target.value)
                })]
              })]
            }), /*#__PURE__*/_jsx("button", {
              className: "reader-hold-photo",
              "aria-pressed": original,
              onPointerDown: e => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setOriginal(true);
              },
              onPointerUp: () => setOriginal(false),
              onPointerCancel: () => setOriginal(false),
              onLostPointerCapture: () => setOriginal(false),
              onKeyDown: e => {
                if (e.key === " " || e.key === "Enter") setOriginal(true);
              },
              onKeyUp: () => setOriginal(false),
              onBlur: () => setOriginal(false),
              children: "Hold for original photo"
            }), /*#__PURE__*/_jsx("p", {
              className: "reader-tool-hint",
              children: "Drag to pan \xB7 scroll or pinch to zoom. Use the arrow keys to move between words."
            })]
          })]
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "reader-workspace",
      children: [/*#__PURE__*/_jsxs("section", {
        className: "reader-stage",
        "aria-label": "Photograph with word tracings",
        children: [/*#__PURE__*/_jsxs("svg", {
          ref: svg,
          className: "reader-canvas",
          "data-view": layer.id,
          viewBox: `${view.x} ${view.y} ${view.width} ${view.height}`,
          preserveAspectRatio: "xMidYMid meet",
          "aria-label": `Copper Scroll strip 13, ${layer.label.toLowerCase()} view. Select an outlined word; drag to pan or scroll to zoom.`,
          tabIndex: 0,
          onPointerDown: start,
          onPointerMove: move,
          onPointerUp: end,
          onPointerCancel: end,
          onDoubleClick: () => zoom(.65),
          onKeyDown: e => {
            if (["ArrowRight", "ArrowLeft", "+", "=", "-", "0", " "].includes(e.key)) e.preventDefault();
            if (e.key === "ArrowRight") next(-1);
            if (e.key === "ArrowLeft") next(1);
            if (e.key === "+" || e.key === "=") zoom(.8);
            if (e.key === "-") zoom(1.25);
            if (e.key === "0") setView(START);
            if (e.key === " ") setOriginal(true);
          },
          onKeyUp: e => {
            if (e.key === " ") setOriginal(false);
          },
          onBlur: () => setOriginal(false),
          children: [/*#__PURE__*/_jsx("image", {
            href: `${base}${layer.image}`,
            x: 0,
            y: 0,
            width: photo.width,
            height: photo.height,
            onLoad: () => setImageState("loaded"),
            onError: () => setImageState("failed")
          }, `${layer.id}-${retry}`), original && layer.image !== photo.image && /*#__PURE__*/_jsx("image", {
            href: `${base}${photo.image}`,
            x: 0,
            y: 0,
            width: photo.width,
            height: photo.height
          }), !original && imageState === "loaded" && photo.words.map((w, i) => /*#__PURE__*/_jsxs("g", {
            className: `reader-word ${i === selected ? "selected" : ""}`,
            "data-word-id": w.id,
            children: [/*#__PURE__*/_jsx("rect", {
              x: w.box[0],
              y: w.box[1],
              width: w.box[2],
              height: w.box[3],
              rx: 9,
              className: "reader-hit",
              vectorEffect: "non-scaling-stroke"
            }), i === selected && tracing && /*#__PURE__*/_jsxs("g", {
              className: "reader-trace",
              opacity: opacity,
              pointerEvents: "none",
              children: [w.paths.map((d, j) => /*#__PURE__*/_jsxs("g", {
                children: [/*#__PURE__*/_jsx("path", {
                  d: d,
                  className: "trace-shadow"
                }), /*#__PURE__*/_jsx("path", {
                  d: d,
                  className: "trace-line",
                  pathLength: 1
                })]
              }, `${w.id}-${j}`)), w.inferred.map((d, j) => /*#__PURE__*/_jsxs("g", {
                children: [/*#__PURE__*/_jsx("path", {
                  d: d,
                  className: "trace-shadow trace-inferred"
                }), /*#__PURE__*/_jsx("path", {
                  d: d,
                  className: "trace-line trace-inferred"
                })]
              }, `${w.id}-i${j}`))]
            })]
          }, w.id))]
        }), imageState === "loading" && /*#__PURE__*/_jsxs("div", {
          className: "reader-loading",
          role: "status",
          children: ["Loading the ", layer.id === "photo" ? "photograph" : `${layer.label.toLowerCase()} image`, "\u2026"]
        }), imageState === "failed" && /*#__PURE__*/_jsxs("div", {
          className: "reader-loading",
          role: "alert",
          children: ["The image could not load.", /*#__PURE__*/_jsx("button", {
            onClick: () => {
              setImageState("loading");
              setRetry(v => v + 1);
            },
            children: "Retry"
          })]
        })]
      }), /*#__PURE__*/_jsxs("aside", {
        className: "reader-reading",
        "aria-label": "Selected word interpretation",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "reader-word-nav",
          children: [/*#__PURE__*/_jsx("button", {
            onClick: () => next(-1),
            "aria-label": "Previous mapped word",
            children: /*#__PURE__*/_jsx(ChevronLeft, {
              size: 16
            })
          }), /*#__PURE__*/_jsx("select", {
            "aria-label": "Choose a mapped word",
            value: selected,
            onChange: e => pick(+e.target.value, true),
            children: photo.words.map((w, i) => {
              var _lineWords$w$line;
              return /*#__PURE__*/_jsxs("option", {
                value: i,
                children: [(_lineWords$w$line = lineWords[w.line]) !== null && _lineWords$w$line !== void 0 && _lineWords$w$line[w.word] ? plain(lineWords[w.line][w.word]) : "…", " \xB7 ", w.line]
              }, w.id);
            })
          }), /*#__PURE__*/_jsx("button", {
            onClick: () => next(1),
            "aria-label": "Next mapped word",
            children: /*#__PURE__*/_jsx(ChevronRight, {
              size: 16
            })
          })]
        }), failed ? /*#__PURE__*/_jsx("p", {
          children: "The text could not load. Reload to retry."
        }) : !data || !word || !line ? /*#__PURE__*/_jsx("p", {
          role: "status",
          children: "Loading the reading\u2026"
        }) : /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsx("div", {
            className: "reader-modern",
            lang: "he",
            dir: "rtl",
            children: /*#__PURE__*/_jsx(Segments, {
              w: word
            })
          }), /*#__PURE__*/_jsx("p", {
            className: "reader-gloss",
            children: ((_word$m = word.m) === null || _word$m === void 0 ? void 0 : _word$m.map(m => data.gloss[m[1]]).filter(Boolean).join(" · ")) || plain(word)
          }), /*#__PURE__*/_jsxs("div", {
            className: "reader-line-context",
            children: [/*#__PURE__*/_jsx("span", {
              className: "reader-label",
              children: item.line
            }), /*#__PURE__*/_jsx("p", {
              className: "reader-line-he",
              dir: "rtl",
              lang: "he",
              children: line.w.map((w, i) => {
                var _w$n;
                return /*#__PURE__*/_jsxs("span", {
                  className: i === item.word ? "active" : "",
                  children: [(_w$n = w.n) !== null && _w$n !== void 0 ? _w$n : plain(w), " "]
                }, i);
              })
            }), /*#__PURE__*/_jsx("p", {
              className: "reader-translation",
              children: line.tr.map(s => typeof s === "string" ? s : s[0]).join("")
            })]
          }), owner && ["31", "49"].includes(owner) && /*#__PURE__*/_jsxs("details", {
            className: "reader-disclosure",
            children: [/*#__PURE__*/_jsx("summary", {
              children: "Compare readings"
            }), /*#__PURE__*/_jsx(ReaderBranches, {
              entryId: owner
            })]
          }, owner), /*#__PURE__*/_jsxs("details", {
            className: "reader-disclosure",
            children: [/*#__PURE__*/_jsx("summary", {
              children: "Lettering & tracing"
            }), /*#__PURE__*/_jsx("p", {
              className: "reader-provisional",
              children: "Provisional tracing"
            }), /*#__PURE__*/_jsxs("p", {
              className: "reader-legend",
              children: [/*#__PURE__*/_jsx("span", {
                className: "legend-solid"
              }), "visible groove ", /*#__PURE__*/_jsx("span", {
                className: "legend-dashed"
              }), "radiograph-supported"]
            }), /*#__PURE__*/_jsx("p", {
              className: "reader-note",
              children: item.note
            }), /*#__PURE__*/_jsx(ReadingCard, {
              data: data,
              line: line,
              sel: {
                line: item.line,
                word: item.word
              },
              notesFor: notesFor,
              lineWords: lineWords,
              onClose: () => {}
            })]
          })]
        })]
      })]
    }), /*#__PURE__*/_jsxs("footer", {
      className: "reader-credit",
      children: [/*#__PURE__*/_jsxs("p", {
        children: [/*#__PURE__*/_jsx("a", {
          href: photo.source,
          target: "_blank",
          rel: "noreferrer",
          children: photo.author
        }), ", 2020 \xB7 ", /*#__PURE__*/_jsx("a", {
          href: photo.licenseUrl,
          target: "_blank",
          rel: "noreferrer",
          children: photo.license
        })]
      }), /*#__PURE__*/_jsxs("details", {
        className: "reader-source-details",
        children: [/*#__PURE__*/_jsx("summary", {
          children: "Sources & coverage"
        }), /*#__PURE__*/_jsxs("div", {
          className: "reader-source-content",
          children: [/*#__PURE__*/_jsxs("p", {
            children: [/*#__PURE__*/_jsx("strong", {
              children: layer.id === "photo" ? "Original photograph." : "Computed photograph transform."
            }), " ", viewDescriptions[layer.id], " Eight mapped words in VII 7\u201311; the rest of the surface is unaligned. Solid strokes follow grooves visible in the photograph; dashed strokes are supported by the separately published radiograph."]
          }), /*#__PURE__*/_jsx("p", {
            children: "The Grooves and Relief images and the tracings are derived from the photograph and use the same licence."
          }), /*#__PURE__*/_jsxs("p", {
            children: [photo.alignmentReference, " A facsimile photographs a copy; it is not the original metal. Grooves and Relief are computed transforms of the museum photograph, not X-rays or infrared images. ", photo.imageProcessing]
          }), /*#__PURE__*/_jsx("p", {
            children: "Hebrew: Abegg / ETCBC, CC BY-NC 4.0. Translation and edition summaries: this project. Tracings are provisional, not a diplomatic transcription."
          })]
        })]
      })]
    })]
  });
}

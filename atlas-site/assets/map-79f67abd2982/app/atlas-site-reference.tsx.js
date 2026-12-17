"use client";

var _import$meta$env$BASE, _import$meta$env;
import { useEffect, useRef, useState } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js';
import { ExternalLink, Minus, Plus, RotateCcw, X } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/icons.js';
import SiloamComparison from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-siloam-comparison.tsx.js";
import { useSiloamNavigation } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-siloam-navigation.tsx.js";
import LibraryReferences from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-library-references.tsx.js';
import { plansForPlace } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-explorer-model.ts.js';
import EntryText from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-text.tsx.js';

import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : '/';
const fit = {
  x: 0,
  y: 0,
  zoom: 1
};
const clamp = n => Math.max(1, Math.min(32, n));
function Passage({
  entryId,
  onRead
}) {
  const [open, setOpen] = useState(false);
  return /*#__PURE__*/_jsxs("details", {
    className: "reference-passage",
    onToggle: event => setOpen(event.currentTarget.open),
    children: [/*#__PURE__*/_jsxs("summary", {
      children: ["Scroll passage \xB7 Entry ", entryId]
    }), open && /*#__PURE__*/_jsx(EntryText, {
      entryId: entryId,
      onOpenScroll: () => onRead(entryId)
    })]
  });
}
function FeatureNote({
  feature,
  onRead
}) {
  return /*#__PURE__*/_jsxs("article", {
    className: "reference-feature-note",
    "aria-label": `Details: ${feature.label}`,
    children: [/*#__PURE__*/_jsx("span", {
      className: "reference-kind",
      children: feature.kind
    }), /*#__PURE__*/_jsx("h3", {
      children: feature.label
    }), /*#__PURE__*/_jsx("p", {
      children: feature.description
    }), /*#__PURE__*/_jsxs("details", {
      children: [/*#__PURE__*/_jsx("summary", {
        children: "Interpretation & sources"
      }), /*#__PURE__*/_jsx("p", {
        children: feature.limit
      }), /*#__PURE__*/_jsx("ul", {
        children: feature.sources.map(source => /*#__PURE__*/_jsx("li", {
          children: source
        }, source))
      }), /*#__PURE__*/_jsxs("a", {
        href: feature.sourceUrl,
        target: "_blank",
        rel: "noreferrer",
        children: ["Original evidence record ", /*#__PURE__*/_jsx(ExternalLink, {
          size: 12
        })]
      })]
    }), feature.entryIds.map(entryId => /*#__PURE__*/_jsx(Passage, {
      entryId: entryId,
      onRead: onRead
    }, entryId))]
  });
}

// Source information belongs to the atlas panel. This component has no route,
// viewer switch, independent model canvas or mobile inspector drawer.
export default function SiteReference(p) {
  var _place$id, _place$shortName, _plan$shapes, _plan$annotations;
  const siloam = useSiloamNavigation();
  const {
      plan,
      place,
      featureId
    } = p,
    feature = plan.features.find(f => f.id === featureId);
  function selectFeature(id) {
    if (siloam !== null && siloam !== void 0 && siloam.reading && (id === "L102" || id === "L103")) siloam.inspect(id === "L102" ? "receiver" : "conduit");else p.onFeature(id);
  }
  const stage = useRef(null),
    svg = useRef(null),
    note = useRef(null);
  const [camera, setCamera] = useState(p.viewport),
    [imageError, setImageError] = useState(false),
    [size, setSize] = useState({
      width: 500,
      height: 320
    });
  const current = useRef(camera);
  current.current = camera;
  const drag = useRef(null);
  const lastFeature = useRef(null);
  const {
      width,
      height
    } = plan,
    alternatives = plansForPlace((_place$id = place === null || place === void 0 ? void 0 : place.id) !== null && _place$id !== void 0 ? _place$id : null),
    fitScale = Math.max(.01, Math.min(size.width / width, size.height / height));
  function update(value) {
    const next = {
      ...value,
      zoom: clamp(value.zoom)
    };
    current.current = next;
    setCamera(next);
    p.onViewport(next);
  }
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([r]) => setSize({
      width: r.contentRect.width,
      height: r.contentRect.height
    }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    current.current = p.viewport;
    setCamera(p.viewport);
  }, [p.viewport, p.restoreNonce]);
  useEffect(() => {
    setImageError(false);
    lastFeature.current = null;
  }, [plan.id]);
  useEffect(() => {
    var _note$current;
    if (!feature || feature.id === lastFeature.current) return;
    lastFeature.current = feature.id;
    update({
      zoom: Math.max(current.current.zoom, 2.4),
      x: width / 2 - feature.x,
      y: height / 2 - feature.y
    });
    if (!(siloam !== null && siloam !== void 0 && siloam.reading)) (_note$current = note.current) === null || _note$current === void 0 || _note$current.scrollIntoView({
      block: 'nearest',
      behavior: 'instant'
    });
  }, [featureId, plan.id, p.restoreNonce]);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const stop = event => event.preventDefault();
    element.addEventListener('wheel', stop, {
      passive: false
    });
    return () => element.removeEventListener('wheel', stop);
  }, []);
  function zoom(factor) {
    update({
      ...current.current,
      zoom: current.current.zoom * factor
    });
  }
  function local(clientX, clientY) {
    var _svg$current;
    const rect = (_svg$current = svg.current) === null || _svg$current === void 0 ? void 0 : _svg$current.getBoundingClientRect();
    if (!rect) return {
      x: 0,
      y: 0
    };
    const scale = Math.min(rect.width / width, rect.height / height);
    return {
      x: (clientX - rect.left) / scale,
      y: (clientY - rect.top) / scale
    };
  }
  function release(event) {
    const d = drag.current;
    if (!d) return;
    d.pointers.delete(event.pointerId);
    if (!d.pointers.size) drag.current = null;else {
      const point = [...d.pointers.values()][0];
      drag.current = {
        ...d,
        origin: current.current,
        start: point,
        distance: 0
      };
    }
  }
  return /*#__PURE__*/_jsxs("section", {
    className: "site-reference",
    "aria-label": `${(_place$shortName = place === null || place === void 0 ? void 0 : place.shortName) !== null && _place$shortName !== void 0 ? _place$shortName : plan.label} plan and features`,
    children: [plan.id === "siloam-receiver" && /*#__PURE__*/_jsx(SiloamComparison, {}), alternatives.length > 1 && /*#__PURE__*/_jsx("div", {
      className: "reference-plan-heading",
      children: /*#__PURE__*/_jsxs("label", {
        children: ["Source plan", /*#__PURE__*/_jsx("select", {
          "aria-label": "Source plan",
          value: plan.id,
          onChange: event => p.onPlan(event.target.value),
          children: alternatives.map(item => /*#__PURE__*/_jsx("option", {
            value: item.id,
            children: item.label
          }, item.id))
        })]
      })
    }), (place === null || place === void 0 ? void 0 : place.lat) == null && /*#__PURE__*/_jsx("p", {
      className: "reference-location-note",
      children: "Location not established. Explore the published plan here; no map position is assigned."
    }), /*#__PURE__*/_jsxs("div", {
      ref: stage,
      className: "site-stage",
      tabIndex: 0,
      role: "region",
      "aria-label": "Interactive site plan: drag to pan, plus or minus to zoom",
      "data-zoom": camera.zoom.toFixed(3),
      "data-pan": `${camera.x.toFixed(2)},${camera.y.toFixed(2)}`,
      onKeyDown: event => {
        if (event.target !== event.currentTarget) return;
        const moves = {
          ArrowLeft: [30, 0],
          ArrowRight: [-30, 0],
          ArrowUp: [0, 30],
          ArrowDown: [0, -30]
        };
        if (moves[event.key]) {
          event.preventDefault();
          update({
            ...camera,
            x: camera.x + moves[event.key][0] / camera.zoom,
            y: camera.y + moves[event.key][1] / camera.zoom
          });
        } else if (['+', '='].includes(event.key)) {
          event.preventDefault();
          zoom(1.25);
        } else if (event.key === '-') {
          event.preventDefault();
          zoom(.8);
        }
      },
      onWheel: event => zoom(event.deltaY < 0 ? 1.1 : .9),
      onPointerDown: event => {
        if (event.target.closest('button,[role=button]')) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const point = local(event.clientX, event.clientY);
        if (!drag.current) drag.current = {
          pointers: new Map(),
          origin: current.current,
          start: point,
          distance: 0
        };
        drag.current.pointers.set(event.pointerId, point);
        if (drag.current.pointers.size === 2) {
          const [a, b] = [...drag.current.pointers.values()];
          drag.current.distance = Math.hypot(a.x - b.x, a.y - b.y);
          drag.current.origin = current.current;
        }
      },
      onPointerMove: event => {
        const d = drag.current;
        if (!(d !== null && d !== void 0 && d.pointers.has(event.pointerId))) return;
        const point = local(event.clientX, event.clientY);
        d.pointers.set(event.pointerId, point);
        if (d.pointers.size === 2) {
          const [a, b] = [...d.pointers.values()];
          update({
            ...d.origin,
            zoom: d.origin.zoom * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, d.distance)
          });
        } else update({
          ...d.origin,
          x: d.origin.x + (point.x - d.start.x) / d.origin.zoom,
          y: d.origin.y + (point.y - d.start.y) / d.origin.zoom
        });
      },
      onPointerUp: release,
      onPointerCancel: release,
      children: [/*#__PURE__*/_jsxs("svg", {
        ref: svg,
        viewBox: `0 0 ${width} ${height}`,
        "aria-label": plan.label,
        children: [/*#__PURE__*/_jsxs("defs", {
          children: [/*#__PURE__*/_jsx("marker", {
            id: "source-north",
            markerWidth: "8",
            markerHeight: "8",
            refX: "7",
            refY: "4",
            orient: "auto",
            children: /*#__PURE__*/_jsx("path", {
              d: "M0 0 L8 4 L0 8Z",
              fill: "#526349"
            })
          }), /*#__PURE__*/_jsx("pattern", {
            id: "site-grid",
            width: "30",
            height: "30",
            patternUnits: "userSpaceOnUse",
            children: /*#__PURE__*/_jsx("path", {
              d: "M30 0H0V30",
              fill: "none",
              stroke: "#b6b697",
              strokeOpacity: ".18"
            })
          })]
        }), /*#__PURE__*/_jsx("rect", {
          width: width,
          height: height,
          fill: plan.image ? '#fff' : '#e8dec2'
        }), /*#__PURE__*/_jsxs("g", {
          transform: `translate(${width / 2} ${height / 2}) scale(${camera.zoom}) translate(${-width / 2 + camera.x} ${-height / 2 + camera.y})`,
          children: [plan.image ? /*#__PURE__*/_jsx("image", {
            href: `${base}${plan.image}`,
            width: width,
            height: height,
            onError: () => setImageError(true)
          }) : /*#__PURE__*/_jsxs(_Fragment, {
            children: [/*#__PURE__*/_jsx("rect", {
              width: width,
              height: height,
              fill: "url(#site-grid)"
            }), /*#__PURE__*/_jsx("g", {
              transform: plan.transform,
              children: (_plan$shapes = plan.shapes) === null || _plan$shapes === void 0 ? void 0 : _plan$shapes.map((shape, i) => /*#__PURE__*/_jsx("path", {
                d: shape.d,
                className: `site-shape site-shape-${shape.kind}`,
                vectorEffect: "non-scaling-stroke"
              }, i))
            })]
          }), /*#__PURE__*/_jsxs("g", {
            className: "site-plan-annotations",
            "aria-hidden": "true",
            children: [(_plan$annotations = plan.annotations) === null || _plan$annotations === void 0 ? void 0 : _plan$annotations.map((a, i) => /*#__PURE__*/_jsx("text", {
              x: a.x,
              y: a.y,
              children: a.text
            }, i)), plan.north && /*#__PURE__*/_jsxs("g", {
              children: [/*#__PURE__*/_jsx("path", {
                d: `M${plan.north.x} ${plan.north.y} l${plan.north.dx} ${plan.north.dy}`,
                markerEnd: "url(#source-north)"
              }), /*#__PURE__*/_jsx("text", {
                x: plan.north.x + plan.north.dx + 8,
                y: plan.north.y + plan.north.dy,
                children: "N"
              })]
            }), plan.scale && /*#__PURE__*/_jsxs("g", {
              children: [/*#__PURE__*/_jsx("path", {
                d: `M${plan.scale.x} ${plan.scale.y - 5} v10 m0 -5 h${plan.scale.length} m0 -5 v10`
              }), /*#__PURE__*/_jsx("text", {
                x: plan.scale.x,
                y: plan.scale.y + 25,
                children: plan.scale.label
              })]
            })]
          }), plan.features.map((f, i) => /*#__PURE__*/_jsxs("g", {
            role: "button",
            tabIndex: 0,
            "aria-label": `Inspect ${f.label}`,
            "aria-pressed": f.id === featureId,
            className: `site-object ${f.id === featureId ? 'active' : ''}`,
            onClick: () => selectFeature(f.id),
            onKeyDown: event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                selectFeature(f.id);
              }
            },
            children: [/*#__PURE__*/_jsx("title", {
              children: f.label
            }), /*#__PURE__*/_jsx("circle", {
              className: "site-touch-target",
              cx: f.x,
              cy: f.y,
              r: 22 / (camera.zoom * fitScale)
            }), f.path && /*#__PURE__*/_jsx("path", {
              d: f.path,
              className: "site-feature-outline",
              vectorEffect: "non-scaling-stroke"
            }), /*#__PURE__*/_jsx("circle", {
              cx: f.x,
              cy: f.y,
              r: 15 / (camera.zoom * fitScale),
              className: "site-object-halo"
            }), /*#__PURE__*/_jsx("circle", {
              cx: f.x,
              cy: f.y,
              r: 9 / (camera.zoom * fitScale),
              className: "site-object-dot"
            }), /*#__PURE__*/_jsx("text", {
              x: f.x,
              y: f.y + 3.5 / (camera.zoom * fitScale),
              fontSize: 10 / (camera.zoom * fitScale),
              textAnchor: "middle",
              children: i + 1
            }), (f.id === featureId || camera.zoom > 3.5) && /*#__PURE__*/_jsx("text", {
              className: "site-object-label",
              x: f.x + 16 / (camera.zoom * fitScale),
              y: f.y + 4 / (camera.zoom * fitScale),
              fontSize: 11 / (camera.zoom * fitScale),
              children: size.width < 500 ? f.label.slice(0, 24) + (f.label.length > 24 ? '…' : '') : f.label
            })]
          }, f.id))]
        })]
      }), imageError && /*#__PURE__*/_jsxs("p", {
        className: "reference-image-error",
        children: ["The source image could not load. ", /*#__PURE__*/_jsx("a", {
          href: `${base}${plan.image}`,
          target: "_blank",
          rel: "noreferrer",
          children: "Open the original figure"
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "site-zoom-controls",
        children: [/*#__PURE__*/_jsx("button", {
          "aria-label": "Zoom in site view",
          onClick: () => zoom(1.3),
          disabled: camera.zoom >= 32,
          children: /*#__PURE__*/_jsx(Plus, {
            size: 18
          })
        }), /*#__PURE__*/_jsx("button", {
          "aria-label": "Zoom out site view",
          onClick: () => zoom(1 / 1.3),
          disabled: camera.zoom <= 1,
          children: /*#__PURE__*/_jsx(Minus, {
            size: 18
          })
        }), /*#__PURE__*/_jsx("button", {
          "aria-label": "Fit site view",
          onClick: () => update(fit),
          children: /*#__PURE__*/_jsx(RotateCcw, {
            size: 16
          })
        })]
      })]
    }), /*#__PURE__*/_jsxs("footer", {
      className: "reference-plan-source",
      children: [/*#__PURE__*/_jsx("strong", {
        children: plan.source
      }), /*#__PURE__*/_jsxs("p", {
        children: [plan.credit, " ", plan.sourceUrl && /*#__PURE__*/_jsx("a", {
          href: plan.sourceUrl,
          target: "_blank",
          rel: "noreferrer",
          children: "Original source"
        }), " ", plan.licenseUrl && /*#__PURE__*/_jsx("a", {
          href: plan.licenseUrl,
          target: "_blank",
          rel: "noreferrer",
          children: "Licence"
        })]
      }), /*#__PURE__*/_jsx(LibraryReferences, {
        planIds: [plan.id],
        compact: true
      }), /*#__PURE__*/_jsxs("details", {
        children: [/*#__PURE__*/_jsx("summary", {
          children: "Alignment & scale"
        }), /*#__PURE__*/_jsx("p", {
          children: plan.limit
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "reference-features",
      "aria-label": "Structure details",
      children: [/*#__PURE__*/_jsx("h3", {
        children: "Site features"
      }), /*#__PURE__*/_jsx("div", {
        className: "site-feature-list",
        "aria-label": "Site structures",
        children: plan.features.map((f, i) => /*#__PURE__*/_jsxs("button", {
          "aria-pressed": featureId === f.id,
          onClick: () => selectFeature(f.id),
          children: [/*#__PURE__*/_jsx("span", {
            children: i + 1
          }), /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("strong", {
              children: f.label
            }), /*#__PURE__*/_jsx("small", {
              children: f.kind
            })]
          })]
        }, f.id))
      }), feature && /*#__PURE__*/_jsxs("div", {
        ref: note,
        children: [/*#__PURE__*/_jsxs("button", {
          className: "reference-clear-feature",
          onClick: () => {
            lastFeature.current = null;
            p.onFeature(null);
          },
          children: [/*#__PURE__*/_jsx(X, {
            size: 13
          }), "All features"]
        }), /*#__PURE__*/_jsx(FeatureNote, {
          feature: feature,
          onRead: p.onRead
        }, feature.id)]
      })]
    })]
  });
}

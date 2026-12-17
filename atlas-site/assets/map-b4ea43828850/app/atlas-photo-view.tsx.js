"use client";

import { useEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { createPortal } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-dom.js";
import { X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import { DEFAULT_EYE_HEIGHT, photoFrame, viewpointEye, viewpointJson, viewpointStatus } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-photo-viewpoints.ts.js";


// licenseUrl is null for the project owner's own photographs: shown with his permission, no open licence.
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
const today = () => new Date().toISOString().slice(0, 10);
const norm = deg => (deg % 360 + 360) % 360;

// A new viewpoint from the walker's present camera, for a photo that has none yet.
function cameraViewpoint(planId, walker, runtime, el) {
  var _camera$eye, _runtime$groundAt, _camera$bearing, _camera$pitch;
  const camera = walker === null || walker === void 0 ? void 0 : walker.camera(),
    eye = (_camera$eye = camera === null || camera === void 0 ? void 0 : camera.eye) !== null && _camera$eye !== void 0 ? _camera$eye : [0, DEFAULT_EYE_HEIGHT, 0],
    ground = (_runtime$groundAt = runtime === null || runtime === void 0 ? void 0 : runtime.groundAt(eye[0], eye[2])) !== null && _runtime$groundAt !== void 0 ? _runtime$groundAt : null;
  const canvasAspect = el ? el.clientWidth / Math.max(el.clientHeight, 1) : 1.5;
  const hfov = camera ? 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * canvasAspect) * 180 / Math.PI : 60;
  return {
    plan: planId,
    position: [eye[0], eye[2]],
    ...(ground == null ? {
      y: eye[1]
    } : {
      eyeHeight: eye[1] - ground
    }),
    bearing: norm((_camera$bearing = camera === null || camera === void 0 ? void 0 : camera.bearing) !== null && _camera$bearing !== void 0 ? _camera$bearing : 0),
    pitch: (_camera$pitch = camera === null || camera === void 0 ? void 0 : camera.pitch) !== null && _camera$pitch !== void 0 ? _camera$pitch : 0,
    hfov: Math.min(120, hfov),
    status: "aligned by eye",
    uncertainty: {},
    note: "",
    alignedBy: "",
    date: today()
  };
}

// A photo shown from where it was taken: the walker stands at the viewpoint, the camera takes the photo's
// bearing, pitch and field of view, and the photo is drawn over the canvas at the scale that matches the
// camera, with an opacity slider between model and photo. Walking is paused; Esc or × returns to walking.
// The editor section lets the people who set viewpoints move the camera and copy it as viewpoint JSON for
// atlas-photo-viewpoints.json. Nothing is saved by the page.
export default function PhotoView({
  photo,
  start,
  edit = false,
  planId,
  walker,
  site,
  container,
  onExit
}) {
  var _import$meta$env$BASE, _import$meta$env, _viewpoint$uncertaint, _viewpoint$eyeHeight, _viewpoint$roll;
  const host = container();
  const [viewpoint, setViewpoint] = useState(() => start !== null && start !== void 0 ? start : cameraViewpoint(planId, walker(), site(), container()));
  const [edited, setEdited] = useState(false);
  const [opacity, setOpacity] = useState(.5);
  const [editing, setEditing] = useState(edit || !start);
  const [json, setJson] = useState("");
  const [copyState, setCopyState] = useState("");
  const [size, setSize] = useState(() => {
    var _host$clientWidth, _host$clientHeight;
    return {
      width: (_host$clientWidth = host === null || host === void 0 ? void 0 : host.clientWidth) !== null && _host$clientWidth !== void 0 ? _host$clientWidth : 1,
      height: (_host$clientHeight = host === null || host === void 0 ? void 0 : host.clientHeight) !== null && _host$clientHeight !== void 0 ? _host$clientHeight : 1
    };
  });
  const [aspect, setAspect] = useState(photo.width && photo.height ? photo.width / photo.height : 1.5);
  const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";
  // The latest values for listeners and effects that must not re-run on every render of the map.
  const latest = useRef({
    viewpoint,
    onExit,
    walker,
    site
  });
  useEffect(() => {
    latest.current = {
      viewpoint,
      onExit,
      walker,
      site
    };
  });

  // Keep the overlay's size; the camera's field of view follows it.
  useEffect(() => {
    if (!host || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setSize({
      width: entry.contentRect.width,
      height: entry.contentRect.height
    }));
    observer.observe(host);
    return () => observer.disconnect();
  }, [host]);
  const frame = photoFrame(viewpoint.hfov, aspect, size.width, size.height);
  // Set the camera at the viewpoint; release it when the view closes.
  useEffect(() => {
    var _latest$current$walke;
    const runtime = latest.current.site(),
      eye = viewpointEye(viewpoint, (x, z) => {
        var _runtime$groundAt2;
        return (_runtime$groundAt2 = runtime === null || runtime === void 0 ? void 0 : runtime.groundAt(x, z)) !== null && _runtime$groundAt2 !== void 0 ? _runtime$groundAt2 : null;
      });
    (_latest$current$walke = latest.current.walker()) === null || _latest$current$walke === void 0 || _latest$current$walke.setView({
      eye,
      bearing: viewpoint.bearing,
      pitch: viewpoint.pitch,
      fov: frame.vfov
    });
  }, [viewpoint, frame.vfov]);
  useEffect(() => () => {
    var _latest$current$walke2;
    return (_latest$current$walke2 = latest.current.walker()) === null || _latest$current$walke2 === void 0 ? void 0 : _latest$current$walke2.setView(null);
  }, []);
  // Esc leaves the photo view (and not the walk). Another tool may take Esc first (the measuring tool).
  useEffect(() => {
    const escape = e => {
      if (e.key !== "Escape" || document.pointerLockElement) return;
      e.stopPropagation();
      e.preventDefault();
      latest.current.onExit();
    };
    document.addEventListener("keydown", escape, true);
    return () => document.removeEventListener("keydown", escape, true);
  }, []);
  function update(change) {
    setViewpoint(v => ({
      ...v,
      ...change
    }));
    setEdited(true);
    setJson("");
    setCopyState("");
  }
  // Editor keys: move, turn, tilt, zoom, roll and raise the camera in fine steps (Shift for coarse ones).
  useEffect(() => {
    if (!editing) return;
    const key = e => {
      var _v$roll, _v$roll2;
      if (e.target.closest("input,select,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase(),
        big = e.shiftKey ? 10 : 1,
        v = latest.current.viewpoint,
        a = v.bearing * Math.PI / 180;
      const move = (forward, right) => {
        const d = .1 * big;
        return {
          position: [v.position[0] + (Math.sin(a) * forward + Math.cos(a) * right) * d, v.position[1] + (-Math.cos(a) * forward + Math.sin(a) * right) * d]
        };
      };
      const raise = d => {
        var _v$eyeHeight;
        return v.y != null ? {
          y: v.y + d
        } : {
          eyeHeight: ((_v$eyeHeight = v.eyeHeight) !== null && _v$eyeHeight !== void 0 ? _v$eyeHeight : DEFAULT_EYE_HEIGHT) + d
        };
      };
      const change = k === "w" || k === "arrowup" ? move(1, 0) : k === "s" || k === "arrowdown" ? move(-1, 0) : k === "a" || k === "arrowleft" ? move(0, -1) : k === "d" || k === "arrowright" ? move(0, 1) : k === "q" ? {
        bearing: norm(v.bearing - .1 * big)
      } : k === "e" ? {
        bearing: norm(v.bearing + .1 * big)
      } : k === "r" ? {
        pitch: v.pitch + .1 * big
      } : k === "f" ? {
        pitch: v.pitch - .1 * big
      } : k === "z" ? {
        hfov: Math.max(5, v.hfov - .1 * big)
      } : k === "x" ? {
        hfov: Math.min(150, v.hfov + .1 * big)
      } : k === "[" || k === "{" ? {
        roll: ((_v$roll = v.roll) !== null && _v$roll !== void 0 ? _v$roll : 0) - .1 * big
      } : k === "]" || k === "}" ? {
        roll: ((_v$roll2 = v.roll) !== null && _v$roll2 !== void 0 ? _v$roll2 : 0) + .1 * big
      } : k === "t" || k === "pageup" ? raise(.05 * big) : k === "g" || k === "pagedown" ? raise(-.05 * big) : null;
      if (!change) return;
      e.preventDefault();
      e.stopPropagation();
      update(change);
    };
    document.addEventListener("keydown", key, true);
    return () => document.removeEventListener("keydown", key, true);
  }, [editing]);
  // Editor drag: turn and tilt the camera so the model follows the pointer; the wheel changes the field of view.
  const drag = useRef(null);
  function dragMove(e) {
    if (!drag.current) return;
    const perPixel = viewpoint.hfov / frame.width,
      dx = e.clientX - drag.current.x,
      dy = e.clientY - drag.current.y;
    drag.current = {
      x: e.clientX,
      y: e.clientY
    };
    update({
      bearing: norm(viewpoint.bearing - dx * perPixel),
      pitch: viewpoint.pitch + dy * perPixel
    });
  }
  async function copy() {
    const text = viewpointJson(photo.key, {
      ...viewpoint,
      status: "aligned by eye",
      date: edited ? today() : viewpoint.date
    });
    setJson(text);
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("Copied. Paste it into app/atlas-photo-viewpoints.json under \"viewpoints\".");
    } catch {
      setCopyState("The browser did not allow copying: select the text below and copy it.");
    }
  }
  const number = (label, value, step, set, unit) => /*#__PURE__*/_jsxs("label", {
    children: [label, /*#__PURE__*/_jsx("input", {
      type: "number",
      "aria-label": label,
      step: step,
      value: value == null ? "" : Number(value.toFixed(3)),
      onChange: e => {
        const n = e.currentTarget.valueAsNumber;
        if (Number.isFinite(n)) set(n);
      }
    }), /*#__PURE__*/_jsx("span", {
      children: unit
    })]
  });
  const absolute = viewpoint.y != null,
    u = (_viewpoint$uncertaint = viewpoint.uncertainty) !== null && _viewpoint$uncertaint !== void 0 ? _viewpoint$uncertaint : {};
  const overlay = host ? createPortal(/*#__PURE__*/_jsx("div", {
    className: "photo-view-overlay",
    "data-editing": editing,
    onPointerDown: e => {
      if (!editing) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = {
        x: e.clientX,
        y: e.clientY
      };
    },
    onPointerMove: dragMove,
    onPointerUp: () => {
      drag.current = null;
    },
    onPointerCancel: () => {
      drag.current = null;
    },
    onWheel: e => {
      if (editing) update({
        hfov: Math.min(150, Math.max(5, viewpoint.hfov * (e.deltaY > 0 ? 1.01 : 1 / 1.01)))
      });
    },
    children: /*#__PURE__*/_jsx("img", {
      src: `${base}${photo.src}`,
      alt: photo.caption,
      draggable: false,
      onLoad: e => {
        const i = e.currentTarget;
        if (i.naturalWidth && i.naturalHeight) setAspect(i.naturalWidth / i.naturalHeight);
      },
      style: {
        left: frame.left,
        top: frame.top,
        width: frame.width,
        height: frame.height,
        opacity,
        transform: viewpoint.roll ? `rotate(${viewpoint.roll}deg)` : undefined
      },
      "data-frame": [frame.left, frame.top, frame.width, frame.height].map(n => n.toFixed(1)).join(",")
    })
  }), host) : null;
  return /*#__PURE__*/_jsxs(_Fragment, {
    children: [overlay, /*#__PURE__*/_jsxs("aside", {
      className: "photo-view-panel",
      "aria-label": "Photo viewpoint",
      "data-photo": photo.key,
      children: [/*#__PURE__*/_jsxs("header", {
        children: [/*#__PURE__*/_jsx("strong", {
          children: "View from the photo"
        }), /*#__PURE__*/_jsx("button", {
          onMouseDown: e => e.preventDefault(),
          onClick: onExit,
          "aria-label": "Leave the photo viewpoint",
          children: /*#__PURE__*/_jsx(X, {
            size: 15
          })
        })]
      }), /*#__PURE__*/_jsx("p", {
        className: "photo-view-title",
        children: photo.title
      }), /*#__PURE__*/_jsx("p", {
        className: "photo-view-status",
        role: "status",
        children: start && !edited ? viewpointStatus(viewpoint) : start ? "Viewpoint changed here and not saved." : "No viewpoint is recorded for this photo. The view starts from the walker’s camera."
      }), start && !edited && viewpoint.note && /*#__PURE__*/_jsx("p", {
        className: "photo-view-note",
        children: viewpoint.note
      }), /*#__PURE__*/_jsxs("label", {
        className: "photo-view-opacity",
        children: [/*#__PURE__*/_jsx("span", {
          children: "Model"
        }), /*#__PURE__*/_jsx("input", {
          type: "range",
          min: 0,
          max: 1,
          step: .05,
          value: opacity,
          "aria-label": "Photo opacity: 0 shows the model only, 1 the photo only",
          onChange: e => setOpacity(e.currentTarget.valueAsNumber),
          onPointerUp: e => e.currentTarget.blur()
        }), /*#__PURE__*/_jsx("span", {
          children: "Photo"
        })]
      }), /*#__PURE__*/_jsxs("p", {
        className: "photo-view-credit",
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
      }), /*#__PURE__*/_jsxs("p", {
        className: "photo-view-limit",
        children: [(start === null || start === void 0 ? void 0 : start.status) === "from EXIF/GPS" ? "The camera position comes from the photo’s record; the model is not surveyed." : "The camera was placed by eye, not measured: an inference that carries the model’s own errors.", " Walking is paused; Esc or \xD7 returns to walking."]
      }), /*#__PURE__*/_jsx("button", {
        className: "photo-view-edit-toggle",
        "aria-pressed": editing,
        onMouseDown: e => e.preventDefault(),
        onClick: () => setEditing(v => !v),
        children: editing ? "Close the viewpoint editor" : "Adjust viewpoint (for editors)"
      }), editing && /*#__PURE__*/_jsxs("div", {
        className: "photo-view-editor",
        "aria-label": "Viewpoint editor",
        children: [/*#__PURE__*/_jsx("small", {
          children: "Drag the photo to turn and tilt, wheel to zoom. Keys: W A S D move 0.1 m \xB7 Q E turn \xB7 R F tilt \xB7 Z X field of view \xB7 [ ] roll \xB7 T G height; Shift for ten times."
        }), /*#__PURE__*/_jsxs("div", {
          className: "photo-view-fields",
          children: [number("x (east)", viewpoint.position[0], .1, n => update({
            position: [n, viewpoint.position[1]]
          }), "m"), number("z (south)", viewpoint.position[1], .1, n => update({
            position: [viewpoint.position[0], n]
          }), "m"), absolute ? number("y (model)", viewpoint.y, .05, n => update({
            y: n
          }), "m") : number("Eye height", (_viewpoint$eyeHeight = viewpoint.eyeHeight) !== null && _viewpoint$eyeHeight !== void 0 ? _viewpoint$eyeHeight : DEFAULT_EYE_HEIGHT, .05, n => update({
            eyeHeight: n
          }), "m"), number("Bearing", viewpoint.bearing, .1, n => update({
            bearing: norm(n)
          }), "°"), number("Pitch", viewpoint.pitch, .1, n => update({
            pitch: n
          }), "°"), number("Roll", (_viewpoint$roll = viewpoint.roll) !== null && _viewpoint$roll !== void 0 ? _viewpoint$roll : 0, .1, n => update({
            roll: n
          }), "°"), number("Field of view", viewpoint.hfov, .1, n => update({
            hfov: Math.min(150, Math.max(5, n))
          }), "°"), number("± position", u.position, .5, n => update({
            uncertainty: {
              ...u,
              position: n
            }
          }), "m"), number("± bearing", u.bearing, .5, n => update({
            uncertainty: {
              ...u,
              bearing: n
            }
          }), "°"), number("± height", u.height, .5, n => update({
            uncertainty: {
              ...u,
              height: n
            }
          }), "m")]
        }), /*#__PURE__*/_jsxs("label", {
          className: "photo-view-wide",
          children: ["Height", /*#__PURE__*/_jsxs("select", {
            "aria-label": "Height reference",
            value: absolute ? "y" : "eye",
            onChange: e => {
              var _runtime$groundAt4;
              const runtime = site(),
                eye = viewpointEye(viewpoint, (x, z) => {
                  var _runtime$groundAt3;
                  return (_runtime$groundAt3 = runtime === null || runtime === void 0 ? void 0 : runtime.groundAt(x, z)) !== null && _runtime$groundAt3 !== void 0 ? _runtime$groundAt3 : null;
                }),
                ground = (_runtime$groundAt4 = runtime === null || runtime === void 0 ? void 0 : runtime.groundAt(viewpoint.position[0], viewpoint.position[1])) !== null && _runtime$groundAt4 !== void 0 ? _runtime$groundAt4 : 0;
              update(e.currentTarget.value === "y" ? {
                y: eye[1],
                eyeHeight: undefined
              } : {
                eyeHeight: eye[1] - ground,
                y: undefined
              });
              e.currentTarget.blur();
            },
            children: [/*#__PURE__*/_jsx("option", {
              value: "eye",
              children: "above the ground"
            }), /*#__PURE__*/_jsx("option", {
              value: "y",
              children: "absolute (model y)"
            })]
          })]
        }), /*#__PURE__*/_jsxs("label", {
          className: "photo-view-wide",
          children: ["Note", /*#__PURE__*/_jsx("textarea", {
            "aria-label": "Note",
            rows: 2,
            value: viewpoint.note,
            onChange: e => update({
              note: e.currentTarget.value
            })
          })]
        }), /*#__PURE__*/_jsxs("label", {
          className: "photo-view-wide",
          children: ["Aligned by", /*#__PURE__*/_jsx("input", {
            "aria-label": "Aligned by",
            type: "text",
            value: viewpoint.alignedBy,
            onChange: e => update({
              alignedBy: e.currentTarget.value
            })
          })]
        }), /*#__PURE__*/_jsx("div", {
          className: "photo-view-actions",
          children: /*#__PURE__*/_jsx("button", {
            onClick: () => void copy(),
            children: "Copy viewpoint JSON"
          })
        }), copyState && /*#__PURE__*/_jsx("small", {
          role: "status",
          children: copyState
        }), json && /*#__PURE__*/_jsx("textarea", {
          className: "photo-view-json",
          "aria-label": "Viewpoint JSON",
          readOnly: true,
          rows: 8,
          value: json,
          onFocus: e => e.currentTarget.select()
        })]
      })]
    })]
  });
}

/* atlas-context-sheet.tsx */
"use client";
import { jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import { inspectionLabels } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-context-routes.ts.js";
import Boundary, { Reload } from "/CopperScroll/atlas-site/assets/ui-86a1b93b10f2/app/atlas-boundary.tsx.js";
const Content = lazy(() => import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-context-evidence.tsx.js"));
export default function ContextSheet({ entryId, entryTitle, placeId, placeName, view, record, onView, onRecord, onClose }) {
  const close = useRef(null);
  const lastClose = useRef(onClose);
  lastClose.current = onClose;
  const body = useRef(null), positions = useRef(/* @__PURE__ */ new Map());
  useLayoutEffect(() => {
    const element = body.current, key = entryId + "|" + view + "|" + (record ?? "");
    if (element) element.scrollTop = positions.current.get(key) ?? 0;
    return () => {
      if (element) positions.current.set(key, element.scrollTop);
    };
  }, [entryId, view, record]);
  useEffect(() => {
    const previous = document.activeElement;
    close.current?.focus();
    const escape = (event) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        lastClose.current();
      }
    };
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("keydown", escape);
      const back = !previous?.isConnected ? document.querySelector('.atlas-site-nav a[aria-current="page"]') : previous.closest("details:not([open])")?.querySelector("summary") ?? previous;
      back?.focus({ preventScroll: true });
    };
  }, []);
  const wide = ["compare", "graph", "tests"].includes(view);
  return /* @__PURE__ */ jsxs("aside", { className: "atlas-context-sheet" + (wide ? " context-sheet-wide" : ""), role: "dialog", "aria-modal": "false", "aria-labelledby": "context-sheet-title", "data-evidence-view": view, children: [
    /* @__PURE__ */ jsxs("header", { children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h2", { id: "context-sheet-title", children: inspectionLabels[view] }),
        /* @__PURE__ */ jsxs("p", { children: [
          entryId,
          " · ",
          entryTitle,
          view === "assessment" && placeName ? " / " + placeName : ""
        ] })
      ] }),
      /* @__PURE__ */ jsx("button", { ref: close, type: "button", className: "at-key", onClick: onClose, "aria-label": "Close contextual evidence", children: /* @__PURE__ */ jsx(X, { size: 20 }) })
    ] }),
    /* @__PURE__ */ jsx("div", { ref: body, className: "context-sheet-body", children: /* @__PURE__ */ jsx(Boundary, { fallback: /* @__PURE__ */ jsx("p", { role: "alert", children: /* @__PURE__ */ jsx(Reload, { children: "These records could not load." }) }), children: /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx("p", { role: "status", children: "Opening records…" }), children: /* @__PURE__ */ jsx(Content, { entryId, view, record: record ?? void 0, placeId: placeId ?? void 0, onView, onRecord }, entryId) }) }) })
  ] });
}

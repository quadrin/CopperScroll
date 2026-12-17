"use client";

import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js';
import { X } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/icons.js';
import { inspectionLabels } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-context-routes.ts.js';

import { jsx as _jsx, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const Content = lazy(() => import('/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-context-evidence.tsx.js'));
export default function ContextSheet({
  entryId,
  entryTitle,
  placeId,
  placeName,
  view,
  record,
  onView,
  onRecord,
  onClose
}) {
  const close = useRef(null);
  const lastClose = useRef(onClose);
  lastClose.current = onClose;
  const body = useRef(null),
    positions = useRef(new Map());
  useLayoutEffect(() => {
    var _positions$current$ge;
    const element = body.current,
      key = entryId + '|' + view + '|' + (record !== null && record !== void 0 ? record : '');
    if (element) element.scrollTop = (_positions$current$ge = positions.current.get(key)) !== null && _positions$current$ge !== void 0 ? _positions$current$ge : 0;
    return () => {
      if (element) positions.current.set(key, element.scrollTop);
    };
  }, [entryId, view, record]);
  useEffect(() => {
    var _close$current;
    const previous = document.activeElement;
    (_close$current = close.current) === null || _close$current === void 0 || _close$current.focus();
    const escape = event => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        lastClose.current();
      }
    };
    document.addEventListener('keydown', escape);
    return () => {
      var _document$querySelect;
      document.removeEventListener('keydown', escape);
      if (previous !== null && previous !== void 0 && previous.isConnected) previous.focus({
        preventScroll: true
      });else (_document$querySelect = document.querySelector('.atlas-site-nav a[aria-current="page"]')) === null || _document$querySelect === void 0 || _document$querySelect.focus({
        preventScroll: true
      });
    };
  }, []);
  const wide = ['compare', 'graph', 'tests'].includes(view);
  return /*#__PURE__*/_jsxs("aside", {
    className: 'atlas-context-sheet' + (wide ? ' context-sheet-wide' : ''),
    role: "dialog",
    "aria-modal": "false",
    "aria-labelledby": "context-sheet-title",
    "data-evidence-view": view,
    children: [/*#__PURE__*/_jsxs("header", {
      children: [/*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("h2", {
          id: "context-sheet-title",
          children: inspectionLabels[view]
        }), /*#__PURE__*/_jsxs("p", {
          children: [entryId, " \xB7 ", entryTitle, view === 'assessment' && placeName ? ' / ' + placeName : '']
        })]
      }), /*#__PURE__*/_jsx("button", {
        ref: close,
        type: "button",
        onClick: onClose,
        "aria-label": "Close contextual evidence",
        children: /*#__PURE__*/_jsx(X, {
          size: 20
        })
      })]
    }), /*#__PURE__*/_jsx("div", {
      ref: body,
      className: "context-sheet-body",
      children: /*#__PURE__*/_jsx(Suspense, {
        fallback: /*#__PURE__*/_jsx("p", {
          role: "status",
          children: "Opening records\u2026"
        }),
        children: /*#__PURE__*/_jsx(Content, {
          entryId: entryId,
          view: view,
          record: record !== null && record !== void 0 ? record : undefined,
          placeId: placeId !== null && placeId !== void 0 ? placeId : undefined,
          onView: onView,
          onRecord: onRecord
        }, entryId)
      })
    })]
  });
}

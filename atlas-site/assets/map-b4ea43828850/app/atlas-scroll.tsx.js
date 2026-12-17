"use client";

import { Fragment, lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { Box, ChevronDown, ChevronLeft, ChevronRight, Images, Languages, MousePointerClick } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import PhotoReader from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-photo.tsx.js";
import photo from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-photo-data.json.js";
import { useSiloamNavigation } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-siloam-navigation.tsx.js";
import ReaderBranches from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-reader-branches.tsx.js";
import { isPhotographHash, mappedWordsForEntry, PHOTO_COLUMN, photoTarget } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-reader-model.ts.js";

import { plain, ReadingCard, Segments, useScrollText } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-text.tsx.js";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
const Scroll3d = lazy(() => import("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-scroll-3d.tsx.js"));

// The whole scroll, column by column, in the map panel. The text runs right to
// left, from column I on the right; each entry heading opens that entry's places.

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const transcriptionCredit = /*#__PURE__*/_jsxs(_Fragment, {
  children: ["Modern Hebrew transcription by M. G. Abegg Jr. (ETCBC, ", /*#__PURE__*/_jsx("a", {
    href: "https://creativecommons.org/licenses/by-nc/4.0/",
    target: "_blank",
    rel: "noreferrer",
    children: "CC BY-NC 4.0"
  }), "). Translation and notes by this project."]
});
// Where each entry begins in a column: at a line start, in mid-line, or carried
// over from the previous column.
function entryHeads(rows, carried) {
  const heads = {};
  let before = carried;
  rows.forEach((r, ri) => {
    heads[r.ref] = [];
    r.owner.forEach((id, i) => {
      const prev = i === 0 ? before : r.owner[i - 1];
      if (id && id !== prev) heads[r.ref].push({
        id,
        continued: false,
        midLine: i > 0
      });else if (id && ri === 0 && i === 0) heads[r.ref].push({
        id,
        continued: true,
        midLine: false
      });
    });
    before = r.owner[r.owner.length - 1];
  });
  return heads;
}
export default function ScrollView({
  entry,
  entries,
  onEntry,
  photograph: photoOpen,
  onPhotograph,
  column: externalColumn,
  onColumn,
  object3d,
  onObject3d,
  onInspect
}) {
  var _data$entries$entry$i, _import$meta$env$BASE, _import$meta$env;
  const siloam = useSiloamNavigation();
  const {
    data,
    failed,
    lineWords,
    notesFor
  } = useScrollText();
  const [localPhoto, setPhotograph] = useState(() => typeof window !== "undefined" && isPhotographHash(window.location.hash));
  const photograph = photoOpen !== null && photoOpen !== void 0 ? photoOpen : localPhoto;
  function showPhotograph(show) {
    var _target$entryId, _target$entryId2;
    const target = show && data ? photoTarget(data, entry.id) : null;
    if (target && target.entryId !== entry.id) onEntry(target.entryId);
    setPhotograph(show);
    setSel(null);
    if (target) setChosen({
      entry: target.entryId,
      col: PHOTO_COLUMN
    });
    if (onPhotograph) onPhotograph(show, (_target$entryId = target === null || target === void 0 ? void 0 : target.entryId) !== null && _target$entryId !== void 0 ? _target$entryId : entry.id);else history.pushState(null, "", `#entry-${(_target$entryId2 = target === null || target === void 0 ? void 0 : target.entryId) !== null && _target$entryId2 !== void 0 ? _target$entryId2 : entry.id}/scroll${show ? "/photo" : ""}`);
  }
  // A column chosen on the strip holds until another entry is selected.
  const [chosen, setChosen] = useState(null);
  const [sel, setSel] = useState(null);
  const [english, setEnglish] = useState(false);
  const [sources, setSources] = useState(false);
  const body = useRef(null);
  const sourcePanel = useRef(null);
  const passageOffset = useRef(0);
  const anchor = useRef(null);

  // A translation can double the height of all the preceding lines on a phone.
  // Keep the first visible line or heading in place as the text reflows.
  function rememberLine() {
    const pane = textPane();
    if (!body.current || !(pane !== null && pane !== void 0 && pane.scrollTop)) return;
    const frame = pane.getBoundingClientRect();
    for (const element of body.current.querySelectorAll(".scroll-entry, .scroll-row")) {
      const {
        top,
        bottom
      } = element.getBoundingClientRect();
      if (bottom <= frame.top + 16 || top >= frame.bottom) continue;
      anchor.current = {
        element,
        top
      };
      break;
    }
  }
  useLayoutEffect(() => {
    var _textPane;
    const saved = anchor.current;
    if (!saved) return;
    anchor.current = null;
    (_textPane = textPane()) === null || _textPane === void 0 || _textPane.scrollBy({
      top: saved.element.getBoundingClientRect().top - saved.top
    });
  }, [english, sources]);
  function toggleSources() {
    var _pane$scrollTop;
    // On narrow screens the source panel shares the passage's scroll container.
    const pane = textPane();
    if (pane === body.current) rememberLine();else if (!sources) passageOffset.current = (_pane$scrollTop = pane === null || pane === void 0 ? void 0 : pane.scrollTop) !== null && _pane$scrollTop !== void 0 ? _pane$scrollTop : 0;
    setSources(!sources);
  }
  useEffect(() => {
    var _sourcePanel$current$;
    if (!sourcePanel.current) return;
    if (!sources) {
      const pane = textPane();
      if (pane !== body.current) pane === null || pane === void 0 || pane.scrollTo({
        top: passageOffset.current
      });
      return;
    }
    // Revealing sources above the text on phones must bring them into view;
    // otherwise browser scroll anchoring can keep the passage over the panel.
    sourcePanel.current.scrollTo({
      top: 0
    });
    (_sourcePanel$current$ = sourcePanel.current.parentElement) === null || _sourcePanel$current$ === void 0 || _sourcePanel$current$.scrollTo({
      top: 0
    });
  }, [sources]);
  const fromScroll = useRef(false);
  useEffect(() => {
    function restoreSubview() {
      setPhotograph(isPhotographHash(window.location.hash));
      setChosen(null);
      setSel(null);
    }
    window.addEventListener("hashchange", restoreSubview);
    window.addEventListener("popstate", restoreSubview);
    window.addEventListener("atlas:modechange", restoreSubview);
    return () => {
      window.removeEventListener("hashchange", restoreSubview);
      window.removeEventListener("popstate", restoreSubview);
      window.removeEventListener("atlas:modechange", restoreSubview);
    };
  }, []);
  function textPane() {
    const pane = body.current;
    return pane && window.getComputedStyle(pane).overflowY === "visible" ? pane.parentElement : pane;
  }
  function resetTextScroll() {
    var _textPane2;
    (_textPane2 = textPane()) === null || _textPane2 === void 0 || _textPane2.scrollTo({
      top: 0
    });
  }
  const columns = useMemo(() => {
    if (!data) return null;
    const rows = {};
    for (const [id, lines] of Object.entries(data.entries)) for (const l of lines) {
      var _l$ref, _rows$_l$ref;
      const row = (_rows$_l$ref = rows[_l$ref = l.ref]) !== null && _rows$_l$ref !== void 0 ? _rows$_l$ref : rows[_l$ref] = {
        ref: l.ref,
        no: +l.ref.split(" ")[1],
        w: l.w,
        tr: l.tr,
        owner: []
      };
      for (let i = l.from; i < l.to; i++) row.owner[i] = id;
    }
    return ROMAN.map(r => Object.values(rows).filter(x => x.ref.split(" ")[0] === r).sort((a, b) => a.no - b.no));
  }, [data]);
  const lines3d = useMemo(() => columns && columns.map(rows => rows.map(r => ({
    ref: r.ref,
    no: r.no,
    text: r.w.map(w => w.n != null ? [String(w.n), plain(w)].filter(Boolean).join(" ") : plain(w)).filter(Boolean).join(" ")
  }))), [columns]);
  const entryCol = data !== null && data !== void 0 && (_data$entries$entry$i = data.entries[entry.id]) !== null && _data$entries$entry$i !== void 0 && _data$entries$entry$i[0] ? ROMAN.indexOf(data.entries[entry.id][0].ref.split(" ")[0]) : 0;
  const col = externalColumn !== null && externalColumn !== void 0 ? externalColumn : chosen && chosen.entry === entry.id ? chosen.col : entryCol;
  function chooseColumn(next) {
    setChosen({
      entry: entry.id,
      col: next
    });
    setSel(null);
    passageOffset.current = 0;
    resetTextScroll();
    onColumn === null || onColumn === void 0 || onColumn(next);
  }

  // Bring the selected entry into view when it changes, here or in the register.
  // Only the text pane scrolls; the atlas frame around it stays put.
  useEffect(() => {
    var _body$current;
    const pane = textPane();
    const target = (_body$current = body.current) === null || _body$current === void 0 ? void 0 : _body$current.querySelector(`[data-starts="${entry.id}"]`);
    const local = fromScroll.current;
    fromScroll.current = false;
    if (!pane || !target || local) return;
    const top = pane.scrollTop + target.getBoundingClientRect().top - pane.getBoundingClientRect().top - 18;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pane.scrollTo({
      top,
      behavior: reduced ? "auto" : "smooth"
    });
  }, [entry.id, col, columns, photograph]);

  // A word near the bottom of the page can open a long note below the fold.
  // Keep its first lines in view without scrolling away from the selected word.
  useEffect(() => {
    var _body$current2;
    if (!sel) return;
    const pane = textPane();
    const card = (_body$current2 = body.current) === null || _body$current2 === void 0 ? void 0 : _body$current2.querySelector(".scroll-row.active .st-card");
    if (!pane || !card) return;
    const frame = pane.getBoundingClientRect();
    const note = card.getBoundingClientRect();
    const reveal = Math.min(note.height, 160, frame.height / 2);
    const overflow = note.top + reveal - frame.bottom;
    if (overflow > 0) pane.scrollBy({
      top: overflow + 12
    });
  }, [sel]);
  if (failed) return /*#__PURE__*/_jsx("div", {
    className: "scroll-view",
    children: /*#__PURE__*/_jsx("p", {
      className: "scroll-status",
      children: "The text of the scroll could not load. Reload the page to try again."
    })
  });
  if (!data || !columns) return /*#__PURE__*/_jsx("div", {
    className: "scroll-view",
    children: /*#__PURE__*/_jsx("p", {
      className: "scroll-status",
      role: "status",
      children: "Unrolling the scroll\u2026"
    })
  });
  if (object3d && lines3d) return /*#__PURE__*/_jsx(Suspense, {
    fallback: /*#__PURE__*/_jsx("div", {
      className: "scroll-view",
      children: /*#__PURE__*/_jsx("p", {
        className: "scroll-status",
        role: "status",
        children: "Opening the 3D scroll\u2026"
      })
    }),
    children: /*#__PURE__*/_jsx(Scroll3d, {
      columns: lines3d,
      column: col,
      onColumn: next => {
        setChosen({
          entry: entry.id,
          col: next
        });
        onColumn === null || onColumn === void 0 || onColumn(next);
      },
      onClose: () => onObject3d === null || onObject3d === void 0 ? void 0 : onObject3d(false)
    })
  });
  if (photograph) return /*#__PURE__*/_jsx(PhotoReader, {
    entryId: entry.id,
    onEntry: id => {
      onEntry(id);
      if (onPhotograph) onPhotograph(true, id);else history.pushState(null, "", `#entry-${id}/scroll/photo`);
    },
    onText: () => {
      setChosen({
        entry: entry.id,
        col: PHOTO_COLUMN
      });
      showPhotograph(false);
    },
    onUnavailable: () => showPhotograph(false)
  });
  const rows = columns[col];
  const mapped = mappedWordsForEntry(data, entry.id);
  const hasPhotograph = col === PHOTO_COLUMN && mapped.length > 0;
  const base = (_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/";
  const byId = Object.fromEntries(entries.map(e => [e.id, e]));
  const marked = new Set();
  if (sel !== null && sel !== void 0 && sel.note) for (const [line, words] of (_data$notes$sel$note$ = (_data$notes$sel$note = data.notes[sel.note]) === null || _data$notes$sel$note === void 0 ? void 0 : _data$notes$sel$note.at) !== null && _data$notes$sel$note$ !== void 0 ? _data$notes$sel$note$ : []) {
    var _data$notes$sel$note$, _data$notes$sel$note;
    for (const i of words) marked.add(`${line}#${i}`);
  }
  if ((sel === null || sel === void 0 ? void 0 : sel.word) !== undefined) marked.add(`${sel.line}#${sel.word}`);
  function pick(id) {
    // An entry can start in the previous column. Stay on the line that was picked.
    setChosen({
      entry: id,
      col
    });
    setSel(null);
    fromScroll.current = id !== entry.id;
    onEntry(id);
  }
  function heading(id, continued, midLine) {
    const e = byId[id];
    if (!e) return null;
    return /*#__PURE__*/_jsxs("button", {
      type: "button",
      "data-starts": continued ? undefined : id,
      className: `scroll-entry ${id === entry.id ? "selected" : ""}`,
      "aria-current": id === entry.id ? "true" : undefined,
      title: continued ? `Continued from ${e.lines.split("-")[0]}` : midLine ? "Begins in the middle of this line" : undefined,
      onClick: () => pick(id),
      children: [/*#__PURE__*/_jsxs("span", {
        className: "reader-entry-label",
        children: ["Entry ", /*#__PURE__*/_jsx("span", {
          className: "entry-number",
          children: id.padStart(2, "0")
        })]
      }), /*#__PURE__*/_jsx("span", {
        className: "entry-text",
        children: /*#__PURE__*/_jsx("strong", {
          children: e.title
        })
      }), /*#__PURE__*/_jsx("span", {
        className: "reader-entry-lines",
        children: e.lines.replace(/\s*-\s*/g, "–")
      })]
    }, `h-${id}`);
  }
  const lastRow = col > 0 ? columns[col - 1][columns[col - 1].length - 1] : undefined;
  const heads = entryHeads(rows, lastRow ? lastRow.owner[lastRow.owner.length - 1] : undefined);
  return /*#__PURE__*/_jsxs("div", {
    className: `scroll-view reading-desk copper-reader ${english ? "with-english" : ""} ${sources ? "with-sources" : ""}`,
    children: [/*#__PURE__*/_jsxs("header", {
      className: "scroll-heading",
      "aria-label": "Scroll reader tools",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "reader-columns",
        children: [/*#__PURE__*/_jsx("select", {
          className: "reader-column-choice",
          "aria-label": "Select scroll column",
          value: col,
          onChange: event => chooseColumn(+event.target.value),
          children: columns.map((_, i) => /*#__PURE__*/_jsxs("option", {
            value: i,
            children: ["Column ", ROMAN[i]]
          }, i))
        }), /*#__PURE__*/_jsx(ChevronDown, {
          size: 16,
          "aria-hidden": "true"
        })]
      }), /*#__PURE__*/_jsxs("p", {
        className: "copper-reader-caption",
        children: [/*#__PURE__*/_jsx(MousePointerClick, {
          size: 16,
          "aria-hidden": "true"
        }), "Select a Hebrew word to see its reading."]
      }), /*#__PURE__*/_jsxs("div", {
        className: "reader-head-actions",
        children: [/*#__PURE__*/_jsxs("button", {
          type: "button",
          className: "reader-text-button",
          "aria-pressed": english,
          "aria-label": english ? "Hide English" : "English translation",
          onClick: () => {
            rememberLine();
            setEnglish(v => !v);
          },
          children: [/*#__PURE__*/_jsx(Languages, {
            size: 17,
            "aria-hidden": "true"
          }), /*#__PURE__*/_jsx("span", {
            className: "reader-action-wide",
            children: english ? "Hide English" : "English translation"
          }), /*#__PURE__*/_jsx("span", {
            className: "reader-action-short",
            children: "English"
          })]
        }), /*#__PURE__*/_jsxs("button", {
          type: "button",
          className: "reader-text-button",
          "aria-expanded": sources,
          "aria-label": "Image & sources",
          "aria-controls": "reader-image-sources",
          onClick: toggleSources,
          children: [/*#__PURE__*/_jsx(Images, {
            size: 17,
            "aria-hidden": "true"
          }), /*#__PURE__*/_jsx("span", {
            className: "reader-action-wide",
            children: "Image & sources"
          }), /*#__PURE__*/_jsx("span", {
            className: "reader-action-short",
            children: "Sources"
          })]
        }), onObject3d && /*#__PURE__*/_jsxs("button", {
          type: "button",
          className: "reader-text-button",
          "aria-label": "3D object",
          onClick: () => onObject3d(true),
          children: [/*#__PURE__*/_jsx(Box, {
            size: 17,
            "aria-hidden": "true"
          }), /*#__PURE__*/_jsx("span", {
            className: "reader-action-wide",
            children: "3D object"
          }), /*#__PURE__*/_jsx("span", {
            className: "reader-action-short",
            children: "3D"
          })]
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "reader-desk-body",
      children: [/*#__PURE__*/_jsxs("aside", {
        ref: sourcePanel,
        id: "reader-image-sources",
        className: "reader-desk-image",
        hidden: !sources,
        "aria-label": "Original image and coverage",
        children: [/*#__PURE__*/_jsx("p", {
          className: "reader-transcription-source",
          children: "3Q15 \xB7 Edition-based transcription in modern Hebrew type."
        }), onInspect && /*#__PURE__*/_jsxs("nav", {
          className: "reader-context-links",
          "aria-label": `Research for passage ${entry.id}`,
          children: [/*#__PURE__*/_jsxs("strong", {
            children: ["Entry ", entry.id, " \xB7 ", entry.title]
          }), /*#__PURE__*/_jsx("button", {
            type: "button",
            onClick: () => onInspect('readings'),
            children: "Reading alternatives"
          }), /*#__PURE__*/_jsx("button", {
            type: "button",
            onClick: () => onInspect('names'),
            children: "Names & attestations"
          }), /*#__PURE__*/_jsx("button", {
            type: "button",
            onClick: () => onInspect('sources'),
            children: "Passage sources"
          }), /*#__PURE__*/_jsx("button", {
            type: "button",
            onClick: () => onInspect('compare'),
            children: "View proposed locations"
          })]
        }), hasPhotograph ? /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsx("figure", {
            children: /*#__PURE__*/_jsx("svg", {
              viewBox: `0 0 ${photo.width} ${photo.height}`,
              role: "img",
              "aria-label": "Original curved copper strip 13 in the Jordan Museum; engraved Hebrew with corrosion and changing surface light.",
              children: /*#__PURE__*/_jsx("image", {
                href: `${base}${photo.image}`,
                width: photo.width,
                height: photo.height
              })
            })
          }), /*#__PURE__*/_jsxs("div", {
            className: "reader-desk-image-caption",
            children: [/*#__PURE__*/_jsx("span", {
              className: "small-caps",
              children: "Original photograph \xB7 strip 13"
            }), /*#__PURE__*/_jsxs("p", {
              children: ["Column VII \xB7 eight mapped words in VII 7\u201311. Entry ", entry.id, " has ", mapped.length, " mapped ", mapped.length === 1 ? "word" : "words", ". The remaining surface is unaligned."]
            }), /*#__PURE__*/_jsx("button", {
              type: "button",
              className: "reader-text-button",
              onClick: () => showPhotograph(true),
              children: "Inspect the words \xB7 zoom and pan"
            }), /*#__PURE__*/_jsxs("p", {
              children: [/*#__PURE__*/_jsxs("a", {
                href: photo.source,
                target: "_blank",
                rel: "noreferrer",
                children: [photo.author, ", 2020"]
              }), " \xB7 ", /*#__PURE__*/_jsx("a", {
                href: photo.licenseUrl,
                target: "_blank",
                rel: "noreferrer",
                children: photo.license
              })]
            })]
          })]
        }) : /*#__PURE__*/_jsxs("div", {
          className: "reader-desk-coverage",
          children: [/*#__PURE__*/_jsx("span", {
            className: "small-caps",
            children: "Original image coverage"
          }), /*#__PURE__*/_jsx("h3", {
            children: "The text is available. Its image alignment is pending."
          }), /*#__PURE__*/_jsxs("p", {
            children: [col === PHOTO_COLUMN ? `Entry ${entry.id} has no mapped words on the available strip 13 photograph.` : `Column ${ROMAN[col]} has no aligned photograph in this reader.`, " The full twelve-column transcription and word apparatus remain available."]
          }), /*#__PURE__*/_jsx("p", {
            children: "The photographed example contains eight mapped words from entries 29\u201331 in column VII. Opening it also selects the corresponding entry."
          }), /*#__PURE__*/_jsx("button", {
            type: "button",
            className: "reader-text-button",
            onClick: () => showPhotograph(true),
            children: "Open photographed example \xB7 entry 30"
          })]
        }), /*#__PURE__*/_jsxs("details", {
          className: "reader-desk-source-types",
          children: [/*#__PURE__*/_jsx("summary", {
            children: "Image sources & limits"
          }), /*#__PURE__*/_jsxs("p", {
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Original"
            }), " \xB7 the surviving metal photographed in the museum. This is the default image."]
          }), /*#__PURE__*/_jsxs("p", {
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Radiograph"
            }), " \xB7 a separately acquired X-ray image, used to inform dashed tracing strokes."]
          }), /*#__PURE__*/_jsxs("p", {
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Facsimile"
            }), " \xB7 a copy of the scroll\u2019s surface. It can clarify shapes but is a different object."]
          }), /*#__PURE__*/_jsx("p", {
            children: "Puech 2006, vol. II: p. 385, pl. CCCXLVI (radiograph); p. 413, pl. CCCLXXII (facsimile). The copyrighted plates are cited, not displayed."
          })]
        }), /*#__PURE__*/_jsx("p", {
          className: "reader-source-credit",
          children: transcriptionCredit
        })]
      }), /*#__PURE__*/_jsx("div", {
        className: "scroll-body",
        ref: body,
        children: /*#__PURE__*/_jsx("div", {
          className: "copper-sheet",
          children: rows.map(r => {
            const selected = r.owner.includes(entry.id);
            return /*#__PURE__*/_jsxs(Fragment, {
              children: [heads[r.ref].map(h => /*#__PURE__*/_jsxs(Fragment, {
                children: [heading(h.id, h.continued, h.midLine), h.id === entry.id && col === entryCol && ["31", "49"].includes(entry.id) && /*#__PURE__*/_jsxs("details", {
                  className: "reader-disclosure",
                  open: entry.id === "49" && siloam !== null && siloam !== void 0 && siloam.reading ? true : undefined,
                  children: [/*#__PURE__*/_jsx("summary", {
                    children: "Compare readings"
                  }), /*#__PURE__*/_jsx(ReaderBranches, {
                    entryId: entry.id
                  }, entry.id)]
                })]
              }, `entry-${h.id}`)), /*#__PURE__*/_jsxs("div", {
                className: `scroll-row ${selected ? "in-entry" : ""} ${(sel === null || sel === void 0 ? void 0 : sel.line) === r.ref ? "active" : ""}`,
                children: [/*#__PURE__*/_jsx("p", {
                  className: "scroll-en",
                  hidden: !english,
                  children: r.tr.map((s, i) => typeof s === "string" ? /*#__PURE__*/_jsx(Fragment, {
                    children: s
                  }, i) : /*#__PURE__*/_jsx("button", {
                    type: "button",
                    className: (sel === null || sel === void 0 ? void 0 : sel.note) === s[1] ? "st-nt on" : "st-nt",
                    onClick: () => setSel((sel === null || sel === void 0 ? void 0 : sel.note) === s[1] ? null : {
                      line: r.ref,
                      note: s[1]
                    }),
                    children: s[0]
                  }, i))
                }), /*#__PURE__*/_jsx("span", {
                  className: "scroll-no",
                  "aria-label": `Line ${r.ref}`,
                  children: r.no
                }), /*#__PURE__*/_jsx("p", {
                  className: "scroll-he",
                  lang: "he",
                  dir: "rtl",
                  children: r.w.map((w, i) => {
                    const key = `${r.ref}#${i}`;
                    const cls = ["st-w", w.n != null ? "st-num" : "", w.greek ? "st-greek" : "", notesFor(r.ref, i).length ? "has-note" : "", marked.has(key) ? "on" : ""].filter(Boolean).join(" ");
                    const mid = i > 0 && r.owner[i] !== r.owner[i - 1];
                    return /*#__PURE__*/_jsxs(Fragment, {
                      children: [i > 0 && " ", mid && /*#__PURE__*/_jsx("span", {
                        className: "scroll-mid",
                        title: `Entry ${r.owner[i]} begins here`,
                        children: r.owner[i]
                      }), /*#__PURE__*/_jsx("button", {
                        type: "button",
                        className: cls,
                        "aria-label": w.n != null ? `numeral ${w.n}` : plain(w),
                        onClick: () => {
                          if (r.owner[i] && r.owner[i] !== entry.id) pick(r.owner[i]);
                          setSel((sel === null || sel === void 0 ? void 0 : sel.line) === r.ref && sel.word === i ? null : {
                            line: r.ref,
                            word: i
                          });
                        },
                        children: w.n != null ? /*#__PURE__*/_jsxs(_Fragment, {
                          children: [w.n, w.h.length > 0 && /*#__PURE__*/_jsxs(_Fragment, {
                            children: [" ", /*#__PURE__*/_jsx(Segments, {
                              w: w
                            })]
                          })]
                        }) : /*#__PURE__*/_jsx(Segments, {
                          w: w
                        })
                      })]
                    }, i);
                  })
                }), (sel === null || sel === void 0 ? void 0 : sel.line) === r.ref && /*#__PURE__*/_jsx(ReadingCard, {
                  data: data,
                  line: r,
                  sel: sel,
                  notesFor: notesFor,
                  lineWords: lineWords,
                  onClose: () => setSel(null)
                })]
              })]
            }, r.ref);
          })
        })
      })]
    }), /*#__PURE__*/_jsxs("footer", {
      className: "scroll-foot",
      children: [/*#__PURE__*/_jsxs("button", {
        type: "button",
        disabled: col === 0,
        onClick: () => chooseColumn(col - 1),
        children: [/*#__PURE__*/_jsx(ChevronLeft, {
          size: 16,
          "aria-hidden": "true"
        }), col > 0 ? `Column ${ROMAN[col - 1]}` : "Column I"]
      }), /*#__PURE__*/_jsx("span", {
        className: "reader-credit-line",
        children: transcriptionCredit
      }), /*#__PURE__*/_jsxs("span", {
        className: "reader-column-count",
        "aria-label": `Column ${col + 1} of ${columns.length}`,
        children: [col + 1, " / ", columns.length]
      }), /*#__PURE__*/_jsxs("button", {
        type: "button",
        disabled: col === ROMAN.length - 1,
        onClick: () => chooseColumn(col + 1),
        children: [col < ROMAN.length - 1 ? `Column ${ROMAN[col + 1]}` : "Column XII", /*#__PURE__*/_jsx(ChevronRight, {
          size: 16,
          "aria-hidden": "true"
        })]
      })]
    })]
  });
}

"use client";

import { Fragment, useEffect, useMemo, useState } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js";
import { ScrollText, X } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/icons.js";

// The entry's lines of 3Q15: Abegg's transcription (ETCBC dss 2.0.1, CC BY-NC 4.0),
// with the translation, glosses and reading notes written for the project.
// atlas-text.json is built by tools/build_scroll_notes.py.
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const research = "https://github.com/quadrin/CopperScroll/blob/main/";

// Loaded once, on the first field note; later notes render from the cache at once.
let loaded = null;
let pending = null;
function loadText() {
  pending !== null && pending !== void 0 ? pending : pending = import("/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-text.json.js").then(m => {
    var _default;
    return loaded = (_default = m.default) !== null && _default !== void 0 ? _default : m;
  });
  return pending;
}
const segClass = {
  r: "st-r",
  u: "st-u",
  x: "st-x",
  d: "st-x",
  c: "st-c",
  s: "st-s",
  g: "st-g"
};
const segWrap = {
  r: ["[", "]"],
  x: ["{", "}"],
  d: ["{{", "}}"],
  c: ["⟨", "⟩"]
};
const sigla = {
  r: "Letters in square brackets are lost and restored by the editor.",
  u: "A circle above a letter marks it as damaged; the reading is not certain.",
  x: "Letters in braces are struck out by the editor as an engraver's error.",
  d: "Letters in double braces were cancelled on the scroll itself.",
  c: "Letters in angle brackets are supplied or corrected by the editor.",
  s: "A raised letter is written above the line on the scroll."
};
export function plain(w) {
  return w.h.filter(s => s[1] !== "x" && s[1] !== "d").map(s => s[0]).join("");
}
export function Segments({
  w
}) {
  return /*#__PURE__*/_jsx(_Fragment, {
    children: w.h.map((s, i) => {
      const k = s[1];
      if (!k) return /*#__PURE__*/_jsx(Fragment, {
        children: s[0]
      }, i);
      const wrap = segWrap[k];
      return /*#__PURE__*/_jsx("span", {
        className: segClass[k],
        children: wrap ? wrap[0] + s[0] + wrap[1] : s[0]
      }, i);
    })
  });
}

// The text data and its note index, shared by the field note and the scroll view.
export function useScrollText() {
  const [data, setData] = useState(() => loaded);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    if (!loaded) loadText().then(d => {
      if (live) setData(d);
    }, () => {
      if (live) setFailed(true);
    });
    return () => {
      live = false;
    };
  }, []);
  const index = useMemo(() => {
    const byWord = {},
      byLemma = {},
      lineWords = {};
    if (data) for (const ls of Object.values(data.entries)) for (const l of ls) lineWords[l.ref] = l.w;
    if (data) for (const [id, n] of Object.entries(data.notes)) {
      for (const [line, words] of n.at) for (const i of words) {
        var _ref, _byWord$_ref;
        ((_byWord$_ref = byWord[_ref = `${line}#${i}`]) !== null && _byWord$_ref !== void 0 ? _byWord$_ref : byWord[_ref] = []).push(id);
      }
      for (const lx of (_n$lemma = n.lemma) !== null && _n$lemma !== void 0 ? _n$lemma : []) {
        var _n$lemma, _byLemma$lx;
        ((_byLemma$lx = byLemma[lx]) !== null && _byLemma$lx !== void 0 ? _byLemma$lx : byLemma[lx] = []).push(id);
      }
    }
    const notesFor = (line, i) => {
      var _byWord;
      const ids = [...((_byWord = byWord[`${line}#${i}`]) !== null && _byWord !== void 0 ? _byWord : [])];
      for (const m of (_lineWords$line$i$m = (_lineWords$line = lineWords[line]) === null || _lineWords$line === void 0 || (_lineWords$line = _lineWords$line[i]) === null || _lineWords$line === void 0 ? void 0 : _lineWords$line.m) !== null && _lineWords$line$i$m !== void 0 ? _lineWords$line$i$m : []) {
        var _lineWords$line$i$m, _lineWords$line;
        for (const id of (_byLemma$m$ = byLemma[m[1]]) !== null && _byLemma$m$ !== void 0 ? _byLemma$m$ : []) {
          var _byLemma$m$;
          if (!ids.includes(id)) ids.push(id);
        }
      }
      return ids;
    };
    return {
      lineWords,
      notesFor
    };
  }, [data]);
  return {
    data,
    failed,
    ...index
  };
}
export default function EntryText({
  entryId,
  onOpenScroll
}) {
  const {
    data,
    failed,
    lineWords,
    notesFor
  } = useScrollText();
  const [sel, setSel] = useState(null);
  // The folio is keyed by entry, so a new entry mounts a fresh component and selection.

  if (failed) return null;
  const lines = data === null || data === void 0 ? void 0 : data.entries[entryId];
  if (!data || !lines) return /*#__PURE__*/_jsxs("section", {
    className: "scroll-text",
    "aria-busy": "true",
    children: [/*#__PURE__*/_jsx("div", {
      className: "st-head",
      children: /*#__PURE__*/_jsx("span", {
        className: "small-caps",
        children: "The text"
      })
    }), /*#__PURE__*/_jsx("p", {
      className: "st-loading",
      children: "Loading the lines of the scroll\u2026"
    })]
  });
  const marked = new Set();
  if (sel !== null && sel !== void 0 && sel.note) for (const [line, words] of (_data$notes$sel$note$ = (_data$notes$sel$note = data.notes[sel.note]) === null || _data$notes$sel$note === void 0 ? void 0 : _data$notes$sel$note.at) !== null && _data$notes$sel$note$ !== void 0 ? _data$notes$sel$note$ : []) {
    var _data$notes$sel$note$, _data$notes$sel$note;
    for (const i of words) marked.add(`${line}#${i}`);
  }
  if ((sel === null || sel === void 0 ? void 0 : sel.word) !== undefined) marked.add(`${sel.line}#${sel.word}`);
  const first = lines[0].ref,
    last = lines[lines.length - 1].ref;
  const span = first === last ? first : first.split(" ")[0] === last.split(" ")[0] ? `${first}–${last.split(" ")[1]}` : `${first}–${last}`;
  return /*#__PURE__*/_jsxs("section", {
    className: "scroll-text",
    "aria-label": `The text of entry ${entryId}`,
    children: [/*#__PURE__*/_jsxs("div", {
      className: "st-head",
      children: [/*#__PURE__*/_jsxs("span", {
        className: "small-caps",
        children: ["The text \xB7 ", span]
      }), /*#__PURE__*/_jsxs("button", {
        type: "button",
        onClick: onOpenScroll,
        children: [/*#__PURE__*/_jsx(ScrollText, {
          size: 13
        }), "Read in context"]
      })]
    }), /*#__PURE__*/_jsx("ol", {
      className: "st-lines",
      children: lines.map(l => {
        const lineNo = l.ref.split(" ")[1];
        return /*#__PURE__*/_jsxs("li", {
          className: (sel === null || sel === void 0 ? void 0 : sel.line) === l.ref ? "st-line active" : "st-line",
          children: [/*#__PURE__*/_jsx("span", {
            className: "st-no",
            "aria-label": `Line ${l.ref}`,
            children: lineNo
          }), /*#__PURE__*/_jsx("p", {
            className: "st-he",
            lang: "he",
            dir: "rtl",
            children: l.w.map((w, i) => {
              const inside = i >= l.from && i < l.to;
              const key = `${l.ref}#${i}`;
              const cls = ["st-w", w.n != null ? "st-num" : "", w.greek ? "st-greek" : "", notesFor(l.ref, i).length ? "has-note" : "", marked.has(key) ? "on" : "", inside ? "" : "outside"].filter(Boolean).join(" ");
              return /*#__PURE__*/_jsxs(Fragment, {
                children: [i > 0 && " ", /*#__PURE__*/_jsx("button", {
                  type: "button",
                  className: cls,
                  "aria-label": w.n != null ? `numeral ${w.n}` : plain(w),
                  title: inside ? undefined : "Part of the neighbouring entry",
                  onClick: () => setSel((sel === null || sel === void 0 ? void 0 : sel.line) === l.ref && sel.word === i ? null : {
                    line: l.ref,
                    word: i
                  }),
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
          }), /*#__PURE__*/_jsx("p", {
            className: "st-en",
            children: l.tr.map((s, i) => typeof s === "string" ? /*#__PURE__*/_jsx(Fragment, {
              children: s
            }, i) : /*#__PURE__*/_jsx("button", {
              type: "button",
              className: (sel === null || sel === void 0 ? void 0 : sel.note) === s[1] ? "st-nt on" : "st-nt",
              onClick: () => setSel((sel === null || sel === void 0 ? void 0 : sel.note) === s[1] ? null : {
                line: l.ref,
                note: s[1]
              }),
              children: s[0]
            }, i))
          }), (sel === null || sel === void 0 ? void 0 : sel.line) === l.ref && /*#__PURE__*/_jsx(ReadingCard, {
            data: data,
            line: l,
            sel: sel,
            notesFor: notesFor,
            lineWords: lineWords,
            onClose: () => setSel(null)
          })]
        }, l.ref);
      })
    }), /*#__PURE__*/_jsxs("p", {
      className: "st-credit",
      children: ["Hebrew: M. G. Abegg Jr.\u2019s transcription, ETCBC Dead Sea Scrolls dataset, ", /*#__PURE__*/_jsx("a", {
        href: "https://creativecommons.org/licenses/by-nc/4.0/",
        target: "_blank",
        rel: "noreferrer",
        children: "CC BY-NC 4.0"
      }), ". Translation and notes written for this project. Select a word or an underlined phrase for the editions\u2019 readings."]
    })]
  });
}
export function ReadingCard({
  data,
  line,
  sel,
  notesFor,
  lineWords,
  onClose
}) {
  var _w$ns;
  const w = sel.word !== undefined ? line.w[sel.word] : null;
  const ids = sel.note ? [sel.note] : w ? notesFor(line.ref, sel.word) : [];
  const kinds = w ? Array.from(new Set(w.h.map(s => s[1]).filter(k => sigla[k]))) : [];
  return /*#__PURE__*/_jsxs("div", {
    className: "st-card",
    role: "region",
    "aria-label": "Word and readings",
    "aria-live": "polite",
    children: [/*#__PURE__*/_jsx("button", {
      type: "button",
      className: "st-close",
      "aria-label": "Close",
      onClick: onClose,
      children: /*#__PURE__*/_jsx(X, {
        size: 14
      })
    }), w && (w.n != null ? /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx("div", {
        className: "st-card-word st-card-num",
        children: w.n
      }), /*#__PURE__*/_jsxs("p", {
        children: ["A numeral written with signs. In this transcription: ", (_w$ns = w.ns) === null || _w$ns === void 0 ? void 0 : _w$ns.split("+").join(" + "), " (a stroke is 1; the other signs are 10, 20 and 100)."]
      })]
    }) : /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx("div", {
        className: "st-card-word",
        lang: w.greek ? "grc" : "he",
        dir: w.greek ? "ltr" : "rtl",
        children: /*#__PURE__*/_jsx(Segments, {
          w: w
        })
      }), kinds.map(k => /*#__PURE__*/_jsx("p", {
        className: "st-small",
        children: sigla[k]
      }, k)), w.greek ? /*#__PURE__*/_jsx("p", {
        children: "Greek letters engraved at the end of an entry. Seven such groups stand in columns I\u2013IV; their meaning is unknown."
      }) : w.m && /*#__PURE__*/_jsx("dl", {
        className: "st-parts",
        children: w.m.map((m, i) => {
          var _data$gloss$m$;
          return /*#__PURE__*/_jsxs(Fragment, {
            children: [/*#__PURE__*/_jsx("dt", {
              lang: "he",
              dir: "rtl",
              children: m[0]
            }), /*#__PURE__*/_jsxs("dd", {
              children: [/*#__PURE__*/_jsx("span", {
                lang: "he",
                dir: "rtl",
                children: m[1].replace(/_\d+$/, "").trim()
              }), " ", (_data$gloss$m$ = data.gloss[m[1]]) !== null && _data$gloss$m$ !== void 0 ? _data$gloss$m$ : ""]
            })]
          }, i);
        })
      })]
    })), ids.map(id => {
      var _n$label, _n$readings;
      const n = data.notes[id];
      if (!n) return null;
      const shown = n.at.map(([ln, words]) => words.map(i => {
        var _lineWords$ln;
        const x = (_lineWords$ln = lineWords[ln]) === null || _lineWords$ln === void 0 ? void 0 : _lineWords$ln[i];
        return x ? x.n != null ? String(x.n) : plain(x) : "";
      }).join(" ")).join(" … ");
      return /*#__PURE__*/_jsxs("section", {
        className: "st-note",
        children: [/*#__PURE__*/_jsx("h4", {
          children: (_n$label = n.label) !== null && _n$label !== void 0 ? _n$label : id
        }), /*#__PURE__*/_jsxs("ul", {
          className: "st-readings",
          children: [shown && /*#__PURE__*/_jsxs("li", {
            className: "shown",
            children: [/*#__PURE__*/_jsxs("span", {
              className: "who",
              children: ["Text shown ", /*#__PURE__*/_jsx("em", {
                children: "Abegg"
              })]
            }), /*#__PURE__*/_jsx("span", {
              className: "rd",
              lang: "he",
              dir: "rtl",
              children: shown
            })]
          }), ((_n$readings = n.readings) !== null && _n$readings !== void 0 ? _n$readings : []).map((r, i) => /*#__PURE__*/_jsxs("li", {
            children: [/*#__PURE__*/_jsxs("span", {
              className: "who",
              children: [r.who, r.ref && /*#__PURE__*/_jsxs("em", {
                children: [" ", r.ref]
              })]
            }), r.reading && /*#__PURE__*/_jsx("span", {
              className: "rd",
              lang: "he",
              dir: "rtl",
              children: r.reading
            }), r.meaning && /*#__PURE__*/_jsx("span", {
              className: "mn",
              children: r.meaning
            })]
          }, i))]
        }), n.note && /*#__PURE__*/_jsx("p", {
          children: n.note
        }), n.src && n.src.length > 0 && /*#__PURE__*/_jsxs("p", {
          className: "st-small",
          children: ["Research files: ", n.src.map((f, i) => /*#__PURE__*/_jsxs(Fragment, {
            children: [i > 0 && ", ", /*#__PURE__*/_jsx("a", {
              href: research + f,
              target: "_blank",
              rel: "noreferrer",
              children: f.split("/").pop()
            })]
          }, f))]
        })]
      }, id);
    }), w && !ids.length && !w.greek && /*#__PURE__*/_jsx("p", {
      className: "st-small",
      children: "The editions are not reported to differ on this word."
    })]
  });
}

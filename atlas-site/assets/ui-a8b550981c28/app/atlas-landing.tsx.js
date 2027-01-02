/* atlas-landing.tsx */
"use client";
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { useEffect, useLayoutEffect, useRef, useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import { X } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js";
import AtlasSiteNav from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-site-nav.tsx.js";
import text from "/CopperScroll/atlas-site/assets/atlas-text-Ds3uYHYC.js";
import { entryHash } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-navigation.ts.js";
import { landingText } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-landing-text.ts.js";
import { missing } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-landing-metal.js.js";
import { mountCopperPlate } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-landing-relief.js.js";
import { mountCopperSound } from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-copper-sound.js.js";
import clips from "/CopperScroll/atlas-site/assets/ui-a8b550981c28/app/atlas-copper-sounds.json.js";
const { lines, tokens } = landingText(text, missing);
const columns = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const place = (ref) => {
  const [column, line] = ref.split(" ");
  return `Column ${column}, line ${line}`;
};
function read({ index, mode, anchor = index }) {
  const token = tokens[index], sentence = token.sentence;
  const left = Math.min(anchor, index), right = Math.max(anchor, index);
  const same = !!sentence && tokens[left].sentence === sentence && tokens[right].sentence === sentence;
  const full = !!sentence && (mode === "sentence" || mode === "range" && same && left === sentence.start && right === sentence.end);
  return {
    token,
    full,
    quoted: full || token.quoted,
    english: full ? sentence.text : mode === "range" ? "" : token.gloss,
    start: full ? sentence.start : left,
    end: full ? sentence.end : right
  };
}
const signs = [
  [/\[[^\]]*\p{L}/u, "Words in square brackets are restored by the editors."],
  [/(^|[^(])…/, "… marks a gap."],
  // “(…)” is the translation’s own sign.
  [/◦/, "◦ marks an illegible letter."]
];
function English({ text: text2, quoted }) {
  const parts = text2.split(/(\[[^\]]+\])/g).map((part, i) => part.startsWith("[") ? /* @__PURE__ */ jsx("em", { children: part }, i) : part);
  return quoted ? /* @__PURE__ */ jsxs(Fragment, { children: [
    "“",
    parts,
    "”"
  ] }) : /* @__PURE__ */ jsx(Fragment, { children: parts });
}
function Original({ letters }) {
  const greek = letters.some(([part]) => /[\u0370-\u03ff]/.test(part));
  return /* @__PURE__ */ jsx("p", { className: "original", translate: "no", lang: greek ? "grc" : "he", dir: greek ? "ltr" : "rtl", children: letters.map(([part, kind], i) => ["r", "c", "x", "d"].includes(kind) ? /* @__PURE__ */ jsx("em", { children: part }, i) : part) });
}
function Translation({ reading, control, select, copied, onCopied }) {
  const card = useRef(null);
  const { index, mode } = reading;
  const { token, full, quoted, english, start, end } = read(reading);
  const note = full ? signs.filter(([sign]) => sign.test(english)).map(([, meaning]) => meaning).join(" ") : "";
  useLayoutEffect(() => {
    const el = card.current;
    el.scrollTop = 0;
    const reposition = () => control.current?.present(el, index, start, end);
    reposition();
    const observer = new ResizeObserver(reposition);
    observer.observe(el);
    return () => observer.disconnect();
  }, [control, index, start, end]);
  return /* @__PURE__ */ jsxs("div", { className: "translation" + (full ? " complete" : ""), ref: card, role: "group", "aria-label": "Translation", children: [
    !full && mode !== "range" && token.letters.length > 0 && /* @__PURE__ */ jsx(Original, { letters: token.letters }, index),
    english && /* @__PURE__ */ jsx("p", { className: "english", children: /* @__PURE__ */ jsx(English, { text: english, quoted }) }, `${mode} ${start} ${end}`),
    note && /* @__PURE__ */ jsx("p", { className: "translation-note", children: note }),
    /* @__PURE__ */ jsxs("div", { className: "translation-actions", children: [
      token.sentence && /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          className: "mode",
          onClick: () => select({ index, mode: full ? "word" : "sentence" }),
          children: full ? "Back to the word" : "Read the sentence"
        }
      ),
      mode === "range" && !full && /* @__PURE__ */ jsx("button", { type: "button", onClick: async () => {
        try {
          if (!control.current) return;
          await navigator.clipboard.writeText(control.current.copy());
          onCopied();
        } catch {
        }
      }, children: copied ? "Copied" : "Copy" }),
      /* @__PURE__ */ jsx("a", { href: entryHash(token.entry, "scroll"), children: place(token.ref) }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          className: "dismiss",
          "aria-label": "Close translation",
          onClick: () => control.current?.close(true),
          children: /* @__PURE__ */ jsx(X, { size: 20, "aria-hidden": true })
        }
      )
    ] })
  ] });
}
function SoundKey({ sound }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const made = mountCopperSound(clips, setOn);
    sound.current = made;
    setOn(made.on);
    return () => {
      made.dispose();
      sound.current = null;
    };
  }, [sound]);
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      className: "copper-sound",
      "aria-label": "Sound",
      "aria-pressed": on,
      onClick: () => {
        sound.current?.set(!on);
      },
      children: [
        /* @__PURE__ */ jsxs(
          "svg",
          {
            viewBox: "0 0 24 24",
            width: "20",
            height: "20",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "1.8",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            "aria-hidden": true,
            children: [
              /* @__PURE__ */ jsx("path", { d: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" }),
              on ? /* @__PURE__ */ jsx("path", { d: "M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" }) : /* @__PURE__ */ jsx("path", { d: "m16 9.5 5 5m0-5-5 5" })
            ]
          }
        ),
        /* @__PURE__ */ jsx("span", { children: on ? "Sound on" : "Sound off" })
      ]
    }
  );
}
export default function AtlasLanding({ entry = "21" }) {
  const canvas = useRef(null);
  const control = useRef(null);
  const sound = useRef(null);
  const [selection, setSelection] = useState(null);
  const [column, setColumn] = useState(1);
  const [focused, setFocused] = useState(null);
  const [copied, setCopied] = useState(false);
  const greeted = useRef(false);
  function select(next) {
    setSelection(next);
    setCopied(false);
  }
  useLayoutEffect(() => {
    let opening = 0;
    const plate = mountCopperPlate(canvas.current, lines, {
      select: (next) => {
        if (!next) greeted.current = true;
        select(next);
        if (next) setFocused(null);
      },
      focus: (index) => setFocused(index),
      copied: () => setCopied(true),
      struck: () => sound.current?.strike(),
      column: setColumn,
      // Show what a touch does: the first visit opens on the scroll's first word.
      ready: () => {
        try {
          if (sessionStorage.getItem("atlas-opened")) return;
          sessionStorage.setItem("atlas-opened", "1");
        } catch {
        }
        opening = window.setTimeout(() => {
          if (scrollY < 8 && !greeted.current) plate.open(0);
        }, 900);
      }
    });
    control.current = plate;
    document.documentElement.classList.remove("opening-home");
    return () => {
      window.clearTimeout(opening);
      plate.dispose();
      control.current = null;
    };
  }, []);
  useEffect(() => {
    const begun = () => {
      greeted.current = true;
    };
    const events = ["pointerdown", "keydown", "wheel"];
    for (const name of events) window.addEventListener(name, begun, { passive: true, once: true });
    return () => {
      for (const name of events) window.removeEventListener(name, begun);
    };
  }, []);
  const credit = useRef(null);
  useEffect(() => {
    const fold = (event) => {
      const note = credit.current;
      if (!note?.open || (event instanceof KeyboardEvent ? event.key !== "Escape" : note.contains(event.target))) return;
      note.open = false;
    };
    window.addEventListener("keydown", fold);
    window.addEventListener("pointerdown", fold);
    return () => {
      window.removeEventListener("keydown", fold);
      window.removeEventListener("pointerdown", fold);
    };
  }, []);
  const spoken = selection ? read(selection) : focused == null ? null : { token: tokens[focused], english: "", quoted: false, start: focused, end: focused };
  return /* @__PURE__ */ jsxs("div", { className: "copper-reader", children: [
    /* @__PURE__ */ jsx("a", { className: "landing-skip", href: "#copper-plate", onClick: (event) => {
      event.preventDefault();
      canvas.current?.focus({ preventScroll: true });
    }, children: "Skip to scroll" }),
    /* @__PURE__ */ jsx(AtlasSiteNav, { entry, active: "home" }),
    /* @__PURE__ */ jsxs("main", { className: "manuscript", "aria-label": "The Copper Scroll", children: [
      /* @__PURE__ */ jsx("h1", { className: "sr-only", children: "The Copper Scroll" }),
      /* @__PURE__ */ jsx(
        "canvas",
        {
          id: "copper-plate",
          ref: canvas,
          className: "metal",
          tabIndex: 0,
          role: "application",
          "aria-label": "The text of the Copper Scroll, word by word",
          "aria-describedby": "copper-note copper-keys"
        }
      ),
      selection && /* @__PURE__ */ jsx(
        Translation,
        {
          reading: selection,
          control,
          select,
          copied,
          onCopied: () => setCopied(true)
        }
      ),
      /* @__PURE__ */ jsx("nav", { className: "copper-columns", "aria-label": "Columns of the scroll", children: columns.map((name, i) => /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "aria-label": "Column " + name,
          "aria-current": column === i + 1 ? "location" : void 0,
          onClick: (event) => control.current?.go(i + 1, event.detail === 0),
          children: name
        },
        name
      )) }),
      /* @__PURE__ */ jsx(SoundKey, { sound }),
      /* @__PURE__ */ jsxs("details", { className: "copper-credit", ref: credit, children: [
        /* @__PURE__ */ jsx("summary", { id: "copper-note", children: "Letters traced from the scroll" }),
        /* @__PURE__ */ jsx("p", { children: "The letters follow the scroll's own strokes in all twelve columns. They were traced from photographs and X-rays of the scroll. Of 2,791 letters, 2,360 are read on the metal and 185 are finished by hand from strokes that survive there. Another 93 survive only on the electrotype copy, and 55 of those are finished by hand. The other 153 are lost. Dots stand for them and for the letters and numbers the editors restore, and are not traced from the metal. Holes, cracks and saw cuts follow the X-rays taken after treatment. The columns stand one below the other here on a single sheet; on the scroll they run side by side. The cut segments of columns I, XI and XII are drawn closed up, and worn outer edges are filled in. The copper is a modern illustration. Readings adapted from Martin G. Abegg Jr., James E. Bowley and Edward M. Cook, ETCBC DSS 2.0.1, CC BY-NC 4.0. At IX 12 two words follow Puech’s letters, “at a wide place(?) by their mouth”, without the letter added to give “on the east”. At IX 15 two words follow the letters on the metal, “in the rocky ground of the limestone(?)”, in place of “at the outlet of the Valley”. At IX 6 the first letter of “and a half” is an editors’ correction of ר. At X 17 two words differ from their text and follow Puech’s reading, “in the court of Zadok”. At X 8 a valley’s name is left unread, though its three signs are drawn, and “beside its(?) spring” follows an alternative that Puech lists. At XII 3 and XII 8 three words end in a long final letter, ך, and follow Puech’s letters: “the burial niche(?)” twice and “the Bezek(?)” once, in place of “the cistern”. At XI 15 one word ends in ן, “beside them”, as on the metal and in Milik’s drawing, not in ם; the sense is the same. Where one word ends and the next begins is approximate. Sentences give the Atlas translation, single words their entry in its glossary. The Scroll section includes the edition and its notes." })
      ] })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "sr-only", id: "copper-keys", children: "Left and right arrows move between words. Enter translates a word. Shift and Enter translate its sentence. Shift and an arrow select several words. The copy shortcut copies the Hebrew that is lit. Escape closes the translation." }),
    /* @__PURE__ */ jsx("p", { className: "sr-only", role: "status", children: copied ? "Copied." : spoken && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("span", { lang: "he", dir: "rtl", children: tokens.slice(spoken.start, spoken.end + 1).map((t) => t.label).join(" ") }),
      spoken.english && /* @__PURE__ */ jsxs(Fragment, { children: [
        ": ",
        /* @__PURE__ */ jsx(English, { text: spoken.english, quoted: spoken.quoted })
      ] }),
      " ",
      place(spoken.token.ref),
      "."
    ] }) })
  ] });
}

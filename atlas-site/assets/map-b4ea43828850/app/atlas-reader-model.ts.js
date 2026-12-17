import photo from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-photo-data.json.js";
export const PHOTO_COLUMN = 6;
export const PHOTO_EXAMPLE_ENTRY = "30";
export function isPhotographHash(hash) {
  return /^#(?:entry-[\da]+\/)?scroll\/photo$/.test(hash);
}

/** Resolve the entry that owns a word, including entries sharing one line. */
export function wordOwner(data, line, word) {
  var _Object$entries$find;
  return (_Object$entries$find = Object.entries(data.entries).find(([, lines]) => lines.some(l => l.ref === line && word >= l.from && word < l.to))) === null || _Object$entries$find === void 0 ? void 0 : _Object$entries$find[0];
}
export function mappedWordsForEntry(data, entryId) {
  return photo.words.map((word, index) => ({
    ...word,
    index
  })).filter(word => wordOwner(data, word.line, word.word) === entryId);
}

/** An unavailable entry opens the explicitly labelled VII example, never stale context. */
export function photoTarget(data, entryId) {
  var _ref, _mapped$, _wordOwner;
  const mapped = mappedWordsForEntry(data, entryId);
  const fallback = mappedWordsForEntry(data, PHOTO_EXAMPLE_ENTRY);
  const word = (_ref = (_mapped$ = mapped[0]) !== null && _mapped$ !== void 0 ? _mapped$ : fallback[0]) !== null && _ref !== void 0 ? _ref : {
    ...photo.words[0],
    index: 0
  };
  return {
    index: word.index,
    entryId: (_wordOwner = wordOwner(data, word.line, word.word)) !== null && _wordOwner !== void 0 ? _wordOwner : PHOTO_EXAMPLE_ENTRY,
    line: word.line,
    word: word.word
  };
}

"""Build data/scroll-text.js: the text of 3Q15 for the atlas scroll reader.

Source: the ETCBC `dss` Text-Fabric dataset, version 2.0.1 (transcriptions and
morphology by Martin G. Abegg Jr., with James E. Bowley and Edward M. Cook;
converted by Jarod Jacobs, Martijn Naaijer and Dirk Roorda). Licence: CC BY-NC 4.0.
This is the only complete 3Q15 text the repository may publish: the Puech,
Lefkovits and Milik texts are kept out of it (see README.md). Single readings are
cited, and IX 12, IX 15, X 8, X 17, XI 15, XII 3 and XII 8 show one (below).

Get the data first:
    git clone --filter=blob:none --sparse https://github.com/ETCBC/dss
    git -C dss sparse-checkout set tf/2.0.1
    python tools/build_scroll_text.py path/to/dss/tf/2.0.1

Changes made to the source, as the licence asks us to state them:
- ETCBC words are joined into the words as written (a prefix such as ב or ה is
  joined to the next word; spaces follow the `after` feature).
- Abegg's sentence-break sign (׃) is an editorial mark, not a mark on the
  scroll, and is left out.
- Numeral signs are given as values (A, å, B, ∫ = 1; C = 10; D = 20; F = 100,
  following Abegg's QUMRAN read-me, item 7), with the signs kept in the order
  the dataset stores them.
- Text-critical marks are turned into classes for display; the source keeps
  them as bracket characters.
- IX 12, words 1-2: the dataset reads מזרח כלפיהם, "on the east, facing them", with the
  ז supplied as a correction. Shown here as מרחב לפיהם, "at a wide place(?) by their mouth":
  the metal has no ז. The letters are Puech's (2015 p. 75); the ב is marked damaged, because
  כ is also possible. This is a project choice, not Abegg's text.
- IX 15, words 2-3: the dataset reads ביצ{ה}יאת גי, "at the outlet of the Valley". Shown here
  as בצחיאת גר, "in the rocky ground of the limestone(?)", the letters on the metal (Puech 2015
  pp. 75, 84-85; Lefkovits 2000). גר taken as gir, "limestone", also follows Goettingen's
  Qumran-Digital, גר II (14 Oct 2022), which still allows גי, "valley". This is a project
  choice, not Abegg's text.
- IX 6, word 1: the dataset reads ומחצא, "and a half". The word is kept, but its ו is marked as
  an editors' correction: the metal has ר (Puech 2015 pp. 75, 79; Qumran-Digital, 11 Mar 2025).
- X 8, words 4 and 6: the dataset reads זרד, "Zered", and המערבי, "western". Shown
  here as ◦◦◦, because the three signs of the name are not identified, and המעינו,
  "its(?) spring", with the last three letters marked damaged. בצדו המעינו is an
  alternative that Puech lists (2015 p. 88). This is a project choice, not Abegg's text.
- X 17, words 1-2: the dataset restores [בברכא] [העליונ]ה, "in the upper pool".
  Shown here as [בגנת] [צדו]ק, "in the court of Zadok" (reading: Puech 2015
  pp. 94, 139), with ק marked damaged. This is a project choice, not Abegg's text.
- XI 15, word 2: the dataset reads אצלם. Shown here as אצלן, "beside them", with the same
  sense: the metal has one long stroke, a final nun, and no box for a mem. Milik's drawing
  (DJD III pl. LXVIII), Puech (2015 p. 105 n. 465) and Lefkovits (p. 546) have ן; the
  ם of Milik's printed text is an error. This is a project choice, not Abegg's text.
- XII 3, word 1, and XII 8, words 4 and 6: the dataset reads הבור, "the cistern", three
  times. Shown here as הכוך, "the burial niche(?)", at XII 3; הבזך, "the Bezek(?)", at
  XII 8, word 4; and הכוך at XII 8, word 6. All three words end in a long ך on the metal,
  not in ר. The letters are Puech's (2015 pp. 106-107, 110-111). The כ at XII 3 and the ז
  at XII 8 are marked damaged, because ב and ו are also possible. This is a project
  choice, not Abegg's text.
"""
import json, sys, os, unicodedata
from tf.fabric import Fabric

TF = sys.argv[1] if len(sys.argv) > 1 else 'dss/tf/2.0.1'
OUT = os.path.join(os.path.dirname(__file__), '..', 'data', 'scroll-text.js')

NUM = {'א֜': 1, 'אׄ': 1, 'אׅ': 1, 'אֽ': 1, 'י֜': 10, 'ך֜': 20, 'ק֜': 100}
FINAL = {'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ'}


def sign_class(s, F):
    """One letter code per display class. Order matters: a removed letter that is
    also uncertain shows as removed."""
    if F.rem.v(s):
        return 'x' if F.rem.v(s) == 1 else 'd'   # removed by a modern / an ancient editor
    if F.cor.v(s) == 3:
        return 's'                              # written above the line by the scribe
    if F.cor.v(s):
        return 'c'                              # supplied or corrected by the modern editor
    if F.rec.v(s):
        return 'r'                              # restored in a lacuna
    if F.unc.v(s):
        return 'u'                              # damaged, uncertain letter
    return ''


# Lines where the reader shows another reading than the dataset. The dataset's own
# words are checked first, so a new dataset version cannot be overwritten unseen.
OVERRIDES = {
    (9, 6): (
        [[['ומחצא', '']]],
        [{'h': [['ו', 'c'], ['מחצא', '']], 'm': [['ו', 'וְ', 'ptcl'], ['מחצא', 'מֶחֱצָה', 'subs']]}],
    ),
    (9, 12): (
        [[['מ', ''], ['ז', 'c'], ['רח', '']], [['כלפיהם', '']]],
        [{'h': [['מרח', ''], ['ב', 'u']], 'm': [['מרחב', 'מֶרְחָב', 'subs']]},
         {'h': [['לפיהם', '']], 'm': [['ל', 'לְ', 'ptcl'], ['פיהם', 'פֶּה', 'suff']]}],
    ),
    (9, 15): (
        [[['תמר', '']], [['ב', ''], ['י', 'c'], ['צ', ''], ['ה', 'x'], ['י', 'u'], ['את', '']], [['גי', '']]],
        [{'h': [['תמר', '']], 'm': [['תמר', 'תָּמָר_3', 'subs']]},
         {'h': [['בצחיאת', '']], 'm': [['ב', 'בְּ', 'ptcl'], ['צחיאת', 'צְחִיאָה', 'subs']]},
         {'h': [['גר', '']], 'm': [['גר', 'גִּיר', 'subs']]}],
    ),
    (10, 8): (
        [[['בים', '']], [['של', '']], [['גי', '']], [['זרד', '']], [['בצדו', '']],
         [['המע', ''], ['רב', 'u'], ['י', '']]],
        [{'h': [['בים', '']], 'm': [['ב', 'בְּ', 'ptcl'], ['ים', 'יָם', 'subs']]},
         {'h': [['של', '']], 'm': [['של', 'שֶׁל', 'ptcl']]},
         {'h': [['גי', '']], 'm': [['גי', 'גַּיְא', 'subs']]},
         {'h': [['◦◦◦', '']], 'm': [['', ' #  #  # ', 'unknown']]},
         {'h': [['בצדו', '']], 'm': [['ב', 'בְּ', 'ptcl'], ['צדו', 'צַד', 'suff']]},
         {'h': [['המע', ''], ['ינו', 'u']], 'm': [['ה', 'הַ', 'ptcl'], ['מעינו', 'מַעְיָן', 'suff']]}],
    ),
    (10, 17): (
        [[['בברכא', 'r']], [['העליונ', 'r'], ['ה', '']]],
        [{'h': [['בגנת', 'r']], 'm': [['ב', 'בְּ', 'ptcl'], ['גנת', 'גַּנָּה', 'subs']]},
         {'h': [['צדו', 'r'], ['ק', 'u']], 'm': [['צדוק', 'צָדֹוק', 'subs']]}],
    ),
    (11, 15): (
        [[['כתבן', '']], [['אצלם', '']]],
        [{'h': [['כתבן', '']], 'm': [['כתבן', 'כְּתָב', 'suff']]},
         {'h': [['אצלן', '']], 'm': [['אצלן', 'אֵצֶל', 'suff']]}],
    ),
    (12, 3): (
        [[['הבור', '']]],
        [{'h': [['ה', ''], ['כ', 'u'], ['וך', '']], 'm': [['ה', 'הַ', 'ptcl'], ['כוך', 'כּוּךְ', 'subs']]}],
    ),
    (12, 8): (
        [[['בביבא', '']], [['הגדולא', '']], [['של', '']], [['הבור', '']], [['מלבית', '']], [['הבור', '']]],
        [{'h': [['בביבא', '']], 'm': [['ב', 'בְּ', 'ptcl'], ['ביבא', 'בִּיבָה', 'subs']]},
         {'h': [['הגדולא', '']], 'm': [['ה', 'הַ', 'ptcl'], ['גדולא', 'גָּדֹול', 'adjv']]},
         {'h': [['של', '']], 'm': [['של', 'שֶׁל', 'ptcl']]},
         {'h': [['הב', ''], ['ז', 'u'], ['ך', '']], 'm': [['ה', 'הַ', 'ptcl'], ['בזך', 'בֶּזֶךְ', 'subs']]},
         {'h': [['מלבית', '']], 'm': [['מ', 'מִן', 'ptcl'], ['ל', 'לְ', 'ptcl'], ['בית', 'בֵּית', 'subs']]},
         {'h': [['הכוך', '']], 'm': [['ה', 'הַ', 'ptcl'], ['כוך', 'כּוּךְ', 'subs']]}],
    ),
}


def override(col, line, words):
    if (col, line) not in OVERRIDES:
        return words
    expected, shown = OVERRIDES[(col, line)]
    if [w['h'] for w in words[:len(expected)]] != expected:
        sys.exit(f'column {col} line {line}: the dataset text has changed; review OVERRIDES')
    return shown + words[len(expected):]


def numeral_value(glyphs):
    """Abegg writes 100 as a unit before the hundred sign; 3Q15 has one such group."""
    if 'ק֜' in glyphs:
        i = glyphs.index('ק֜')
        before = sum(NUM[g] for g in glyphs[:i]) or 1
        return before * 100 + sum(NUM[g] for g in glyphs[i + 1:])
    return sum(NUM[g] for g in glyphs)


def main():
    api = Fabric(locations=TF, silent='deep').load(
        'otype scroll fragment line glyph full lex sp type after rec unc cor rem lang', silent='deep')
    F, L = api.F, api.L
    scroll = next(s for s in F.otype.s('scroll') if F.scroll.v(s) == '3Q15')
    columns = []
    lexemes = {}
    for fr in L.d(scroll, 'fragment'):
        col = int(F.fragment.v(fr))
        lines = []
        for ln in L.d(fr, 'line'):
            words, cur = [], None

            def flush():
                nonlocal cur
                if cur and (cur['h'] or cur.get('n') is not None):
                    # merge runs of the same class
                    segs = []
                    for ch, k in cur['h']:
                        if segs and segs[-1][1] == k:
                            segs[-1][0] += ch
                        else:
                            segs.append([ch, k])
                    cur['h'] = segs
                    if not cur['m']:
                        del cur['m']
                    words.append(cur)
                cur = None

            for w in L.d(ln, 'word'):
                wtype = F.type.v(w)
                if wtype == 'punct':
                    flush()
                    continue
                if cur is None:
                    cur = {'h': [], 'm': []}
                signs = [s for s in L.d(w, 'sign')]
                if wtype == 'numr':
                    glyphs = [F.glyph.v(s) for s in signs if F.type.v(s) == 'numr']
                    cur['n'] = numeral_value(glyphs)
                    cur['ns'] = '+'.join(str(NUM[g]) for g in glyphs)
                    # a letter written after the numeral inside the same word (IX 6)
                    for s in signs:
                        if F.type.v(s) == 'cons':
                            cur['h'].append([F.glyph.v(s), sign_class(s, F)])
                    if F.after.v(w):
                        flush()
                    continue
                surface = ''
                for s in signs:
                    t = F.type.v(s)
                    if t in ('cons', 'foreign'):
                        g = F.glyph.v(s)
                        cur['h'].append([g, 'g' if t == 'foreign' else sign_class(s, F)])
                        surface += g
                    elif t == 'unc':
                        cur['h'].append(['◦', ''])         # an illegible letter: the circle is the mark
                    elif t == 'missing':
                        cur['h'].append(['…', 'r'])        # a lacuna of unknown length
                if F.lang.v(w) == 'g':
                    cur['greek'] = 1
                lex = F.lex.v(w)
                lex = unicodedata.normalize('NFC', lex) if lex else lex   # one order for the vowel points
                sp = F.sp.v(w)
                if lex and lex not in ('None',) and F.lang.v(w) != 'g':
                    cur['m'].append([surface, lex, sp or ''])
                    lexemes.setdefault(lex, {'sp': sp or '', 'n': 0})
                    lexemes[lex]['n'] += 1
                if F.after.v(w):
                    flush()
            flush()
            # a final letter in the middle of a word shows where the transcription
            # breaks a word across two lines; nothing to do, kept as written
            lines.append({'l': int(F.line.v(ln)), 'w': override(col, int(F.line.v(ln)), words)})
        columns.append({'c': col, 'lines': lines})

    data = {
        'source': 'ETCBC dss 2.0.1, scroll 3Q15 (Abegg, Bowley and Cook; CC BY-NC 4.0). '
                  'Changed: IX 12, words 1-2 (the letters of Puech 2015, without the added ז of “east”); '
                  'IX 15, words 2-3 (the letters of Puech 2015, “in the rocky ground of the limestone(?)”, for “at the outlet of the Valley”); '
                  'IX 6, word 1 (the same word, with its ו marked as an editors’ correction of ר); '
                  'X 8, words 4 and 6 (left unread for “Zered”; an alternative in Puech 2015 for “western”); '
                  'X 17, words 1-2 (Puech 2015 for the restored “in the upper pool”); '
                  'XI 15, word 2 (final ן for ם, as on the metal; the sense is the same); '
                  'XII 3, word 1, and XII 8, words 4 and 6 (the letters of Puech 2015 for “the cistern”)',
        'columns': columns,
    }
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('/* The text of 3Q15 from the ETCBC Dead Sea Scrolls dataset (Text-Fabric 2.0.1).\n'
                '   Transcription and morphology: Martin G. Abegg Jr., James E. Bowley and Edward M. Cook.\n'
                '   Conversion: Jarod Jacobs, Martijn Naaijer and Dirk Roorda. Licence: CC BY-NC 4.0,\n'
                '   https://creativecommons.org/licenses/by-nc/4.0/ . Changed for display by\n'
                '   tools/build_scroll_text.py, which lists the changes. IX 12, words 1-2,\n'
                '   IX 15, words 2-3,\n'
                '   X 8, words 4 and 6, X 17, words 1-2, XI 15, word 2, XII 3, word 1, and\n'
                '   XII 8, words 4 and 6, are not Abegg\'s text: they follow Puech 2015 or the\n'
                '   metal, or leave a name unread. At IX 6 the ו is marked as a correction. */\n')
        f.write('window.SCROLL_TEXT = ')
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    if os.environ.get('LEXEMES_OUT'):   # the lemma list, for writing glosses
        with open(os.environ['LEXEMES_OUT'], 'w', encoding='utf-8') as f:
            json.dump(lexemes, f, ensure_ascii=False, indent=0, sort_keys=True)
    n_lines = sum(len(c['lines']) for c in columns)
    n_words = sum(len(l['w']) for c in columns for l in c['lines'])
    print(f'{len(columns)} columns, {n_lines} lines, {n_words} words, {len(lexemes)} lexemes -> {OUT}')


if __name__ == '__main__':
    main()

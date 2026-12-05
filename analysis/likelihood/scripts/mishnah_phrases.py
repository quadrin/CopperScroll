"""Plan §4.4: extract landmark phrases (landmark lexeme + qualifier atoms) from the Hebrew Mishnah (Sefaria export)."""
import json, glob, re, os, csv, hashlib
CORPUS = os.environ.get('MISHNAH_DIR', '/home/user/corpus/mishnah')
OUT = os.path.join(os.path.dirname(__file__), '..', 'outputs')
def strip(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    s = re.sub(r'[֑-ׇ]', '', s)  # cantillation + niqqud + maqaf etc.
    s = s.replace('־', ' ')
    s = re.sub(r'[^א-ת\s]', ' ', s)
    return s.split()
PRE = '[והבלמשכ]{0,3}'
def L(*ws): return re.compile('^' + PRE + '(' + '|'.join(ws) + ')$')
LAND = {'cave': L('מערה', 'מערת', 'מערות'), 'tomb': L('קבר', 'קברו', 'קברים', 'קברות', 'כוך', 'כוכין', 'כוכים'),
        'cistern': L('בור', 'בורות', 'שיח', 'שיחין'), 'pool': L('בריכה', 'בריכת', 'בריכות'),
        'miqveh': L('מקוה', 'מקואות', 'מקווה', 'מקוואות'), 'spring': L('מעין', 'מעיין', 'מעיינות', 'מעינות')}
KOKH = L('כוך', 'כוכין', 'כוכים')
Q = {'pillar': L('עמוד', 'עמודים', 'עמודין'),
     'facing': L('צפון', 'צפונה', 'צפונית', 'דרום', 'דרומה', 'דרומית', 'מזרח', 'מזרחה', 'מזרחית', 'מערב', 'מערבה', 'מערבית'),
     'porch': L('אכסדרה', 'סטיו', 'אסטווא')}
TWO = L('שני', 'שתי', 'שנים', 'שתים'); PETAH = L('פתח', 'פתחים', 'פתחין', 'פתחי')
ZION = L('ציון'); NEFESH = L('נפש'); POOLS = L('בריכות'); MOUTH = L('פי', 'מוצא')
def flat(t):
    if isinstance(t, str): yield t
    else:
        for x in t: yield from flat(x)
def main():
    phr = []; manifest = []
    for fn in sorted(glob.glob(f'{CORPUS}/**/Hebrew/merged.json', recursive=True)):
        j = json.load(open(fn)); title = j['title']
        manifest.append((title, hashlib.sha256(open(fn, 'rb').read()).hexdigest()))
        for ci, ch in enumerate(j['text']):
            for vi, seg in enumerate(flat(ch) if isinstance(ch, list) else [ch]):
                toks = strip(seg)
                for i, t in enumerate(toks):
                    for ft, rx in LAND.items():
                        if not rx.match(t): continue
                        win = toks[max(0, i - 6): i + 7]; at = {ft}
                        if ft == 'tomb' and KOKH.match(t): at.add('kokhim')
                        for q, qr in Q.items():
                            if any(qr.match(w) for w in win): at.add(q)
                        for k, w in enumerate(win):
                            if TWO.match(w) and any(PETAH.match(x) for x in win[max(0, k - 2): k + 3]): at.add('two_openings')
                            if TWO.match(w) and any(POOLS.match(x) for x in win[max(0, k - 2): k + 3]): at.add('twin_pool')
                            if ZION.match(w): at.add('monumental')
                            if NEFESH.match(w) and any(LAND['tomb'].match(x) for x in win[max(0, k - 3): k + 4]): at.add('monumental')
                            if ft == 'spring' and MOUTH.match(w) and abs(k - (i - max(0, i - 6))) <= 2: at.add('spring_mouth')
                        phr.append(dict(ref=f'{title} {ci + 1}:{vi + 1}', token_index=i, type=ft, atoms='+'.join(sorted(at))))
    with open(f'{OUT}/corpus_manifest.csv', 'w', newline='') as f:
        w = csv.writer(f); w.writerow(['tractate', 'sha256_merged_json']); w.writerows(manifest)
    with open(f'{OUT}/mishnah_phrases.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(phr[0].keys())); w.writeheader(); w.writerows(phr)
    import collections
    print(len(manifest), 'tractates', len(phr), 'phrases', collections.Counter(p['type'] for p in phr))
    print(collections.Counter(p['atoms'] for p in phr).most_common(25))

if __name__ == '__main__':
    main()

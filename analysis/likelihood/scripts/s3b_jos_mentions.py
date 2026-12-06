import re, json, hashlib, sys, collections
sys.path.insert(0, '/home/user/s3b'); import s3b_common as C
H = {'pg2850.txt': '9a72663aefa6b22bb4398d5f878bb027c6b6de839e7cbe744a34240505fd8d20', 'pg2848.txt': 'bb2e32da8ba3adc109b7694e6a8f2f11570462af2bedd55798da70b754c6e440', 'pg2846.txt': '7c4408526f781f67bf2c6a0af43e0b207d6aaeddb1051636b3cb4186d02c2894'}
for f, h in H.items():
    assert hashlib.sha256(open('/home/user/jos/' + f, 'rb').read()).hexdigest() == h, 'HASH MISMATCH ' + f
def body(f, start_book=None):
    L = open('/home/user/jos/' + f, encoding='utf-8').read().split('\n')
    s = next(i for i, l in enumerate(L) if l.startswith('*** START')); e = next(i for i, l in enumerate(L) if l.startswith('*** END'))
    L = L[s + 1:e]
    if start_book:  # last occurrence of the heading (the first are in the contents)
        idx = [i for i, l in enumerate(L) if l.startswith(start_book)]; L = L[idx[-1]:]
    out = []; skip = False; book = ''; innote = False
    for l in L:
        m = re.match(r'^BOOK ([IVXL]+)\b', l)
        if m: skip = False; book = m.group(1)
        if l.startswith('FOOTNOTES'): skip = True
        if re.search(r'\(return\)\s*\[', l): innote = True
        if not skip and not innote: out.append((book, l))
        if innote and l.rstrip().endswith(']'): innote = False
    return out
SRC = {'War': body('pg2850.txt', 'BOOK I.'), 'Life': body('pg2846.txt'), 'Ant': body('pg2848.txt', 'BOOK XIII.')}
G, P = C.build_gaz()
STOP = set(json.load(open('/home/user/s3b/jos_name_stoplist.json'))) if len(sys.argv) > 1 else set()
ments = []; unmatched = collections.Counter()
for work, lines in SRC.items():
    # join to text per book, keep word list
    for book in sorted(set(b for b, _ in lines), key=lambda b: [b for b, _ in lines].index(b)):
        txt = ' '.join(l for b, l in lines if b == book)
        txt = re.sub(r'\[Footnote[^\]]*\]', ' ', txt); txt = re.sub(r'\[\d+\]', ' ', txt); txt = re.sub(r'\s+', ' ', txt)
        words = [(m.start(), m.group(0)) for m in re.finditer(r"[A-Za-z][A-Za-z'\-]*", txt)]
        sents = [(m.start(), m.end()) for m in re.finditer(r'[^.!?;:]+[.!?;:]?', txt)]
        si = 0; i = 0
        while i < len(words):
            pos, w = words[i]
            if not w[0].isupper() or (i > 0 and txt[words[i-1][0]:pos].strip() == '' and False):
                i += 1; continue
            hit = None
            for n in (3, 2, 1):
                span = words[i:i + n]
                if len(span) < n or not all(x[1][0].isupper() or x[1] in ('of',) for x in span) or not span[-1][1][0].isupper(): continue
                nm = ' '.join(x[1] for x in span); k = C.key(nm.replace("'s", ''))
                if len(k) >= 4 and k in G and nm not in STOP and k not in STOP: hit = (n, nm, k); break
            if hit:
                n, nm, k = hit
                while si < len(sents) - 1 and sents[si][1] <= pos: si += 1
                s0, s1 = sents[si]
                sw = [x for x in words if s0 <= x[0] < s1]
                if len(sw) < 61:
                    lo = max(0, i - 30); hi = min(len(words), i + n + 30)
                    ctx = txt[words[lo][0]:words[hi - 1][0] + len(words[hi - 1][1])]
                else: ctx = txt[s0:s1]
                g = G[k]
                ments.append(dict(src='JOS', work=work, book=book, name=nm, key=k, places=[x[0] for x in g], lat=g[0][1], lon=g[0][2], gsrc=g[0][3], ctx=ctx.strip()))
                i += n
            else:
                unmatched[w] += 1; i += 1
json.dump(ments, open('/home/user/s3b/jos_mentions.json', 'w'), ensure_ascii=False)
cnt = collections.Counter((m['name'], m['key'], C.key(m['name']) and G[m['key']][0][4]) for m in ments)
print(len(ments), 'mentions;', len(cnt), 'distinct name forms')
for (nm, k, t), c in cnt.most_common(): print(c, nm, '->', t)

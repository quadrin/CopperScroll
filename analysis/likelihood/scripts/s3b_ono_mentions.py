import re, json, sys, collections
sys.path.insert(0, '/home/user/s3b'); import s3b_common as C
G, P = C.build_gaz()
L = json.load(open('/home/user/s3b/ono_lemmas.json')); PG = json.load(open('/home/user/s3b/ono_pages.json'))
# notes keyed by lemma number
allnotes = '\n'.join(PG[p]['notes'] for p in sorted(PG))
allnotes = re.sub(r'-\n\s*', '', allnotes); allnotes = re.sub(r'\s+', ' ', allnotes)
NOTE = {}
for m in re.finditer(r'(?:(?<=\. )|^)(\d{1,3})\. (.*?)(?= \d{1,3}\. [A-Z]|$)', allnotes):
    NOTE.setdefault(int(m.group(1)), m.group(2))
IDP = re.compile(r"(?:identified (?:with|as)|present-day|modern|today(?:'s)?|now called|located at|site of) (?:the )?(?:village of |site of |ruins? of )?((?:(?:Kh(?:irbet)?\.?|Tell?|Tel|Horvat|H\.|Jebel|Wadi|Ein|'Ein|Beit|Bir|Deir|Khirbat|Kafr)\s)?[A-Z][\w'\-]+(?:[\s\-][A-Z\w'][\w'\-]+){0,2})")
STOPW = set('Gen Exod Lev Num Deut Josh Judg Ruth Sam Kgs Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom Cor Gal Eph Phil Col Thess Tim Titus Heb Jas Pet Jude Rev Eusebius Jerome Scripture Septuagint Hebrew Hebrews Jews Jew Christians Lord God Israel Israelites Judah Benjamin Dan Ephraim Manasseh Simeon Levi Reuben Gad Asher Naphtali Zebulun Issachar Joseph Abraham Isaac Jacob Moses Joshua David Solomon Saul Samuel Elijah Elisha Aquila Symmachus Theodotion Palestina Palaestina Arabia Egypt Phoenicia Syria Judaea Galilee Gentiles Romans'.split())
REJ = set(json.load(open('/home/user/s3b/ono_reject.json')))
ments = []; stat = collections.Counter(); tried = []
for x in L:
    txt = x['text']; nm = re.sub(r'[\[\]]', '', x['name']).strip()
    k = C.key(nm); g = G.get(k) if len(k) >= 4 and nm not in REJ else None; how = 'name'
    if not g and nm not in REJ:
        for alt in re.findall(r'(?:now called|also called|called) ([A-Z][a-z]+)', txt):
            kk = C.key(alt)
            if len(kk) >= 4 and kk in G and alt not in REJ: g = G[kk]; how = 'name (lemma alt)'; break
    if not g and x['num'] in NOTE and nm not in REJ:
        for m in IDP.finditer(NOTE[x['num']]):
            cand = m.group(1)
            for c in (cand, cand.split()[-1]):
                kk = C.key(c)
                if len(kk) >= 4 and kk in G and c not in REJ: g = G[kk]; how = 'N&S note: ' + cand; break
            if g: break
    stat[how.split(':')[0] if g else 'ungeocoded'] += 1
    if g: ments.append(dict(src='ONO', lemma=x['num'], name=nm, key=C.key(nm), places=[y[0] for y in g], lat=g[0][1], lon=g[0][2], gsrc=g[0][3], how=how, ctx=txt, role='lemma'))
    # additional places named in the description
    seen = {k}
    for m in re.finditer(r"\b([A-Z][a-z]+(?:[\s\-][A-Z][a-z]+){0,2})", txt[len(x['name']):]):
        w = m.group(1)
        if w.split()[0] in STOPW: continue
        kk = C.key(w)
        if len(kk) < 4 or kk in seen or kk not in G or w in REJ: continue
        seen.add(kk); g2 = G[kk]
        s = txt.rfind('.', 0, m.start() + len(x['name'])) + 1; e = txt.find('.', m.end() + len(x['name'])); e = len(txt) if e < 0 else e + 1
        ments.append(dict(src='ONO', lemma=x['num'], name=w, key=kk, places=[y[0] for y in g2], lat=g2[0][1], lon=g2[0][2], gsrc=g2[0][3], how='name', ctx=txt[s:e].strip(), role='additional'))
json.dump(ments, open('/home/user/s3b/ono_mentions.json', 'w'), ensure_ascii=False)
print('lemmas', len(L), dict(stat)); print('mentions', len(ments), collections.Counter(m['role'] for m in ments))
c = collections.Counter((m['role'], m['name'], G[m['key']][0][4] if m['key'] in G else m['how']) for m in ments)
for (r, n, t), v in c.most_common(): print(v, r, n, '->', t)

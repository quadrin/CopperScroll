import json, re, sys, csv, collections
sys.path.insert(0, sys.argv[1]); from terms import T, WINDOW
SKIP={36,37,107}
W=re.compile(WINDOW)
comp=[(g,e,l,re.compile(r)) for g,e,l,r in T]
rows=[]; cnt=collections.Counter(); iss=collections.defaultdict(set)
for line in open(sys.argv[2]):
    d=json.loads(line)
    if d['issue'] in SKIP: continue
    t=re.sub(r'\s+',' ',d['text'])
    hits={}
    for g,e,l,r in comp:
        ms=list(r.finditer(t))
        if ms:
            hits[l]=(g,e,len(ms),ms[0].start())
            cnt[l]+=len(ms); iss[l].add(d['issue'])
    if not hits: continue
    wn=len(W.findall(t))
    groups={v[0] for v in hits.values()}
    place=[k for k,v in hits.items() if v[0] in('JER','SAM','JUD')]
    feat=[k for k,v in hits.items() if v[0]=='FEAT']
    rows.append(dict(issue=d['issue'],pdf_page=d['pdf_page'],printed=d['printed'],place='; '.join(place),feat='; '.join(feat),window_terms=wn,
      snip=' || '.join(t[max(0,v[3]-80):v[3]+120] for k,v in hits.items() if v[0]!='FEAT')[:600]))
with open(sys.argv[3],'w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
for l,c in cnt.most_common(): print(f'{l}\t{c}\t{len(iss[l])} issues')

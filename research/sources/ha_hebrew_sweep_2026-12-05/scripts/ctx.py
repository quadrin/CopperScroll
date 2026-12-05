import json,re,sys
sys.path.insert(0,'/root/scripts'); from terms import T, WINDOW
FILT=re.compile(WINDOW+r'|מקו[ו]?(?:ה|אות)|בור|כוכ|גלוסקמ|פתחים|כניסות|עמוד|אכסדר|אמת|בריכ|מקוה|מחיצה|מערה')
labels=sys.argv[1].split(',') ; W=int(sys.argv[2]) if len(sys.argv)>2 else 500
only=set(sys.argv[3].split(',')) if len(sys.argv)>3 else None
comp=[re.compile(r) for g,e,l,r in T if l in labels]
for line in open('/root/ha/pages.jsonl'):
    d=json.loads(line)
    if d['issue'] in (36,37,107): continue
    if only and f"{d['issue']}:{d['pdf_page']}" not in only: continue
    t=re.sub(r'\s+',' ',d['text'])
    spans=[]
    for r in comp:
        for m in r.finditer(t): spans.append((max(0,m.start()-W),min(len(t),m.end()+W)))
    if not spans: continue
    spans.sort(); merged=[list(spans[0])]
    for a,b in spans[1:]:
        if a<=merged[-1][1]: merged[-1][1]=max(merged[-1][1],b)
        else: merged.append([a,b])
    for a,b in merged:
        if not FILT.search(t[a:b]): continue
        print(f"=== HA {d['issue']} pdf p.{d['pdf_page']} (printed {d['printed']})\n{t[a:b]}\n")

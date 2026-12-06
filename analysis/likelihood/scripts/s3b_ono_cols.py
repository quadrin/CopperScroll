import re,glob,collections,json,sys
pages=sorted(glob.glob('/tmp/ono/p*.txt'))
out={}
for p in pages:
    L=open(p,encoding='utf-8',errors='replace').read().split('\n')
    segs=[]
    body=[]
    for i,l in enumerate(L):
        if 'Notley and Ze' in l or 'Brill.com' in l or 'via Western' in l: continue
        ss=[(m.start(),m.group(0)) for m in re.finditer(r'\S(?:.*?\S)?(?=\s{3,}|\s*$)',l)]
        body.append((i,l,ss))
    # notes start: first line (after line 3) whose single segment is wider than 95 chars, or starts at col<5 with len>90
    cut=len(body)
    for k,(i,l,ss) in enumerate(body):
        if k>2 and any(len(t)>95 for s,t in ss): cut=k; break
    starts=collections.Counter()
    for i,l,ss in body[:cut]:
        for s,t in ss: starts[s//4*4]+=1
    eng=[]
    # English column: segments starting in 38..60 typical; find mode of starts in 30..70
    cand=[(c,s) for s,c in starts.items() if 30<=s<=75]
    if not cand: out[p[-8:-4]]={'eng':'', 'notes':'\n'.join(l for i,l,ss in body[cut:])}; continue
    es=max(cand)[1]
    for i,l,ss in body[:cut]:
        parts=[t for s,t in ss if es-6<=s<=es+14]
        if parts: eng.append(parts[0])
    out[p[-8:-4]]={'eng':'\n'.join(eng),'notes':'\n'.join(l for i,l,ss in body[cut:]),'ecol':es}
json.dump(out,open('/home/user/s3b/ono_pages.json','w'),ensure_ascii=False)
print(out['0045']['eng'][:1500]); print(out['0045']['ecol'])
print(out['0100']['eng'][:1500])

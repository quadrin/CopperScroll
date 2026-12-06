import re,json
P=json.load(open('/home/user/s3b/ono_pages.json'))
LEM=re.compile(r'^\((\d[\dIl ]{0,5})\s*/\s*[\dIl][\dIl ]*\s*:\s*[\dIl ]+\)\s*(.*)')
lem=[];cur=None
for pg in sorted(P):
    if 'SITE INDEX' in P[pg]['eng'] or 'SITE INDEX' in P[pg]['notes']: break
    for l in P[pg]['eng'].split('\n'):
        m=LEM.match(l.strip())
        if m:
            if cur: lem.append(cur)
            num=int(m.group(1).replace('I','1').replace('l','1').replace(' ',''))
            cur=dict(num=num,page=pg,text=m.group(2))
        elif cur:
            if l.strip() in ('ONOMAST/CON','ONOMASTICON') or re.fullmatch(r'\d+',l.strip()): continue
            t=cur['text']
            cur['text']=(t[:-1] if t.endswith('-') else t+' ')+l.strip()
if cur: lem.append(cur)
for x in lem:
    x['name']=re.split(r'\s*\(|\.',x['text'],maxsplit=1)[0].strip()
json.dump(lem,open('/home/user/s3b/ono_lemmas.json','w'),ensure_ascii=False,indent=0)
print(len(lem)); nums=[x['num'] for x in lem]; print(min(nums),max(nums), len(set(nums)))
for x in lem[::90]: print(x['num'],x['page'],x['name'],'|',x['text'][:150])

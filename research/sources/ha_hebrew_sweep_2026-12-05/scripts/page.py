import json,re,sys
want=[tuple(map(int,x.split(':'))) for x in sys.argv[1].split(',')]
a=sys.argv[2] if len(sys.argv)>2 else None; b=sys.argv[3] if len(sys.argv)>3 else None
for line in open('/root/ha/pages.jsonl'):
    d=json.loads(line)
    if (d['issue'],d['pdf_page']) in want:
        t=re.sub(r'\s+',' ',d['text'])
        if a:
            i=t.find(a); i=max(0,i)
            j=t.find(b,i+len(a)) if b else -1
            t=t[i:(j if j>0 else i+2500)]
        print(f"=== HA {d['issue']} pdf p.{d['pdf_page']} printed {d['printed']}\n{t}\n")

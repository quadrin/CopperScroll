import json,re,sys,csv
sys.path.insert(0,'/root/scripts'); from terms import WINDOW
W=re.compile(WINDOW)
NIG=re.compile(r'נ[\"״]צ\s*[\.,]?\s*\)?\s*\(?\s*([0-9]{3,5}(?:-[0-9]+)?\s*/\s*[0-9]{3,5}(?:-[0-9]+)?)')
MIQ=r'מקו[ו]?(?:ה|אות|ות)(?![א-ת])|בריכ\S* מדורג|בריכ\S* טהרה'
CAVE=r'מער[הת](?![א-ת])|מערות'
CIST=r'בור(?:ות)?(?![א-ת])|בריכ'
TWO=r'(?:שני|שתי|זוג)\s+(?:ה)?(?:פתחים|כניסות|פתחי|מבואות)|פתח\s+כפול|כניסה\s+כפולה|(?:שני|שתי)\s+(?:ה)?מדרגות\s+נפרדות|מעקה'
PIL=r'עמוד(?:\s+סלע)?|אומנה|נדבך\s+סלע'
PART=r'מחיצה|(?:שני|שתי)\s+(?:ה)?(?:בורות|בריכות|מאגרים|תאים)'
rules=[('miqveh+two-openings/divider',MIQ,TWO),('miqveh+pillar',MIQ,PIL),('cave+two-openings',CAVE,TWO),('cave+pillar',CAVE,r'עמוד\s+סלע|עמוד\s+חצוב|אומנה\s+חצובה|עמוד\s+שהושאר'),('cistern/pool+partition/twin',CIST,PART),('cistern+pillar',CIST,r'עמוד\s+סלע|עמוד\s+חצוב|אומנה\s+חצובה|עמוד\s+שהושאר|עמוד\s+מרכזי')]
out=csv.writer(open(sys.argv[1],'w',newline='')); out.writerow(['issue','pdf_page','printed','rule','window_terms_on_page','nig_on_page','snippet'])
n=0
for line in open('/root/ha/pages.jsonl'):
    d=json.loads(line)
    if d['issue'] in (36,37,107): continue
    t=re.sub(r'\s+',' ',d['text'])
    for name,a,b in rules:
        for m in re.finditer(a,t):
            s=t[max(0,m.start()-220):m.end()+220]
            if re.search(b,s):
                nig=';'.join(x.replace(' ','') for x in NIG.findall(t))[:80]
                out.writerow([d['issue'],d['pdf_page'],d['printed'],name,len(W.findall(t)),nig,s]); n+=1
                break
print(n)

import csv,re,os,sys,hashlib,subprocess,unicodedata
from collections import Counter
def norm(s):
    s=unicodedata.normalize('NFKD',s); s=''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9א-ת ]+',' ',s.lower())
PLACES=[(r'qumran|secacah|feshkha','E20-E26'),
 (r'jericho|tulul abu|cypros|qelt|naaran|nuweim|\bduk\b|\bdoq\b|dagon|qarantal','E01/E04/E11/E15/E16/E19/E27-E34/E57/E60'),
 (r'buqei|bukei|achor|hyrcania|\bmird\b','E01/E16/E17/E29/E35'),
 (r'kidron|silwan|siloam|shiloah|gihon|city of david|absalom|hezir|gethsemane|en rogel|bir ayyub|hinnom|tyropoeon','E02/E06/E34/E36/E45/E47-E49/E51-E54/E56'),
 (r'temple mount|haram|solomon s stables|huldah|robinson s arch|western wall|wilson s arch|golden gate|ophel|royal stoa','E03/E05/E07-E10/E12/E12a/E13/E14/E50/E51/E53/E59'),
 (r'bethesda|st anne|sheep pool','E55/E56'),(r'gerizim|shechem|nablus|samaritan','E57'),
 (r'beth shean|beit shean|scythopolis|beisan','E58'),(r'bezek|ibziq|salhab','E59'),
 (r'ramat rahel','E46'),(r'tekoa|herodium|herodion','E39/E42-E45'),
 (r'chariton|khareitun|natuf\b','E38/E40'),(r'beth horon|beit ur','E40'),(r'tell el ful|gibeah','E43'),
 (r'mar saba|wadi en nar|christmas cave','E35'),(r'choziba|st george','E32'),(r'kuteif','E24'),
 (r'givati|tombs of the kings|helena','E27/E55'),(r'kahelet|samiya|phasaelis|ein samiya','other-corridor'),
 (r'copper scroll|3q15','ALL')]
FEAT=r'\b(cistern|miqve|miqva|mikve|ritual bath|tomb|aqueduct|pool|hiding complex|refuge cave|hoard|cache|fortress|spring|column|pillar|porch|cubit)s?\b'
INW=r'second temple|herodian|hasmonean|early roman|first century|1st century|jewish war|first revolt|great revolt|procurator|\bherod\b|herod s|late hellenistic'
BK=r'bar kokh?ba|second revolt|bar kosiba'
OUT={'prehist':r'neolithic|chalcolithic|natufian|paleolithic|epipaleolithic|pleistocene|bronze age|\bmb ii|\beb i',
     'iron':r'iron age|iron ii|persian period|achaemenid',
     'late':r'byzantine|umayyad|abbasid|crusader|mamluk|ottoman|early islamic|late roman|fatimid',
     'helle':r'hellenistic|ptolemaic|seleucid'}
rows=[]
cat={r['bucket_path']:r for r in csv.DictReader(open(sys.argv[1])) if r['tag']=='bibliography-download'}
oth=[norm(r['title']) for r in csv.DictReader(open(sys.argv[1])) if r['tag']!='bibliography-download']
othset=[set(t.split()) for t in oth]
for line in open(sys.argv[2]):
    txt,pdf=line.rstrip('\n').split('\t')
    t=open(txt,errors='ignore').read() if os.path.exists(txt) else ''
    n=norm(t); md5=hashlib.md5(open(pdf,'rb').read()).hexdigest()
    try: pages=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',pdf],capture_output=True,text=True).stdout).group(1))
    except: pages=''
    rel=pdf.split('pdfs/',1)[1]; scholar,fn=rel.split('/',1)
    m=re.match(r'(.+?) (\d{4}[a-z]?) – (.*)\.pdf',fn)
    au,yr,ti=(m.groups() if m else ('', '', fn))
    tn=norm(ti); places=[]
    for p,e in PLACES:
        c=len(re.findall(p,n)); ct=len(re.findall(p,tn))
        if c>=3 or ct: places.append(f'{e}:{c}{"T" if ct else ""}')
    feats=Counter(re.findall(FEAT,n))
    inw=len(re.findall(INW,n)); bk=len(re.findall(BK,n)); outs={k:len(re.findall(v,n)) for k,v in OUT.items()}
    words=len(n.split())
    # dup check: title word overlap with older catalogue rows
    tw=set(w for w in tn.split() if len(w)>3)
    best=0;bt=''
    if len(tw)>=3:
        for s,o in zip(othset,oth):
            j=len(tw&s)/len(tw)
            if j>best: best,bt=j,o
    gpath='gs://copper-scroll-cog-1030/bibliographies/pdfs/'+rel
    rows.append(dict(scholar=scholar,author=au,year=yr,title=ti,pages=pages,words=words,md5=md5,
        in_catalogue='yes' if any(gpath==k or k.endswith(rel) for k in cat) else 'no',
        title_overlap=round(best,2),closest_older_row=bt[:120] if best>=0.6 else '',
        places=' '.join(places),features=' '.join(f'{k}:{v}' for k,v in feats.most_common(6)),
        inwindow_hits=inw,barkokhba_hits=bk,**{f'{k}_hits':v for k,v in outs.items()},path=gpath))
# internal dups
c=Counter(r['md5'] for r in rows)
for r in rows: r['internal_dup']='yes' if c[r['md5']]>1 else ''
w=csv.DictWriter(open(sys.argv[3],'w'),fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
print(len(rows))

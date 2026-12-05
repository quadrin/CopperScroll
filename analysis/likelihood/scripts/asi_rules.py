"""Section B coding rules, copied unchanged from base-rate/asi-sectionB/scripts/section_b.py
(sha256 5100929729b7fbd99a3d5304bbe6c34eccb9a02b90f3be2d744a57a1c06baa25).
Only the geometry/area block and the data load at import were removed; every regex and function
below is byte-identical to the source. `d` must be set by the caller (asi_common.load)."""
import re,json
from asi_common import clean
d=None
# ---------- intensity
def introtxt(mid,lang):
    b=d['items'].get(f'intro_{lang}_{mid}',{}).get('body') or ''
    try: b=json.loads(b)['d']
    except Exception: pass
    return clean(b or '')
P_PART=re.compile(r"not (been )?surveyed|could not be surveyed|were not surveyed|was not surveyed|inaccessib|closed military|military (zone|area)|firing (zone|area|range)|selective|partial survey|surveyed only|only (a )?part of|only some of|documentation[^.]{0,40}lost|records?[^.]{0,30}lost|by (means of )?(a )?(four-wheel|vehicle|jeep|car)|vehicle transect|sampl(e|ing) survey|sample of|לא נסקר|לא נסקרו|שטח צבאי|שטח אש|חלקי",re.I)
P_FULL=re.compile(r"(entire|whole|all (of )?the|every part of the) (map |survey )?(area|map|terrain|territory)[^.]{0,60}(was|were) (systematically |intensively |thoroughly )?(surveyed|covered|walked|examined)|(surveyed|covered|walked)[^.]{0,30}(the )?(entire|whole) (map |survey )?(area|map)|full[- ]coverage|meter by meter|every (dunam|hill|wadi)[^.]{0,30}(surveyed|walked)|כל שטח המפה נסקר|נסקר כל השטח|נסקר שטח המפה כולו",re.I)
P_SYS=re.compile(r"\bsystematic(ally)?\b[^.]{0,80}survey|survey[^.]{0,80}\bsystematic(ally)?\b|\bintensive(ly)?\b[^.]{0,40}survey|survey[^.]{0,40}intensive|סקר שיטתי|באופן שיטתי",re.I)
GENERIC=re.compile(r"present the archaeological sites of the State of Israel systematically",re.I)
def sentences(t): return re.split(r'(?<=[.!?])\s+',t)
def intensity(mid):
    t=introtxt(mid,'en') or introtxt(mid,'he')
    ss=[s for s in sentences(t) if not GENERIC.search(s)]
    for cls,p in (('partial',P_PART),('full',P_FULL),('systematic',P_SYS)):
        hits=[s for s in ss if p.search(s)]
        if hits: return cls,hits[0][:400],len(t)
    return 'unknown','',len(t)
# ---------- record coding
def rx(*a): return re.compile('|'.join(a),re.I)
W_Y_EN=re.compile(r"(?i:hellenist|hasmon|early[- ]roman|herodian|second temple)|\bHell\b\.?|(?<!')\bER\b(?!')|\bRom ?1\b")
W_Y_HE=rx(r"הלניסט",r"חשמונא",r"רומי\S*\s+(ה)?קדומ",r"הרודיאנ",r"הורדוסי",r"בית\s+שני",r"בית\s+המקדש\s+השני")
W_ROM_EN=rx(r"\broman\b"); W_ROMQ_EN=rx(r"(early|late|middle)[- ]roman")
W_ROM_HE=rx(r"רומי"); W_ROMQ_HE=rx(r"רומי\S*\s+(ה)?(קדומ|מאוחר|תיכונ)")
F={
 'cave_any':(rx(r"\bcaves?\b",r"\bshelters?\b"),rx(r"מער(ה|ות|ת)\b",r"מחסה")),
 'chamber_rockcut':(rx(r"(rock[- ]?(hewn|cut)|hewn)\s+(\w+\s+){0,2}(cave|chamber|room)s?",r"\bcolumbari",r"hiding[- ]complex",r"underground (complex|system|chamber|cave)",r"subterranean"),rx(r"מער\S*\s+חצוב",r"קולומבר",r"מסתור",r"מחיל(ה|ות)",r"תת[־-]?קרקעי")),
 'tomb_rockcut':(rx(r"burial",r"\btombs?\b",r"\bgraves?\b",r"\bkokh",r"arcosol",r"\blocul",r"ossuar",r"sepulch"),rx(r"קבור",r"קבר",r"כוכ(ים|י)?\b",r"מקמר",r"גלוסקמ")),
 'tomb_kokhim':(rx(r"\bkokh",r"\blocul"),rx(r"כוכ(ים|י)?\b",r"כוכי\s+קבורה")),
 'cistern':(rx(r"cistern"),rx(r"בור(ות)?\s+(מים|חצוב|אגירה)",r"\bבורות\b(?!\s+עמידה)",r"\bבור\b(?!\s+(ה)?עמידה)")),
 'pool_reservoir':(rx(r"\bpools?\b",r"reservoir",r"\bbirk",r"\bberekh"),rx(r"בריכ",r"מאגר")),
 'miqveh':(rx(r"miqv",r"mikv",r"ritual bath",r"stepped (and )?plastered (installation|pool)"),rx(r"מקוו(ה|אות)",r"מקווה")),
 'spring':(rx(r"\bsprings?\b",r"\b'?(ein|'ain|ain|en)\b(?= [A-Z])"),rx(r"מעיין",r"מעין")),
 'spring_tunnel':(rx(r"spring[- ]tunnel",r"tunnel[^.]{0,30}spring",r"spring[^.]{0,30}tunnel",r"\bnikba",r"\bniqba"),rx(r"ניקב",r"נקב(ה|ת)")),
 'pillar_m':(rx(r"\bpillars?\b",r"\bcolumns?\b",r"\bpiers?\b"),rx(r"עמוד(ים)?\b",r"\bניצב")),
 'two_openings':(rx(r"\b(two|2|double|twin)\s+(\w+\s+)?(openings|entrances|doorways|doors|apertures|mouths)",r"(openings|entrances)\s+\(two\)"),rx(r"(שני|שתי|2)\s+(\S+\s+)?(פתחים|כניסות|פתחי)")),
 'facing':(rx(r"\b(n|e|s|w|north|east|south|west|northeast|northwest|southeast|southwest|ne|nw|se|sw)[- ]facing",r"fac(es|ing)\s+(the\s+)?(n|e|s|w|north|east|south|west)\b",r"open(s|ing)?\s+to\s+the\s+(north|east|south|west)"),rx(r"פונה\s+ל?(צפון|מזרח|דרום|מערב)",r"פונ(ה|ים)\s+(צפונה|מזרחה|דרומה|מערבה)")),
 'porch_col':(rx(r"\bporch",r"portico",r"\bstoa\b",r"in antis",r"distyle",r"colonnade",r"\bexedra"),rx(r"סטיו",r"אכסדר",r"בין\s+אומנות")),
 'monumental':(rx(r"monumental",r"mausoleum",r"\bnefesh\b",r"pyramid",r"\bmonument\b"),rx(r"מונומנט",r"מאוזוליאום",r"נפש",r"פירמיד")),
 'twin_pool':(rx(r"(two|twin|double|pair of)\s+(\w+\s+){0,2}(pools|reservoirs|birk\w*)",r"(pools|reservoirs)\s*\(two\)"),rx(r"(שתי|שני|2)\s+(\S+\s+)?(בריכות|מאגרים)",r"בריכה\s+כפולה")),
 'spring_mouth':(rx(r"spring[^.]{0,40}\b(mouth|opening|outlet|issues)",r"(mouth|opening|outlet)[^.]{0,30}spring"),rx(r"פי\s+(ה)?מעיין",r"מוצא\s+(ה)?מעיין",r"פתח\s+(ה)?מעיין")),
}
def code(r):
    en=' '.join([r.get('name_en',''),r.get('desc_en',''),r.get('find_en','')])
    he=' '.join([r.get('name_he',''),r.get('desc_he',''),r.get('find_he','')])
    he_only=re.sub(r'[A-Za-z]','',he)  # HE fields sometimes hold English
    c={}
    for k,(pe,ph) in F.items():
        c[k]='y' if (pe.search(en) or pe.search(he) or ph.search(he_only)) else 'm'
    # natural cave: cave word not only inside tomb/hewn phrases
    en2=re.sub(r"(burial|grave|tomb|rock[- ]?(hewn|cut)|hewn)\s+(\w+\s+){0,2}caves?",' ',en,flags=re.I)
    he2=re.sub(r"מער\S*\s+(קבור\S*|חצוב\S*)",' ',he_only)
    c['cave_natural']='y' if (F['cave_any'][0].search(en2) or F['cave_any'][1].search(he2)) else 'm'
    del c['cave_any']
    if W_Y_EN.search(en) or W_Y_HE.search(he_only): w='y'
    elif (W_ROM_EN.search(en) and not W_ROMQ_EN.search(en)) or (W_ROM_HE.search(he_only) and not W_ROMQ_HE.search(he_only)): w='partly'
    else: w='unknown'
    c['window']=w
    return c
WATER=(31.60,31.90,35.12,35.56); CAVES=(31.30,31.85,35.30,35.48); TM=(31.7781,35.2354)
def inbox(lat,lon,b): return b[0]<=lat<=b[1] and b[2]<=lon<=b[3]
def dist_km(a,b,c,dd): return math.hypot((a-c)*110.6,(b-dd)*94.7)
def region(lat,lon):
    if dist_km(lat,lon,*TM)<=5: return 'jerusalem'
    if lat>=32.45: return 'galilee_north'
    if lon>35.52 and lat>31.75: return 'transjordan_other'
    if lat>=31.95: return 'samaria' if lon>=34.95 else 'coastal_plain'
    if lat<31.20: return 'negev'
    if lon<34.80: return 'coastal_plain'
    if lon<35.02: return 'shephelah'
    return 'judea_other'
SURV=re.compile(r"survey|surveyed|map area|area of the map|fieldwork|field work|נסקר|סקר",re.I)
# sentences that are about something other than this survey's coverage (finds sampling, history, earlier surveys by others, single villages, seabed)
NOTCOV=re.compile(r"sample of finds|of the burial chamber|Pistacia|nineteenth century|19th|20th centur|comprehensive study|buried and inaccessible|documentation of Beduin|Ware \d|drawn by|which in this map includes only part|partial surveys? (of the \w+ )?(was|were) (performed|carried out|conducted) by|Partial surveys were conducted by|A partial survey focusing|conducted a partial survey|village|seabed|Underwater",re.I)
def intensity2(mid):
    t=introtxt(mid,'en') or introtxt(mid,'he')
    allss=[x for x in sentences(t) if not GENERIC.search(x) and SURV.search(x)]
    excluded=[x for x in allss if NOTCOV.search(x) and (P_PART.search(x) or P_FULL.search(x))]
    ss=[x for x in allss if not NOTCOV.search(x)]
    out={}
    for cls,p in (('partial',P_PART),('full',P_FULL),('systematic',P_SYS)):
        h=[x for x in ss if p.search(x)]
        if h: out[cls]=h
    for cls in ('partial','full','systematic'):
        if cls in out: return cls,out[cls][0][:250],out,excluded,len(t)
    return 'unknown','',out,excluded,len(t)

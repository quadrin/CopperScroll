"""Step 4 (plan §4): entry clause sets, background false-match probability, shuffled-entry null,
100 synthetic scrolls from Mishnah phrases, and where the F>=2 candidates sit."""
import sys, os, csv, json, pickle, math, collections, random
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix
from shapely.prepared import prep
from shapely.geometry import Point, box
sys.path.insert(0, os.path.dirname(__file__))
import asi_common as C
OUT = os.path.join(os.path.dirname(__file__), '..', 'outputs')
SEED = 20261205
K = pickle.load(open('/home/user/ll_cache.pkl', 'rb')); rows, sheets, landg = K['rows'], K['sheets'], K['landg']
SCOPE = os.environ.get('SCOPE', 'all')  # 'out' = Amendment 1 primary: out-of-corridor records and sheets only
allsheets = sheets
if SCOPE == 'out':
    rows = [r for r in rows if r['corridor'] == 'out']; sheets = {k: v for k, v in sheets.items() if v['corridor'] == 'out'}
    OUT = os.path.join(OUT, 'a1_out_of_corridor'); os.makedirs(OUT, exist_ok=True)
PH = os.path.join(os.path.dirname(__file__), '..', 'outputs', 'mishnah_phrases.csv')
DET = os.path.join(os.path.dirname(__file__), '..', 'outputs', 'detection_estimates.csv')
AT = C.ATOMS
A = np.array([[C.atoms(r['codes'])[a] for a in AT] for r in rows], dtype=bool)
WIN = np.array([r['window'] in ('y', 'partly') for r in rows])
def col(a): return A[:, AT.index(a)]
XY = np.array([[r['lat'] * C.KMLAT, r['lon'] * C.KMLON] for r in rows]); tree = cKDTree(XY)
# ---------- random points per class
lp = prep(landg); rng = np.random.default_rng(SEED)
CLS = ['full', 'systematic', 'partial', 'unknown']
def sample(cls, n=20000):
    sh = [s for s in sheets.values() if s['intensity'] == cls and s['land_km2'] > 0]
    w = np.array([s['land_km2'] for s in sh]); w = w / w.sum(); pts = []
    while len(pts) < n:
        s = sh[rng.choice(len(sh), p=w)]
        lat = rng.uniform(float(s['lat_lo']), float(s['lat_hi'])); lon = rng.uniform(float(s['lon_lo']), float(s['lon_hi']))
        if lp.contains(Point(lon, lat)): pts.append((lat, lon))
    return np.array(pts)
PTS = {c: sample(c) for c in CLS}
PTS['full+systematic'] = np.vstack([PTS['full'], PTS['systematic']])  # equal weights per class (20k each)
area = {c: sum(s['land_km2'] for s in sheets.values() if s['intensity'] == c) for c in CLS}
area['full+systematic'] = area['full'] + area['systematic']
def adj(pts, R):
    q = tree.query_ball_point(np.c_[pts[:, 0] * C.KMLAT, pts[:, 1] * C.KMLON], R)
    ind = [j for l in q for j in l]; ptr = np.cumsum([0] + [len(l) for l in q])
    return csr_matrix((np.ones(len(ind), dtype=np.int32), ind, ptr), shape=(len(pts), len(rows)))
ADJ = {(c, R): adj(PTS[c], R) for c in PTS for R in (1.0, 2.5, 5.0)}
recs_in_class = {c: np.array([r['intensity'] == c for r in rows]) for c in CLS}
recs_in_class['full+systematic'] = recs_in_class['full'] | recs_in_class['systematic']
# ---------- clause sets: list of OR-groups, ANDed
def match(S, date='any'):
    m = np.ones(len(rows), dtype=bool)
    for g in S:
        gm = np.zeros(len(rows), dtype=bool)
        for alt in g:  # alt = tuple of atoms ANDed (lets E58 use spring+spring_mouth)
            am = np.ones(len(rows), dtype=bool)
            for a in alt: am &= col(a)
            gm |= am
        m &= gm
    return m & WIN if date == 'win' else m
_cache = {}
def q(S, cls, R=2.5, date='any'):
    key = (repr(S), cls, R, date)
    if key not in _cache:
        m = match(S, date)
        _cache[key] = float(((ADJ[(cls, R)] @ m.astype(np.int32)) > 0).mean())
    return _cache[key]
def lam(S, cls, date='any'):
    m = match(S, date); return m[recs_in_class[cls]].sum() / area[cls]
# ---------- entries
lex = list(csv.DictReader(open(f'{C.REPO}/tables/landmark_lexicon_index.csv', encoding='utf-8-sig')))
TERM = {'mearah': ['cave'], 'qever': ['tomb'], 'beit_mishkav': ['tomb'], 'mishkan': ['tomb'], 'kokh': ['tomb', 'kokhim'],
        'nefesh': ['tomb', 'monumental'], 'yad': ['tomb', 'monumental'], 'bor': ['cistern'], 'shit': ['cistern'], 'shuhah': ['cistern'],
        'berekhah': ['pool'], 'ashiah': ['pool'], 'yam_basin': ['pool'], 'miqveh_tevilah': ['miqveh'], 'mayan': ['spring'], 'mabbua': ['spring'],
        'amud': ['pillar'], 'stoa': ['porch'], 'exedra': ['porch'], 'peristylon': ['porch']}
FEAT = ['miqveh', 'spring', 'tomb', 'cave', 'pool', 'cistern']
ENTRIES = [str(i) for i in range(1, 61)]; ENTRIES.insert(12, '12a')
terms = collections.defaultdict(set)
for x in lex:
    for e in x['entries_puech'].split():
        if e in ENTRIES: terms[e].add(x['term_id'])
SECB = {'25': ('E25', [[('cave',)], [('pillar',)], [('two_openings',)]]), '51': ('E51', [[('tomb',)], [('porch',)], [('pillar',)]]),
        '27': ('E27', [[('tomb',)], [('monumental',)]]), '55': ('E55', [[('pool',)], [('twin_pool',)]]),
        '58': ('E58', [[('spring_tunnel',), ('spring', 'spring_mouth')]]), '11': ('E11_E60', [[('pool',), ('cistern',)], [('tomb',)]]),
        '60': ('E11_E60', [[('pool',), ('cistern',)], [('tomb',)]])}
# shuffle representation: (feature atom, [qualifier atoms])
SHUF = {'25': ('cave', ['pillar', 'two_openings']), '51': ('tomb', ['porch', 'pillar']), '27': ('tomb', ['monumental']),
        '55': ('pool', ['twin_pool']), '58': ('spring', ['spring_mouth']), '11': ('pool', ['tomb']), '60': ('pool', ['tomb'])}
ent = []
for e in ENTRIES:
    ats = sorted(set(a for t in terms[e] for a in TERM.get(t, [])))
    if e in SECB:
        src, S = SECB[e]; f, qs = SHUF[e]; et = 'spring' if e == '58' else ('cistern_or_pool' if e in ('11', '60') else f)
    else:
        feats = [a for a in FEAT if a in ats]
        if not feats: ent.append(dict(entry=e, codable=False, terms=' '.join(sorted(terms[e])), atoms='+'.join(ats))); continue
        f = feats[0]; qs = [a for a in ats if a != f]; S = [[(a,)] for a in [f] + qs]; src = 'lexicon map'; et = f
    ent.append(dict(entry=e, codable=True, source=src, S=S, feat=f, quals=qs, type=et, terms=' '.join(sorted(terms[e])), atoms='+'.join([f] + qs)))
cod = [x for x in ent if x['codable']]
def Sof(f, qs): return [[(f,)]] + [[(a,)] for a in qs]
# ---------- real entries background
real_rows = []
for x in ent:
    r = dict(entry='E' + x['entry'].zfill(2), codable=x['codable'], clause_source=x.get('source', ''), atoms=x['atoms'], type=x.get('type', ''), lexicon_terms=x['terms'])
    if x['codable']:
        for c in CLS + ['full+systematic']:
            r[f'q25_{c}'] = round(q(x['S'], c), 4)
        r['q10_full+systematic'] = round(q(x['S'], 'full+systematic', 1.0), 4); r['q50_full+systematic'] = round(q(x['S'], 'full+systematic', 5.0), 4)
        r['q25_win_full+systematic'] = round(q(x['S'], 'full+systematic', 2.5, 'win'), 4)
        L = lam(x['S'], 'full+systematic'); r['lambda_per_km2_full+systematic'] = round(L, 5); r['q25_poisson_full+systematic'] = round(1 - math.exp(-L * math.pi * 2.5 ** 2), 4)
        r['matching_records_all_sheets'] = int(match(x['S']).sum())
    real_rows.append(r)
flds = sorted(set(k for r in real_rows for k in r), key=lambda k: list(real_rows[[i for i, r in enumerate(real_rows) if r['codable']][0]].keys()).index(k) if k in real_rows[[i for i, r in enumerate(real_rows) if r['codable']][0]] else 99)
with open(f'{OUT}/entry_clause_sets_background.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=flds); w.writeheader(); w.writerows(real_rows)
# ---------- Null 1: shuffled entries (1,000 permutations)
rr = random.Random(SEED)
feats = [x['feat'] for x in cod]; quals = [a for x in cod for a in x['quals']]; sizes = [len(x['quals']) for x in cod]
real_q = np.array([q(x['S'], 'full+systematic') for x in cod]); real_mean = real_q.mean()
real_type = collections.defaultdict(list)
for x, v in zip(cod, real_q): real_type[x['type']].append(v)
perm_means = []; perm_type = collections.defaultdict(list)
for it in range(1000):
    fs = feats[:]; qs = quals[:]; rr.shuffle(fs); rr.shuffle(qs); vals = []; k = 0; byt = collections.defaultdict(list)
    for x, f, n in zip(cod, fs, sizes):
        qq = [a for a in qs[k:k + n] if a != f]; k += n
        v = q(Sof(f, qq), 'full+systematic'); vals.append(v); byt[f].append(v)
    perm_means.append(np.mean(vals))
    for t, v in byt.items(): perm_type[t].append(np.mean(v))
perm_means = np.array(perm_means)
null1 = [dict(scope='all codable entries', n_entries=len(cod), real_mean_q25=round(real_mean, 4), perm_mean=round(perm_means.mean(), 4),
              perm_p025=round(np.percentile(perm_means, 2.5), 4), perm_p975=round(np.percentile(perm_means, 97.5), 4),
              share_perm_ge_real=round((perm_means >= real_mean).mean(), 4))]
for t, v in sorted(real_type.items()):
    pv = np.array(perm_type.get(t if t in FEAT else 'pool', [np.nan]))
    null1.append(dict(scope='type ' + t, n_entries=len(v), real_mean_q25=round(np.mean(v), 4), perm_mean=round(np.nanmean(pv), 4),
                      perm_p025=round(np.nanpercentile(pv, 2.5), 4), perm_p975=round(np.nanpercentile(pv, 97.5), 4), share_perm_ge_real=round(np.nanmean(pv >= np.mean(v)), 4)))
with open(f'{OUT}/null1_shuffled_entries.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(null1[0].keys())); w.writeheader(); w.writerows(null1)
# ---------- Null 2: 100 synthetic scrolls
ph = list(csv.DictReader(open(PH)))
pool_by = collections.defaultdict(list)
for p in ph: pool_by[p['type']].append(p)
ntype = collections.Counter(x['feat'] for x in cod)
syn = []; scroll_sum = []
for s in range(100):
    nhalf = 0; qs_ = []
    for t, n in sorted(ntype.items()):
        P = pool_by.get(t, [])
        draw = rr.sample(P, n) if len(P) >= n else [rr.choice(P) for _ in range(n)]
        for p in draw:
            ats = p['atoms'].split('+'); f = p['type']; qq = [a for a in ats if a != f]
            v = q(Sof(f, qq), 'full+systematic'); qs_.append(v); nhalf += v >= 0.5
            syn.append(dict(scroll=s + 1, type=t, mishnah_ref=p['ref'], atoms=p['atoms'], q25_fullsys=round(v, 4), with_replacement=len(P) < n))
    scroll_sum.append(dict(scroll=s + 1, n_entries=len(qs_), mean_q25=round(np.mean(qs_), 4), n_entries_q_ge_0_5=int(nhalf)))
with open(f'{OUT}/null2_synthetic_entries.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(syn[0].keys())); w.writeheader(); w.writerows(syn)
with open(f'{OUT}/null2_synthetic_scrolls.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(scroll_sum[0].keys())); w.writeheader(); w.writerows(scroll_sum)
det = {(e['feature'], e['intensity']): e for e in csv.DictReader(open(DET)) if e['scope'] in ('by_class', 'pooled')}
def pd_for(feat, cls):
    e = det.get((feat, cls))
    if e and e['status'] == 'estimate': return float(e['p_d']), f'{feat}/{cls}'
    e = det.get((feat, 'pooled'))
    if e and e['status'] == 'estimate': return float(e['p_d']), f'{feat}/pooled'
    return None, 'no estimable p_d'
fm = []
for t in sorted(ntype):
    v = np.array([x['q25_fullsys'] for x in syn if x['type'] == t])
    per_scroll = [np.mean([x['q25_fullsys'] for x in syn if x['type'] == t and x['scroll'] == s]) for s in range(1, 101)]
    rv = np.array([qv for x, qv in zip(cod, real_q) if x['feat'] == t])
    fm.append(dict(entry_type=t, n_real_entries=ntype[t], mishnah_phrase_pool=len(pool_by.get(t, [])), false_match_rate_q25=round(v.mean(), 4),
                   scroll_p025=round(np.percentile(per_scroll, 2.5), 4), scroll_p975=round(np.percentile(per_scroll, 97.5), 4),
                   share_synthetic_q_ge_0_5=round((v >= 0.5).mean(), 4), real_entries_mean_q25=round(rv.mean(), 4)))
    pdv, pdsrc = pd_for(t, 'pooled')
    fm[-1]['p_d_pooled'] = pdv if pdv else ''
    fm[-1]['false_match_rate_q25_star'] = round(float(np.mean([1 - math.exp(-(-math.log(1 - x) / pdv)) if x < 1 else 1 for x in v])), 4) if pdv else 'no estimable p_d'
with open(f'{OUT}/false_match_by_entry_type.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(fm[0].keys())); w.writeheader(); w.writerows(fm)
real_half = int((real_q >= 0.5).sum())
# ---------- candidates (plan §4.5)
places = {p['id']: p for p in json.load(open(f'{C.REPO}/atlas/app/atlas-data.json'))['places']}
rat = list(csv.DictReader(open(f'{C.REPO}/research/assessments/evidence_components/ratings.csv')))
ncand = collections.Counter(r['entry'] for r in rat)
def sheet_of(lat, lon):
    for s in allsheets.values():
        if float(s['lat_lo']) <= lat <= float(s['lat_hi']) and float(s['lon_lo']) <= lon <= float(s['lon_hi']): return s
synq = collections.defaultdict(list)
for x in syn: synq[x['type']].append(x['q25_fullsys'])
cand = []; E = {x['entry']: x for x in ent}
for r in rat:
    if r['F'] not in ('2', '3'): continue
    x = E[r['entry']]; p = places[r['candidate']]; haspt = p.get('lat') not in (None, 'None'); s = sheet_of(p['lat'], p['lon']) if haspt else None
    cls = s['intensity'] if s else 'full+systematic'; row = dict(entry='E' + r['entry'].zfill(2), candidate=r['candidate'], R=r['R'], P=r['P'], F=r['F'], D=r['D'], U=r['U'], label=r['label'],
          asi_sheet=s['map_num'] if s else 'none online', sheet_class=cls, codable=x['codable'], atoms=x['atoms'])
    if x['codable']:
        qq = q(x['S'], cls); pdv, pdsrc = pd_for(x['feat'], cls if cls in CLS else 'pooled')
        qs = 1 - math.exp(-(-math.log(1 - qq) / pdv)) if (pdv and qq < 1) else qq
        near_m = match(x['S'])[tree.query_ball_point([p['lat'] * C.KMLAT, p['lon'] * C.KMLON], 2.5)].any() if s else None
        N = ncand[r['entry']]
        row.update(q25=round(qq, 4), p_d_used=pdv if pdv else '', p_d_source=pdsrc, q25_star=round(qs, 4),
                   LR_upper=round(1 / qs, 2) if qs > 0 else 'inf', n_candidates_for_entry=N, p_LE=round(1 - (1 - qs) ** N, 4),
                   pct_among_synthetic_same_type=round(100 * np.mean(np.array(synq[x['feat']]) <= qq), 1) if synq[x['feat']] else '',
                   asi_record_within_2_5km_matches=('no atlas point' if not haspt else ('no ASI coverage' if s is None else ('yes' if near_m else 'no'))))
    cand.append(row)
cf = ['entry','candidate','R','P','F','D','U','label','asi_sheet','sheet_class','codable','atoms','q25','p_d_used','p_d_source','q25_star','LR_upper','n_candidates_for_entry','p_LE','pct_among_synthetic_same_type','asi_record_within_2_5km_matches']
with open(f'{OUT}/candidates_vs_background.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=cf); w.writeheader(); w.writerows(cand)
# ---------- §6 disagreements
dis = []
for c in cand:
    if not c['codable']:
        dis.append(dict(entry=c['entry'], candidate=c['candidate'], rule='—', grade=f"F{c['F']} U={c['U']}", number='not ASI-codable', note='LR not computable from ASI; the entry landmark has no codable atom')); continue
    lr = c['LR_upper'] if c['LR_upper'] != 'inf' else 1e9
    if lr < 3: dis.append(dict(entry=c['entry'], candidate=c['candidate'], rule='6.1 F>=2 & LR_upper<3', grade=f"F{c['F']}", number=f"LR_upper={c['LR_upper']} (q*={c['q25_star']})", note=''))
    if c['p_LE'] > 0.5: dis.append(dict(entry=c['entry'], candidate=c['candidate'], rule='6.2 F>=2 & p_LE>0.5', grade=f"F{c['F']}", number=f"p_LE={c['p_LE']} (N={c['n_candidates_for_entry']})", note=''))
    if c['U'] == 'not unique' and c['q25_star'] < 0.05: dis.append(dict(entry=c['entry'], candidate=c['candidate'], rule='6.3 U not unique & q*<0.05', grade='U not unique', number=f"q*={c['q25_star']}", note=''))
    if c['U'] == 'untested' and c['q25_star'] > 0.5: dis.append(dict(entry=c['entry'], candidate=c['candidate'], rule='6.3 U untested & q*>0.5', grade='U untested', number=f"q*={c['q25_star']}", note=''))
import re
LOWPD = {f: e for (f, c), e in det.items() if c == 'pooled' and float(e['p_d_hi']) < 0.5}
WORDS = {'miqveh': r'miqve|mikve|ritual bath', 'cave': r'\bcaves?\b', 'two_openings': r'two (openings|entrances)', 'pillar': r'pillar'}
for r in rat:
    txt = ' '.join(r[k] for k in ('F_basis', 'D_basis', 'U_basis'))
    for f in LOWPD:
        if f not in WORDS: continue
        for m in re.finditer(r'(?i)\bno\b[^.;]{0,80}(' + WORDS[f] + r')[^.;]{0,60}\b(reported|recorded|known|found)\b', txt):
            dis.append(dict(entry='E' + r['entry'].zfill(2), candidate=r['candidate'], rule='6.4 silence on low-p_d feature', grade=f"F{r['F']} D{r['D']}",
                            number=f"p_d({f}) upper 95% = {LOWPD[f]['p_d_hi']}", note=m.group(0)[:160]))
with open(f'{OUT}/disagreements.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['entry','candidate','rule','grade','number','note']); w.writeheader(); w.writerows(dis)
json.dump(dict(n_codable=len(cod), n_not_codable=len(ent) - len(cod), real_mean_q25=real_mean, real_entries_q_ge_0_5=real_half,
               synthetic_entries_q_ge_0_5_mean=float(np.mean([s['n_entries_q_ge_0_5'] for s in scroll_sum])),
               synthetic_q_ge_0_5_p025=float(np.percentile([s['n_entries_q_ge_0_5'] for s in scroll_sum], 2.5)),
               synthetic_q_ge_0_5_p975=float(np.percentile([s['n_entries_q_ge_0_5'] for s in scroll_sum], 97.5)),
               points_per_class=20000, seed=SEED, area_km2=area), open(f'{OUT}/step4_summary.json', 'w'), indent=1)
print(open(f'{OUT}/step4_summary.json').read())
for f in ('null1_shuffled_entries.csv', 'false_match_by_entry_type.csv', 'candidates_vs_background.csv', 'disagreements.csv'): print('==', f); print(open(f'{OUT}/{f}').read())

"""Sprint 2, Step 5: hierarchical chain model (LIKELIHOOD_PLAN_v2.md section 3).
Background = Sprint 1 Amendment 1 primary (out-of-corridor records, full+systematic sheets, seed 20261205).
Run: python3 -I s2_chain.py"""
import sys, os, csv, json, pickle, math, collections
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix
from shapely.prepared import prep
from shapely.geometry import Point
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import asi_common as C
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'outputs', 'sprint2'); os.makedirs(OUT, exist_ok=True)
S1 = os.path.join(HERE, '..', 'outputs', 'a1_out_of_corridor')
SEED = 20261205
# ---------------------------------------------------------------- setup copied from step4_lookelsewhere.py (SCOPE=out)
K = pickle.load(open('/home/user/ll_cache.pkl', 'rb')); rows, sheets, landg = K['rows'], K['sheets'], K['landg']
rows = [r for r in rows if r['corridor'] == 'out']; sheets = {k: v for k, v in sheets.items() if v['corridor'] == 'out'}
AT = C.ATOMS
A = np.array([[C.atoms(r['codes'])[a] for a in AT] for r in rows], dtype=bool)
def col(a): return A[:, AT.index(a)]
XY = np.array([[r['lat'] * C.KMLAT, r['lon'] * C.KMLON] for r in rows]); tree = cKDTree(XY)
lp = prep(landg); rng = np.random.default_rng(SEED)
def sample(cls, n=20000):
    sh = [s for s in sheets.values() if s['intensity'] == cls and s['land_km2'] > 0]
    w = np.array([s['land_km2'] for s in sh]); w = w / w.sum(); pts = []
    while len(pts) < n:
        s = sh[rng.choice(len(sh), p=w)]
        lat = rng.uniform(float(s['lat_lo']), float(s['lat_hi'])); lon = rng.uniform(float(s['lon_lo']), float(s['lon_hi']))
        if lp.contains(Point(lon, lat)): pts.append((lat, lon))
    return np.array(pts)
PTS = np.vstack([sample('full'), sample('systematic')])  # same draws as Sprint 1 (full, then systematic, first in the class loop)
def adj(pts, R):
    q = tree.query_ball_point(np.c_[pts[:, 0] * C.KMLAT, pts[:, 1] * C.KMLON], R)
    ind = [j for l in q for j in l]; ptr = np.cumsum([0] + [len(l) for l in q])
    return csr_matrix((np.ones(len(ind), dtype=np.int32), ind, ptr), shape=(len(pts), len(rows)))
RS = (1.0, 2.5, 5.0); ADJ = {R: adj(PTS, R) for R in RS}
def match(S):
    m = np.ones(len(rows), dtype=bool)
    for g in S:
        gm = np.zeros(len(rows), dtype=bool)
        for alt in g:
            am = np.ones(len(rows), dtype=bool)
            for a in alt: am &= col(a)
            gm |= am
        m &= gm
    return m
_near = {}
def near(S, R):
    k = (repr(S), R)
    if k not in _near: _near[k] = np.asarray((ADJ[R] @ match(S).astype(np.int32)) > 0).ravel()
    return _near[k]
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
SECB = {'25': [[('cave',)], [('pillar',)], [('two_openings',)]], '51': [[('tomb',)], [('porch',)], [('pillar',)]],
        '27': [[('tomb',)], [('monumental',)]], '55': [[('pool',)], [('twin_pool',)]], '58': [[('spring_tunnel',), ('spring', 'spring_mouth')]],
        '11': [[('pool',), ('cistern',)], [('tomb',)]], '60': [[('pool',), ('cistern',)], [('tomb',)]]}
SECB_FEAT = {'25': 'cave', '51': 'tomb', '27': 'tomb', '55': 'pool', '58': 'spring', '11': 'pool', '60': 'pool'}
ENT = {}
for e in ENTRIES:
    ats = sorted(set(a for t in terms[e] for a in TERM.get(t, [])))
    if e in SECB: ENT[e] = dict(codable=True, S=SECB[e], feat=SECB_FEAT[e], atoms='Section B set')
    else:
        feats = [a for a in FEAT if a in ats]
        if not feats: ENT[e] = dict(codable=False); continue
        f = feats[0]; qs = [a for a in ats if a != f]; ENT[e] = dict(codable=True, S=[[(a,)] for a in [f] + qs], feat=f, atoms='+'.join([f] + qs))
# regression check against Sprint 1
ref = {r['entry']: r for r in csv.DictReader(open(f'{S1}/entry_clause_sets_background.csv'))}
nbad = 0
for e, x in ENT.items():
    if x['codable']:
        q = round(float(near(x['S'], 2.5).mean()), 4); r = float(ref['E' + e.zfill(2)]['q25_full+systematic'])
        if abs(q - r) > 1e-4: nbad += 1; print('REGRESSION MISMATCH', e, q, r)
print('regression check: mismatches =', nbad)
assert nbad == 0
DET = {r['feature']: float(r['p_d']) for r in csv.DictReader(open(os.path.join(HERE, '..', 'outputs', 'detection_estimates.csv')))
       if r['scope'] == 'pooled' and r['status'] == 'estimate'}
def qstar(q, pd): return q if (pd is None or q >= 1) else 1 - (1 - q) ** (1 / pd)
def pd_of(members):
    v = [DET[ENT[m]['feat']] for m in members if ENT[m].get('feat') in DET]
    return max(v) if v else None
def qi(e, R=2.5): return float(near(ENT[e]['S'], R).mean())
def qJ(M, R=2.5):
    m = np.ones(len(PTS), dtype=bool)
    for e in M: m &= near(ENT[e]['S'], R)
    return float(m.mean())
def LR_single(e, R=2.5): return 1 / qstar(qi(e, R), pd_of([e]))
def LR_joint(M, R=2.5):
    qs = qstar(qJ(M, R), pd_of(M)); return (1 / qs if qs > 0 else float('inf')), qs
# ---------------------------------------------------------------- chains (plan 3.1)
CHAINS = {'Achor': ['1', '17'], 'Kohlit': ['4', '11', '15', '19', '60'], 'Secacah': ['20', '21', '22', '24'], 'Solomon': ['22', '23'],
          'Jericho': ['24', '29', '54'], 'Shaveh': ['36', '37'], 'Zadok': ['50', '51', '52'],
          'Kidron cluster (scholar-defined)': ['35', '48', '49', '50', '51', '52']}
RESTORED = {'Kohlit': '15', 'Jericho': '29', 'Zadok': '50', 'Solomon': '23', 'Kidron cluster (scholar-defined)': '50'}
def branches(name):
    yield 'primary', CHAINS[name]
    if name in RESTORED: yield f'without E{RESTORED[name]}', [m for m in CHAINS[name] if m != RESTORED[name]]
places = {p['id']: p for p in json.load(open(f'{C.REPO}/atlas/app/atlas-data.json'))['places']}
rat = list(csv.DictReader(open(f'{C.REPO}/research/assessments/evidence_components/ratings.csv')))
CAND = collections.defaultdict(list)
for r in rat:
    p = places.get(r['candidate'], {}); lat = p.get('lat'); lon = p.get('lon')
    pt = (float(lat), float(lon)) if lat not in (None, 'None', '') else None
    CAND[r['entry']].append(dict(cand=r['candidate'], F=r['F'], P=r['P'], R_=r['R'], D=r['D'], U=r['U'], pt=pt))
FRANK = {'3': 4, '2': 3, '1': 2, '0': 1, 'u': 0}
def state(F): return {'3': 'matched', '2': 'matched', '1': 'partial', '0': 'contradicted'}.get(F, 'unknown')
def anchors_for(members, R):
    pts = [(c['cand'], c['pt']) for m in members for c in CAND[m] if c['pt']]
    regions = []
    for cid, pt in pts:
        for reg in regions:
            if any(C.dkm(pt[0], pt[1], q[0], q[1]) <= R for _, q in reg):
                if cid not in [c for c, _ in reg]: reg.append((cid, pt))
                break
        else: regions.append([(cid, pt)])
    return regions
def placed(member, reg, R):
    best = None
    for c in CAND[member]:
        if c['pt'] and any(C.dkm(c['pt'][0], c['pt'][1], q[0], q[1]) <= R for _, q in reg):
            if best is None or FRANK.get(c['F'], 0) > FRANK.get(best['F'], 0): best = c
    return best
mem_rows, dep_rows, anc_rows, flag_rows = [], [], [], []
for name in CHAINS:
    for br, members in branches(name):
        cod = [m for m in members if ENT[m]['codable']]
        for m in members:
            if br == 'primary':
                mem_rows.append(dict(chain=name, entry='E' + m.zfill(2), codable=ENT[m]['codable'], atoms=ENT[m].get('atoms', ''),
                                     q25=round(qi(m), 4) if ENT[m]['codable'] else '', p_d=pd_of([m]) or '' if ENT[m]['codable'] else '',
                                     LR_upper_if_matched=round(LR_single(m), 2) if ENT[m]['codable'] else '',
                                     register_candidates='; '.join(f"{c['cand']} (R{c['R_']} P{c['P']} F{c['F']} D{c['D']})" for c in CAND[m])))
        if len(cod) >= 2:
            for R in RS:
                lj, qs = LR_joint(cod, R); prod = float(np.prod([qi(m, R) for m in cod]))
                dep_rows.append(dict(chain=name, branch=br, R_km=R, codable_members='+'.join('E' + m.zfill(2) for m in cod),
                                     q_joint=round(qJ(cod, R), 5), prod_q=round(prod, 5), dependence_ratio=round(qJ(cod, R) / prod, 2) if prod > 0 else '',
                                     LR_upper_if_all_matched=round(lj, 2), naive_product_LR=round(float(np.prod([LR_single(m, R) for m in cod])), 2)))
        elif br == 'primary':
            dep_rows.append(dict(chain=name, branch=br, R_km=2.5, codable_members='+'.join('E' + m.zfill(2) for m in cod),
                                 q_joint='', prod_q='', dependence_ratio='', LR_upper_if_all_matched='fewer than 2 codable members', naive_product_LR=''))
        R = 2.5; regs = anchors_for(members, R); N = len(regs)
        for reg in regs:
            st = {}
            for m in members:
                c = placed(m, reg, R)
                st[m] = dict(c=c, state=state(c['F']) if c else 'not placed')
            pl = [m for m in members if st[m]['state'] != 'not placed']
            if len(pl) < 2 and N > 1:
                pass  # still scored, but a single-member anchor is not a chain anchor
            M = [m for m in pl if st[m]['state'] == 'matched' and ENT[m]['codable']]
            singles = {m: LR_single(m) for m in M}
            if M:
                lrs, qs = LR_joint(M); ple = 1 - (1 - qs) ** N
            else: lrs, qs, ple = 1.0, None, None
            naive = float(np.prod(list(singles.values()))) if singles else 1.0
            mx = max(singles.values()) if singles else 1.0
            beats = bool(M) and len(M) >= 2 and lrs >= 3 and ple is not None and ple < 0.5 and lrs > mx
            strong = {}
            for m in pl:
                c = st[m]['c']
                if st[m]['state'] == 'matched' and ENT[m]['codable'] and singles[m] >= 3: strong[m] = f'feature LR {singles[m]:.1f}'
                elif c['P'] in ('2', '3'): strong[m] = f"P{c['P']}"
                elif st[m]['state'] == 'matched' and not ENT[m]['codable']: strong[m] = 'F>=2, strength not measurable (not ASI-codable)'
            anc_rows.append(dict(chain=name, branch=br, anchor_region=' | '.join(sorted(set(c for c, _ in reg))), n_anchor_regions=N,
                                 placed=' '.join(f"E{m.zfill(2)}:{st[m]['state']}(F{st[m]['c']['F']} P{st[m]['c']['P']})" for m in pl),
                                 n_placed=len(pl), matched_codable='+'.join('E' + m.zfill(2) for m in M),
                                 LR_single_each=' '.join(f'E{m.zfill(2)}={v:.2f}' for m, v in singles.items()),
                                 LR_naive_product=round(naive, 2), LR_shared=round(lrs, 2), q_star_joint=round(qs, 4) if qs is not None else '',
                                 p_LE=round(ple, 4) if ple is not None else '', max_single_LR=round(mx, 2), shared_beats_independent=beats,
                                 strong_members=' '.join(f'E{m.zfill(2)}[{v}]' for m, v in strong.items()),
                                 note='' if M else 'no matched codable member: rests on name repetition only'))
            if len(pl) < 2: continue
            for j in pl:
                c = st[j]['c']; weak = (not ENT[j]['codable']) or st[j]['state'] in ('partial', 'unknown') or (st[j]['state'] == 'matched' and ENT[j]['codable'] and singles.get(j, 1) < 3)
                if not weak or j in strong: continue
                others = {k: v for k, v in strong.items() if k != j}
                if len(others) == 1:
                    k = list(others)[0]
                    M2 = [m for m in M if m != k]; lr2 = LR_joint(M2)[0] if M2 else 1.0
                    otherP = any(st[m]['c']['P'] in ('2', '3') for m in pl if m not in (j, k))
                    if lr2 < 3 and not otherP:
                        flag_rows.append(dict(chain=name, branch=br, anchor_region=anc_rows[-1]['anchor_region'], weak_entry='E' + j.zfill(2),
                                              weak_state=f"{st[j]['state']} (F{c['F']} P{c['P']}), codable={ENT[j]['codable']}",
                                              propped_by='E' + k.zfill(2), strength=others[k], flag='propped up by a single strong neighbour',
                                              LR_shared_without_neighbour=round(lr2, 2)))
                elif len(others) == 0:
                    flag_rows.append(dict(chain=name, branch=br, anchor_region=anc_rows[-1]['anchor_region'], weak_entry='E' + j.zfill(2),
                                          weak_state=f"{st[j]['state']} (F{c['F']} P{c['P']}), codable={ENT[j]['codable']}",
                                          propped_by='', strength='', flag='unsupported by any neighbour', LR_shared_without_neighbour=''))
def wr(fn, rr):
    if not rr: open(f'{OUT}/{fn}', 'w').write('none\n'); return
    with open(f'{OUT}/{fn}', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rr[0])); w.writeheader(); w.writerows(rr)
wr('chain_members.csv', mem_rows); wr('chain_dependence.csv', dep_rows); wr('chain_anchor_scores.csv', anc_rows); wr('chain_propping_flags.csv', flag_rows)
for fn in ('chain_dependence.csv', 'chain_anchor_scores.csv', 'chain_propping_flags.csv'):
    print('==', fn); print(open(f'{OUT}/{fn}').read())

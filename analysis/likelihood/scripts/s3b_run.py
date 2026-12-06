"""v3b run: synthetic scrolls from Onomasticon/Josephus mentions, T1-T5, pi_null, LR', M test."""
import sys, os, csv, json, math, random, collections, statistics
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, '/home/user/s3b'); sys.path.insert(0, '/home/user/copperscroll/analysis/likelihood/scripts')
import s3b_common as C, s3b_atoms as AT
import asi_common as AC, asi_rules as AR
OUT = os.environ.get('OUT', '/home/user/s3b/out'); os.makedirs(OUT, exist_ok=True)
SEED = 20261206; NS = 1000; NTOK = 50
REPO = '/home/user/copperscroll'
log = {}
# ---------------- ASI records (all sheets), Section B coding unchanged
d, recs = AC.load_asi(); AR.d = d; M = AC.maps()
rows = []
for (mid, rid), r in recs.items():
    if mid not in M: continue
    c = AR.code(r); a = AC.atoms(c)
    rows.append(dict(mid=mid, corridor=M[mid]['corridor'], lat=r['lat'], lon=r['lon'], atoms=a))
ATOMS = AC.ATOMS
A = np.array([[r['atoms'][x] for x in ATOMS] for r in rows], dtype=bool)
XY = np.array([[r['lat'] * AC.KMLAT, r['lon'] * AC.KMLON] for r in rows]); tree = cKDTree(XY)
OUTC = np.array([r['corridor'] == 'out' for r in rows])
log['asi_records_all_sheets'] = len(rows); log['asi_sheets'] = len(M)
SHEETS = [(float(m['lat_lo']), float(m['lat_hi']), float(m['lon_lo']), float(m['lon_hi']), m['corridor']) for m in M.values()]
def on_sheet(lat, lon, scope='all'):
    return any(a <= lat <= b and c <= lon <= e and (scope == 'all' or cor == 'out') for a, b, c, e, cor in SHEETS)
def recmask(S):  # S: list of OR-groups of AND-tuples, as Sprint 1
    m = np.ones(len(rows), dtype=bool)
    for g in S:
        gm = np.zeros(len(rows), dtype=bool)
        for alt in g:
            am = np.ones(len(rows), dtype=bool)
            for x in alt: am &= A[:, ATOMS.index(x)]
            gm |= am
        m &= gm
    return m
_mc = {}
def matched(S, pts, scope='all', R=2.5):
    key = repr(S) + scope
    if key not in _mc: _mc[key] = recmask(S) & (OUTC if scope == 'out' else True)
    m = _mc[key]
    for lat, lon in pts:
        if not on_sheet(lat, lon, scope): continue
        idx = tree.query_ball_point([lat * AC.KMLAT, lon * AC.KMLON], R)
        if any(m[i] for i in idx): return True
    return False
def anysheet(pts, scope='all'): return any(on_sheet(a, b, scope) for a, b in pts)
# ---------------- search allowance N
rt = list(csv.DictReader(open(f'{REPO}/research/assessments/evidence_components/ratings.csv', encoding='utf-8-sig')))
cnt = collections.Counter(r['entry'] for r in rt); NALLOW = int(math.floor(statistics.median(cnt.values())))
log['search_allowance_N'] = NALLOW; log['ratings_rows'] = len(rt); log['ratings_entries'] = len(cnt)
# ---------------- mentions
G, P = C.build_gaz()
pid_ll = {}
for k, lst in G.items():
    for (pid, lat, lon, src, lab) in lst: pid_ll[pid] = (lat, lon)
import re
OB = [json.loads(l) for l in open('/home/user/openbibleinfo/bible-geocoding-data/data/ancient.jsonl')]
BIBKEYS = set()
for o in OB:
    for nm in [o['friendly_id']] + list((o.get('translation_name_counts') or {}).keys()):
        k = C.key(re.sub(r'\s*\d+$', '', nm))
        if len(k) >= 3: BIBKEYS.add(k)
BIB_FALSE = {'Alexandrium'}  # key collision with Alexandria (Egypt); logged
def biblical(name, places):
    if name in BIB_FALSE: return False
    if C.key(name) in BIBKEYS: return True
    return False
def load(src):
    Ms = json.load(open(f'/home/user/s3b/{src}_mentions.json')); out = []
    for m in Ms:
        f, q, _ = AT.code(m['ctx'])
        same = [p for p in m['places']][:NALLOW]
        pts = [pid_ll[p] for p in same]
        out.append(dict(src=src.upper(), name=m['name'], pid=m['places'][0], lat=m['lat'], lon=m['lon'], gsrc=m['gsrc'], pts=pts, feat=f, quals=sorted(q),
                        region=C.region(m['lat'], m['lon']), bib=biblical(m['name'], m['places'])))
    return out
POOL = {'ONO': load('ono'), 'JOS': load('jos')}
for k, v in POOL.items():
    log[f'{k}_mentions'] = len(v); log[f'{k}_with_feature'] = sum(1 for x in v if x['feat'])
    log[f'{k}_feature_mix'] = dict(collections.Counter(x['feat'] for x in v if x['feat']))
    log[f'{k}_region_mix'] = dict(collections.Counter(x['region'] for x in v))
    log[f'{k}_biblical_mention_share'] = round(sum(x['bib'] for x in v) / len(v), 3)
    log[f'{k}_gaz_source'] = dict(collections.Counter(x['gsrc'] for x in v))
# token-level T5 (cached by pid+S)
_t5 = {}
def t5(tok, scope='all'):
    if not tok['feat']: return None
    if not anysheet(tok['pts'], scope): return None
    S = [[(tok['feat'],)]] + [[(x,)] for x in tok['quals']]
    k = (tok['pid'], repr(S), scope)
    if k not in _t5: _t5[k] = matched(S, tok['pts'], scope)
    return _t5[k]
# ---------------- synthetic scrolls
rng = random.Random(SEED)
def draw(model):
    toks = []
    for _ in range(NTOK):
        src = model if model in ('ONO', 'JOS') else rng.choice(['ONO', 'JOS'])
        toks.append(rng.choice(POOL[src]))
    return toks
def nn_order(toks):
    rem = list(range(len(toks))); cur = rem.pop(rng.randrange(len(rem))); order = [cur]
    while rem:
        a = toks[cur]; j = min(rem, key=lambda i: C.dkm(a['lat'], a['lon'], toks[i]['lat'], toks[i]['lon'])); rem.remove(j); order.append(j); cur = j
    return [toks[i] for i in order]
def runs(labs): return sum(labs[i] == labs[i + 1] for i in range(len(labs) - 1))
def run_excess(labs, nperm=200):
    r0 = runs(labs); rr = random.Random(len(labs) * 7919 + r0)
    ex = []
    for _ in range(nperm):
        l = labs[:]; rr.shuffle(l); ex.append(runs(l))
    return r0 - float(np.mean(ex))
K_SCROLL = 17  # region-coded entries in the v2 G5c sequence
def stats(toks):
    pids = [t['pid'] for t in toks]
    T1 = (len(pids) - len(set(pids))) / len(pids)
    names = {}
    for t in toks: names[t['pid']] = t['bib']
    T2 = sum(names.values()) / len(names)
    sub = sorted(rng.sample(range(len(toks)), K_SCROLL))
    T3 = run_excess([toks[i]['region'] for i in sub])
    T3full = run_excess([t['region'] for t in toks])
    feats = collections.Counter(t['feat'] for t in toks)
    return T1, T2, T3, T3full, feats
res = {}; tokens_C3 = []; scrolls_C3O1 = []
for model in ('ONO', 'JOS', 'MIX'):
    for order in ('O1', 'O2'):
        T = []
        for s in range(NS):
            toks = draw(model)
            if order == 'O2': toks = nn_order(toks)
            T.append(stats(toks))
            if model == 'MIX' and order == 'O1': tokens_C3.extend(toks); scrolls_C3O1.append(toks)
        res[(model, order)] = T
def pct(a, q): return float(np.percentile(a, q))
summ = {}
for (model, order), T in res.items():
    lab = {'ONO': 'C1', 'JOS': 'C2', 'MIX': 'C3'}[model] + '-' + order
    for i, nm in enumerate(['T1_repeat', 'T2_biblical', 'T3_runs_excess_k17', 'T3_runs_excess_all50']):
        a = [t[i] for t in T]
        summ[f'{lab}|{nm}'] = dict(mean=round(float(np.mean(a)), 4), p5=round(pct(a, 5), 4), p50=round(pct(a, 50), 4), p95=round(pct(a, 95), 4))
    fm = collections.Counter()
    for t in T: fm.update(t[4])
    tot = sum(fm.values()); summ[f'{lab}|T4_feature_mix'] = {str(k): round(v / tot, 4) for k, v in fm.most_common()}
json.dump(summ, open(f'{OUT}/synthetic_summary.json', 'w'), indent=1)
np.savez_compressed(f'{OUT}/synthetic_stats.npz', **{f"{m}_{o}": np.array([t[:4] for t in T]) for (m, o), T in res.items()})
# ---------------- pi_null(S) for Sprint 1 F>=2 codable rows
CAND = list(csv.DictReader(open(f'{REPO}/analysis/likelihood/outputs/a1_out_of_corridor/candidates_vs_background.csv')))
SECB = {'E11': [[('pool',), ('cistern',)], [('tomb',)]], 'E16': [[('pool',)]], 'E25': [[('cave',)], [('pillar',)], [('two_openings',)]], 'E26': [[('cave',)]],
        'E27': [[('tomb',)], [('monumental',)]], 'E29': [[('pool',)]], 'E48': [[('tomb',)], [('monumental',)]], 'E55': [[('pool',)], [('twin_pool',)]]}
RARITY = {a: int(A[:, ATOMS.index(a)].sum()) for a in ATOMS}
log['asi_atom_counts_all_sheets'] = RARITY
def carriers(S, toks):
    feats = {alt[0] for alt in S[0]} if len(S[0]) > 1 else {S[0][0][0]}
    quals = [g[0][0] for g in S[1:]]
    # E11: feature group is pool|cistern, qualifier tomb (a tomb word in the same window counts as the tomb qualifier)
    out = []
    for t in toks:
        if t['feat'] is None: continue
        have = {t['feat']} | set(t['quals'])
        if t['feat'] in feats and all(q in have for q in quals): out.append(t)
    return out
def tok_match(S, t, scope='all'):
    if not anysheet(t['pts'], scope): return None
    k = (t['pid'], repr(S), scope)
    if k not in _t5: _t5[k] = matched(S, t['pts'], scope)
    return _t5[k]
pirows = []
for entry, S in SECB.items():
    for scope in ('all', 'out'):
        S_used = S; reduced = ''
        car = [t for t in carriers(S, tokens_C3) if tok_match(S, t, scope) is not None]
        if len(car) < 30 and len(S) > 2:
            quals = sorted([g[0][0] for g in S[1:]], key=lambda a: RARITY[a])
            S_used = [S[0], [(quals[0],)]]; reduced = 'reduced to feature + rarest qualifier'
            car = [t for t in carriers(S_used, tokens_C3) if tok_match(S_used, t, scope) is not None]
        if len(car) < 30 and len(S_used) > 1:
            S_used = [S[0]]; reduced = (reduced + '; ' if reduced else '') + 'reduced to feature atom only'
            car = [t for t in carriers(S_used, tokens_C3) if tok_match(S_used, t, scope) is not None]
        k = sum(tok_match(S, t, scope) for t in car)  # match is always tested against the entry's full S
        pi = k / len(car) if car else float('nan')
        pirows.append(dict(entry=entry, scope=scope, S=repr(S), carriers_S=repr(S_used), reduced=reduced, n_tokens=len(car),
                           n_distinct_places=len({t['pid'] for t in car}), matched=k, pi_null=round(pi, 4) if car else ''))
with open(f'{OUT}/pi_null.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(pirows[0])); w.writeheader(); w.writerows(pirows)
# alternative estimate with no reduction: share of ALL feature-carrying tokens on ASI sheets near which S matches
alt = []
for entry, S in SECB.items():
    for scope in ('all', 'out'):
        feats = {a[0] for a in S[0]}
        car = [t for t in tokens_C3 if t['feat'] in feats and anysheet(t['pts'], scope)]
        k = sum(tok_match(S, t, scope) for t in car)
        alt.append(dict(entry=entry, scope=scope, n_tokens=len(car), matched=k, pi_feature_carriers=round(k / len(car), 4) if car else ''))
with open(f'{OUT}/pi_null_feature_carriers.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(alt[0])); w.writeheader(); w.writerows(alt)
# ---------------- LR' rows
PI = {(r['entry'], r['scope']): r for r in pirows}; PIA = {(r['entry'], r['scope']): r for r in alt}
lr = []
for c in CAND:
    if c['codable'] != 'True' or c['F'] not in ('2', '3'): continue
    e = c['entry']; pr = PI.get((e, 'all')); pa = PIA.get((e, 'all'))
    pd = float(c['p_d_used']) if c['p_d_used'] else 1.0
    pi = float(pr['pi_null']) if pr and pr['pi_null'] != '' else float('nan')
    lrp = pd / pi if pi and pi == pi and pi > 0 else float('inf')
    lr.append(dict(entry=e, candidate=c['candidate'], atoms=c['atoms'], q_star=c['q25_star'], LR_upper_sprint1=c['LR_upper'], p_d=pd,
                   p_d_flag='' if c['p_d_used'] else 'no estimable p_d: 1 used', pi_null=pr['pi_null'] if pr else '', pi_reduced=pr['reduced'] if pr else '',
                   pi_n_tokens=pr['n_tokens'] if pr else '', LR_prime_upper=round(lrp, 3) if lrp != float('inf') else 'inf (no match in null)',
                   one_over_pi=round(1 / pi, 3) if pi and pi == pi and pi > 0 else 'inf', pi_feature_carriers=pa['pi_feature_carriers'] if pa else '',
                   flag_explainable_by_real_place=bool(lrp < 3), ratio_pi_to_qstar=round(pi / float(c['q25_star']), 3) if pi == pi and c['q25_star'] else ''))
with open(f'{OUT}/lr_prime.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(lr[0])); w.writeheader(); w.writerows(lr)
# ---------------- scroll-level M test
Mobs = sum(1 for c in CAND if c['codable'] == 'True' and c['asi_record_within_2_5km_matches'] == 'yes')
ent_cod = list(csv.DictReader(open(f'{REPO}/analysis/likelihood/outputs/a1_out_of_corridor/entry_clause_sets_background.csv')))
ncod = sum(1 for r in ent_cod if r['codable'] == 'True')
Mnull = []
for toks in scrolls_C3O1:
    cod = [t for t in toks if t['feat'] and anysheet(t['pts'])]
    pick = cod[:ncod]
    Mnull.append(sum(bool(t5(t)) for t in pick))
log['M_observed'] = Mobs; log['n_codable_entries'] = ncod
log['M_null'] = dict(mean=round(float(np.mean(Mnull)), 3), p5=pct(Mnull, 5), p50=pct(Mnull, 50), p95=pct(Mnull, 95), share_zero=round(sum(m == 0 for m in Mnull) / len(Mnull), 3))
# token-level match rate (T5) overall
t5all = [t5(t) for t in tokens_C3]; t5v = [x for x in t5all if x is not None]
log['T5_C3_tokens_codable_on_sheet'] = len(t5v); log['T5_C3_match_rate'] = round(sum(t5v) / len(t5v), 4) if t5v else None
t5o = [t5(t, 'out') for t in tokens_C3]; t5o = [x for x in t5o if x is not None]
log['T5_C3_match_rate_out_of_corridor'] = round(sum(t5o) / len(t5o), 4) if t5o else None
# comparable M: entries whose register candidate lies on an ASI sheet (all-sheets Sprint 1 file, sensitivity)
CANDV = list(csv.DictReader(open(f'{REPO}/analysis/likelihood/outputs/v1_all_sheets/candidates_vs_background.csv')))
cov = collections.defaultdict(list)
for c in CANDV:
    if c['codable'] == 'True' and c['asi_record_within_2_5km_matches'] in ('yes', 'no'): cov[c['entry']].append(c['asi_record_within_2_5km_matches'] == 'yes')
n_cov = len(cov); M_all = sum(any(v) for v in cov.values())
codtok = [t for t in tokens_C3 if t['feat'] and anysheet(t['pts'])]
rr = random.Random(SEED + 1); Mn = []
for _ in range(10000):
    Mn.append(sum(bool(t5(t)) for t in rr.sample(codtok, n_cov)))
log['M_all_sheets_sensitivity'] = dict(entries_with_candidate_on_sheet=n_cov, M=M_all, null_mean=round(float(np.mean(Mn)), 3), null_p5=pct(Mn, 5), null_p95=pct(Mn, 95),
    p_ge=round(float(np.mean([m >= M_all for m in Mn])), 4), p_le=round(float(np.mean([m <= M_all for m in Mn])), 4))
# literal M null under the a1 scope (out-of-corridor records), n = entries with a candidate on an out-of-corridor sheet in the a1 file
cov1 = collections.defaultdict(list)
for c in CAND:
    if c['codable'] == 'True' and c['asi_record_within_2_5km_matches'] in ('yes', 'no'): cov1[c['entry']].append(c['asi_record_within_2_5km_matches'] == 'yes')
codtok_o = [t for t in tokens_C3 if t['feat'] and anysheet(t['pts'], 'out')]
Mo = [sum(bool(t5(t, 'out')) for t in rr.sample(codtok_o, len(cov1))) for _ in range(10000)]
log['M_a1_literal'] = dict(entries_with_candidate_row=len(cov1), M=sum(any(v) for v in cov1.values()), null_mean=round(float(np.mean(Mo)), 3), null_p5=pct(Mo, 5), null_p95=pct(Mo, 95),
    note="a1 counts only out-of-corridor ASI records. The all-sheets file finds a matching record near 6 of these 7 entries' candidates, so every a1 'no' here comes from excluding corridor records, not from an absent feature")
# post-hoc sensitivity (not in the plan): pi_name(S) = share of ALL C3 name tokens on a sheet near which S matches, whatever the source text says
pn = []
names_on = [t for t in tokens_C3 if anysheet(t['pts'])]
for entry, S in SECB.items():
    k = sum(tok_match(S, t) for t in names_on)
    pn.append(dict(entry=entry, S=repr(S), n_tokens=len(names_on), n_distinct_places=len({t['pid'] for t in names_on}), matched=k, pi_name=round(k / len(names_on), 4)))
with open(f'{OUT}/pi_name_posthoc.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(pn[0])); w.writeheader(); w.writerows(pn)
log['carrier_distinct_places'] = {r['entry']: r['n_distinct_places'] for r in pirows if r['scope'] == 'all'}
json.dump(log, open(f'{OUT}/run_log.json', 'w'), indent=1, default=str)
print(json.dumps(log, indent=1, default=str)[:4000])

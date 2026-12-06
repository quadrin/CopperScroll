"""Part A2/A3: KZ 2003 units against ASI 101/102/105/106 with chance correction (plan §2 A2)."""
import json, pickle, csv, sys, math, random, collections
import numpy as np
units_f, asi_f, porch_f, out_dir = sys.argv[1:5]
U = json.load(open(units_f)); K = pickle.load(open(asi_f, 'rb'))
porch_ok = set(json.load(open(porch_f))['primary'])
SH = ('101', '102', '105', '106')
R = [r for r in K['rows'] if r['map_num'] in SH]
BB = {m['map_num']: tuple(float(m[k]) for k in ('lat_lo', 'lat_hi', 'lon_lo', 'lon_hi')) for m in K['maps'].values() if m['map_num'] in SH}
lat = np.array([r['lat'] for r in R]); lon = np.array([r['lon'] for r in R])
A = {f: np.array([bool(r['A'][f]) for r in R]) for f in ('tomb', 'kokhim', 'porch', 'pillar')}
A['porch_or_pillar'] = A['porch'] | A['pillar']; A['any'] = np.ones(len(R), bool)
def inside(la, lo): return any(a <= la <= b and c <= lo <= d for a, b, c, d in BB.values())
def hits(la, lo, rkm):
    d = np.hypot((lat - la) * 110.6, (lon - lo) * 94.7); return d <= rkm
for u in U: u['porch'] = int(u['unit_id'] in porch_ok)
FEATS = {'tomb': 'tomb', 'kokhim': 'kokhim', 'porch': 'porch'}
rng = random.Random(20261206)
def displaced(u, n=200):
    out = []
    for _ in range(n):
        for _t in range(50):
            th = rng.uniform(0, 2 * math.pi); dk = rng.uniform(1, 3)
            la = u['lat'] + dk * math.sin(th) / 110.6; lo = u['lon'] + dk * math.cos(th) / 94.7
            if inside(la, lo): out.append((la, lo)); break
    return out
for u in U: u['disp'] = displaced(u)
rows = []
for rkm in (0.075, 0.15, 0.30):
    for u in U:
        h = hits(u['lat'], u['lon'], rkm)
        rec = dict(unit_id=u['unit_id'], sheet=u['sheet'], r_km=rkm, tomb=u['tomb'], kokhim=u['kokhim'], porch=u['porch'], site_detected=int(h.any()))
        for f in ('tomb', 'kokhim', 'porch', 'porch_or_pillar'):
            rec[f'desc_{f}'] = int((h & A[f]).any())
            rec[f'chance_{f}'] = round(float(np.mean([(hits(a, b, rkm) & A[f]).any() for a, b in u['disp']])), 4)
        rec['chance_site'] = round(float(np.mean([hits(a, b, rkm).any() for a, b in u['disp']])), 4)
        rec['asi_within'] = ';'.join(f"{R[i]['map_num']}/{R[i]['site_num']}" for i in np.where(h)[0])[:120]
        rows.append(rec)
with open(f'{out_dir}/kz_asi_pairs.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
from scipy.stats import beta
def jeff(k, n): return (beta.ppf(.025, k + .5, n - k + .5) if k > 0 else 0.0, beta.ppf(.975, k + .5, n - k + .5) if k < n else 1.0)
brng = np.random.default_rng(20261206)
est = []
def corr(sub, col, ccol):
    po = np.mean([x[col] for x in sub]); pc = np.mean([x[ccol] for x in sub]); return po, pc, (po - pc) / (1 - pc) if pc < 1 else float('nan')
for rkm in (0.075, 0.15, 0.30):
    for feat, dcol in (('tomb', 'tomb'), ('kokhim', 'kokhim'), ('porch', 'porch'), ('porch', 'porch_or_pillar'), ('site', None)):
        for scope in ('101', '102', '105', '106', 'Kloner sheets 102+105+106', 'pooled'):
            sub = [x for x in rows if x['r_km'] == rkm and (feat == 'site' or x[feat]) and (scope == 'pooled' or x['sheet'] == scope or (scope.startswith('Kloner') and x['sheet'] in ('102', '105', '106')))]
            if not sub: continue
            col, ccol = ('site_detected', 'chance_site') if feat == 'site' else (f'desc_{dcol}', f'chance_{dcol}')
            po, pc, pdc = corr(sub, col, ccol)
            bs = []
            for _ in range(2000):
                s = [sub[i] for i in brng.integers(0, len(sub), len(sub))]
                # redo the displacement draw: resample each unit's chance indicator from a binomial on its own displaced rate
                o = np.mean([x[col] for x in s]); c = np.mean([brng.binomial(200, x[ccol]) / 200 for x in s])
                bs.append((o - c) / (1 - c) if c < 1 else np.nan)
            lo_, hi_ = np.nanpercentile(bs, [2.5, 97.5])
            k = sum(x[col] for x in sub); jl, jh = jeff(k, len(sub))
            est.append(dict(r_km=rkm, feature=feat if dcol in (None, feat) else f'{feat} (porch or pillar atom)', scope=scope, n=len(sub), k_obs=k, p_obs=round(po, 3), p_obs_lo=round(jl, 3), p_obs_hi=round(jh, 3),
                            p_chance=round(pc, 3), p_d_corrected=round(pdc, 3), p_d_corr_lo=round(max(lo_, -1), 3), p_d_corr_hi=round(min(hi_, 1), 3), status='estimate' if len(sub) >= 10 else 'too few'))
with open(f'{out_dir}/kz_detection_estimates.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(est[0].keys())); w.writeheader(); w.writerows(est)
for e in est:
    if e['r_km'] == 0.15 or e['scope'] == 'pooled': print(e)

"""Follow-up to Sprint 2 (5 Dec 2026): the E48 + E51 Kidron anchor against a Jerusalem-local background.
Sprint 2 scored chains against the out-of-corridor background (LR ceiling 127 for E48 + E51 at 2.5 km).
This asks the same question inside the ASI Jerusalem sheet (map 102 bounding box), using all records.
Run: python3 -I s2_kidron_local_background.py"""
import os, sys, pickle, json, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import asi_common as C
K = pickle.load(open('/home/user/ll_cache.pkl', 'rb')); rows = K['rows']
AT = C.ATOMS; A = np.array([[C.atoms(r['codes'])[a] for a in AT] for r in rows], bool)
col = lambda a: A[:, AT.index(a)]
m48 = col('tomb') & col('monumental'); m51 = col('tomb') & col('porch') & col('pillar')
tree = cKDTree(np.array([[r['lat'] * C.KMLAT, r['lon'] * C.KMLON] for r in rows]))
rng = np.random.default_rng(20261205)
P = np.c_[rng.uniform(31.762718, 31.852854, 20000) * C.KMLAT, rng.uniform(35.210249, 35.315913, 20000) * C.KMLON]
def near(m, R):
    return np.array([m[l].any() if l else False for l in tree.query_ball_point(P, R)])
out = {}
for R in (1.0, 2.5):
    a, b = near(m48, R), near(m51, R)
    out[f'R{R}'] = dict(q48=round(a.mean(), 4), q51=round(b.mean(), 4), q_joint=round((a & b).mean(), 4), LR_upper_joint=round(1 / (a & b).mean(), 2))
anc = (31.77701 * C.KMLAT, 35.23928 * C.KMLON)  # atlas point jer_kidron_mon
for nm, m in (('E48_tomb_monumental', m48), ('E51_tomb_porch_pillar', m51)):
    out[f'{nm}_records_within_2_5km_of_jer_kidron_mon'] = [f"ASI {rows[i]['map_num']}/{rows[i]['site_num']}" for i in tree.query_ball_point(anc, 2.5) if m[i]]
    out[f'{nm}_records_all_ASI'] = int(m.sum()); out[f'{nm}_records_on_sheet_102'] = int(sum(m[i] for i, r in enumerate(rows) if r['map_num'] == '102'))
os.makedirs(os.path.join(os.path.dirname(__file__), '..', 'outputs', 'sprint2'), exist_ok=True)
json.dump(out, open(os.path.join(os.path.dirname(__file__), '..', 'outputs', 'sprint2', 'kidron_local_background.json'), 'w'), indent=1)
print(json.dumps(out, indent=1))

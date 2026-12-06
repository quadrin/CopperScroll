import sys, json, random, numpy as np, collections
sys.path.insert(0, '/home/user/s3b'); import s3b_common as C
OUT = '/home/user/s3b/out'
Z = np.load(f'{OUT}/synthetic_stats.npz')
def rank(a, x): a = np.asarray(a); return dict(lt=round(float((a < x).mean()), 4), le=round(float((a <= x).mean()), 4))
def q(a, p): return round(float(np.percentile(a, p)), 4)
def runs(l): return sum(l[i] == l[i + 1] for i in range(len(l) - 1))
def excess(l, n=2000, seed=1):
    r = random.Random(seed); e = []
    for _ in range(n): x = l[:]; r.shuffle(x); e.append(runs(x))
    return runs(l) - float(np.mean(e)), float(np.mean(e))
SC = dict(T1=0.28, T2_lexicon=0.50, T2_openbible=18 / 36)
v2seq = 'JDS JDS JDS JDS JDS JDS JDS JDS JER JER JDS JER JER JDS JER N N'.split()
ex_v2, e_v2 = excess(v2seq)
coord = 'JDS JDS O JER JER JDS JER N N'.split()  # E24 E29 E44 E48 E49 E54 E55 E57 E58, consensus points only
ex_c, e_c = excess(coord)
out = {'scroll': dict(T1=SC['T1'], T2_openbible=round(SC['T2_openbible'], 4), T2_lexicon_v2=0.5, T3_v2_runs=runs(v2seq), T3_v2_expected=round(e_v2, 3), T3_v2_excess=round(ex_v2, 3),
                      T3_coord_runs=runs(coord), T3_coord_expected=round(e_c, 3), T3_coord_excess=round(ex_c, 3))}
C3O1 = Z['MIX_O1']; C3O2 = Z['MIX_O2']; C1 = Z['ONO_O1']; C2 = Z['JOS_O1']
t1 = C3O1[:, 0]; out['T1'] = dict(scroll=0.28, C3O1_p5=q(t1, 5), C3O1_p95=q(t1, 95), rank=rank(t1, 0.28), C1_median=q(C1[:, 0], 50),
    a_holds=bool(0.28 > q(t1, 95)), b_holds=bool(q(t1, 5) <= 0.28 <= q(t1, 95)))
x = SC['T2_openbible']; out['T2'] = dict(scroll=round(x, 4), C2_p95=q(C2[:, 1], 95), C1_p5=q(C1[:, 1], 5), C3O1_p5=q(C3O1[:, 1], 5), C3O1_p50=q(C3O1[:, 1], 50), rank_C1=rank(C1[:, 1], x), rank_C2=rank(C2[:, 1], x),
    a_holds=bool(x <= q(C2[:, 1], 95)), b_holds=bool(x >= q(C1[:, 1], 5)))
t3 = C3O1[:, 2]; out['T3'] = dict(scroll_excess_v2=round(ex_v2, 3), C3O1_p5=q(t3, 5), C3O1_p95=q(t3, 95), rank=rank(t3, ex_v2), C3O2_p5=q(C3O2[:, 2], 5), C3O2_p95=q(C3O2[:, 2], 95), rank_O2=rank(C3O2[:, 2], ex_v2),
    a_holds=bool(ex_v2 > q(t3, 95)), b_holds=bool(q(t3, 5) <= ex_v2 <= q(t3, 95)), inside_O2_range=bool(q(C3O2[:, 2], 5) <= ex_v2 <= q(C3O2[:, 2], 95)))
# coordinate version needs k=9 subsamples: re-simulate quickly from the mention pools (regions only)
P = {s: [(m['places'][0], C.region(m['lat'], m['lon']), m['lat'], m['lon']) for m in json.load(open(f'/home/user/s3b/{s}_mentions.json'))] for s in ('ono', 'jos')}
r = random.Random(20261206)
def draw(): return [r.choice(P[r.choice(['ono', 'jos'])]) for _ in range(50)]
def nn(t):
    rem = list(range(len(t))); cur = rem.pop(r.randrange(len(rem))); o = [cur]
    while rem:
        j = min(rem, key=lambda i: C.dkm(t[cur][2], t[cur][3], t[i][2], t[i][3])); rem.remove(j); o.append(j); cur = j
    return [t[i] for i in o]
e1 = []; e2 = []
for s in range(1000):
    t = draw(); idx = sorted(r.sample(range(50), 9)); e1.append(excess([t[i][1] for i in idx], 200, s)[0])
    t = nn(t); idx = sorted(r.sample(range(50), 9)); e2.append(excess([t[i][1] for i in idx], 200, s)[0])
out['T3_coordinate_regions_k9'] = dict(scroll_excess=round(ex_c, 3), C3O1_p5=q(e1, 5), C3O1_p95=q(e1, 95), rank=rank(e1, ex_c), C3O2_p5=q(e2, 5), C3O2_p95=q(e2, 95), rank_O2=rank(e2, ex_c))
json.dump(out, open(f'{OUT}/votes.json', 'w'), indent=1); print(json.dumps(out, indent=1))

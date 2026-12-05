"""Plan §5.1 + A1.5: value of information ranking with sensitivity on uninformed probabilities."""
import csv, os, itertools
from scipy.stats import kendalltau
OUT = os.path.join(os.path.dirname(__file__), '..', 'outputs')
rows = list(csv.DictReader(open(f'{OUT}/voi_inputs.csv')))
def score(r, unf=None, cap=1.0):
    def p(v, basis): return unf if (unf is not None and basis.startswith('uninformed')) else float(v)
    p1 = p(r['p_o1'], r['p_o1_basis']); p2 = 1 - p1
    d1 = float(r['delta_o1']); d2 = float(r['delta_o2'])
    if 'capped' in r['delta_o2_basis']: d2 = cap
    ps = p(r['p_settle'], r['p_settle_basis'])
    return ps * (p1 * d1 + p2 * d2)
base = [score(r) for r in rows]
out = []
order = sorted(range(len(rows)), key=lambda i: -base[i])
sens = {}
for lab, kw in (('unf0.25', dict(unf=0.25)), ('unf0.75', dict(unf=0.75)), ('cap2', dict(cap=2.0))):
    s = [score(r, **kw) for r in rows]; sens[lab] = s
for rank, i in enumerate(order, 1):
    r = rows[i]
    out.append(dict(rank=rank, item=r['item'], rows_touched=r['rows_touched'], expected_shift_bans=round(base[i] / float(r['p_settle']), 3),
                    p_settle=r['p_settle'], score=round(base[i], 3), score_unf025=round(sens['unf0.25'][i], 3), score_unf075=round(sens['unf0.75'][i], 3), score_cap2=round(sens['cap2'][i], 3), access=r['access']))
taus = {lab: round(float(kendalltau(base, s).statistic), 3) for lab, s in sens.items()}
with open(f'{OUT}/voi_ranking.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)
    f.write(f"# Kendall tau vs primary: {taus}\n")
for o in out: print(o['rank'], o['item'][:40], o['score'], o['score_unf025'], o['score_unf075'], o['score_cap2'])
print(taus)

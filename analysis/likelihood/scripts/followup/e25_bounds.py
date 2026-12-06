"""Part B3 (plan §3 B3) and A3 sensitivity: E25 bounds and tomb-entry q* with KZ p_d. Inputs are counts from the hand-match tables."""
import csv, os
from scipy.stats import beta
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'outputs', 'followup')
def jeff(k, n): return (beta.ppf(.025, k + .5, n - k + .5) if k > 0 else 0.0, beta.ppf(.975, k + .5, n - k + .5) if k < n else 1.0)
rows = []
# qualifier p_d
Q = {'two_openings | identified (same+possible)': (0, 5), 'two_openings | all on-sheet pairs': (0, 7), 'two_openings | same only': (0, 1),
     'pillar | all on-sheet pairs': (0, 2), 'pillar | identified': (0, 0)}
for k, (x, n) in Q.items():
    lo, hi = jeff(x, n) if n else (float('nan'), float('nan'))
    rows.append(dict(quantity=f'p_d {k}', k=x, n=n, point=round(x / n, 3) if n else '', lo=round(lo, 3), hi=round(hi, 3)))
p_cave, p_cave_lo, p_cave_hi = 0.37, 0.28, 0.46   # Sprint 1 pooled cave p_d
p2_hi = jeff(0, 5)[1]; pp_hi = jeff(0, 2)[1]
q = 0.0338
def qstar(q, p): return 1.0 if p <= 0 else min(1.0, 1 - (1 - q) ** (1 / p))
cases = [('1 Sprint 1 rule (cave p_d only)', p_cave), ('2a joint, point estimates (0 qualifiers described)', p_cave * 0 * 0),
         ('2b joint, upper ends (best case for detection)', p_cave_hi * p2_hi * pp_hi), ('2c joint, cave point x qualifier upper ends', p_cave * p2_hi * pp_hi)]
for lab, p in cases:
    for qlab, qq in (('q25 full+systematic 0.0338', q), ('read-corrected q/16', q / 16)):
        qs = qstar(qq, p)
        rows.append(dict(quantity=f'E25 {lab}; {qlab}', k='', n='', point=round(qs, 4), lo=round(p, 4), hi=round(1 / qs, 2)))
with open(f'{OUT}/e25_bounds.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['quantity', 'k', 'n', 'point', 'lo', 'hi']); w.writeheader(); w.writerows(rows)
# tomb entries (A3 sensitivity) using Sprint 1 q25 full+systematic and KZ corrected p_d at 150 m (pooled)
bg = {r['entry']: r for r in csv.DictReader(open(os.path.join(os.path.dirname(__file__), '..', '..', 'outputs', 'a1_out_of_corridor', 'entry_clause_sets_background.csv')))}
pd = {'tomb': 0.978, 'kokhim': 0.934, 'porch': 7 / 9}
t = []
for e in ('E02', 'E27', 'E48', 'E51', 'E56'):
    r = bg[e]; qq = float(r['q25_full+systematic']); atoms = r['atoms'].split('+')
    best = max((a for a in atoms if a in pd), key=lambda a: pd[a])
    qs = qstar(qq, pd[best])
    t.append(dict(entry=e, atoms=r['atoms'], q25=qq, atom_used=best, p_d=round(pd[best], 3), q_star=round(qs, 4), LR_upper_uncorrected=round(1 / qq, 2), LR_upper_corrected=round(1 / qs, 2)))
with open(f'{OUT}/tomb_qstar_sensitivity.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(t[0].keys())); w.writeheader(); w.writerows(t)
for r in rows: print(r)
for r in t: print(r)

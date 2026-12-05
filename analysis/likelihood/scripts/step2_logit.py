"""Plan §3.2: logistic model detect ~ feature + intensity on cells with n >= 10 (primary radius / identity)."""
import csv, os, collections, numpy as np, statsmodels.api as sm
from scipy.stats import chi2
OUT = os.path.join(os.path.dirname(__file__), '..', 'outputs')
P = [p for p in csv.DictReader(open(f'{OUT}/detection_pairs.csv')) if p['r_km'] in ('0.3', 'identity')]
cnt = collections.Counter((p['feature'], p['intensity']) for p in P)
keep = [p for p in P if cnt[(p['feature'], p['intensity'])] >= 10]
cls = sorted(set(p['intensity'] for p in keep)); fts = sorted(set(p['feature'] for p in keep))
print('cells kept', sorted((k, v) for k, v in cnt.items() if v >= 10))
def X(ps, with_int=True):
    rows = []
    for p in ps:
        r = [1.0] + [float(p['feature'] == f) for f in fts[1:]]
        if with_int: r += [float(p['intensity'] == c) for c in cls[1:]]
        rows.append(r)
    return np.array(rows)
y = np.array([float(p['feature_described']) for p in keep])
m1 = sm.Logit(y, X(keep)).fit(disp=0); m0 = sm.Logit(y, X(keep, False)).fit(disp=0)
lr = 2 * (m1.llf - m0.llf); df = len(cls) - 1
names = ['intercept(' + fts[0] + ',' + cls[0] + ')'] + ['feature=' + f for f in fts[1:]] + ['intensity=' + c for c in cls[1:]]
ci = m1.conf_int()
with open(f'{OUT}/detection_logit.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['term', 'coef', 'se', 'lo95_wald', 'hi95_wald', 'odds_ratio'])
    for n, b, s, (lo, hi) in zip(names, m1.params, m1.bse, ci): w.writerow([n, round(b, 3), round(s, 3), round(lo, 3), round(hi, 3), round(np.exp(b), 3)])
    w.writerow(['LR test intensity', round(lr, 3), f'df={df}', f'p={chi2.sf(lr, df):.4f}', '', ''])
    w.writerow(['n', len(keep), '', '', '', ''])
print(open(f'{OUT}/detection_logit.csv').read())

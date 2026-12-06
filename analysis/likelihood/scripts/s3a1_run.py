"""Plan v3a Amendment 1 run: Babatha / Nahal Hever stratum (BH) added to Class AJ.

Imports s3a_run (which imports s2_generator unchanged). Adds BH from
outputs/sprint2_followup_a1/bh_amounts.csv and runs the Amendment 1 §4 table.
"""
import os, sys, csv, json, math, collections, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import s3a_run as v  # builds Class AJ exactly as in the v3a run
g = v.g
from scipy.stats import beta as betad

OUT = os.path.join(HERE, '..', 'outputs', 'sprint2_followup_a1')
subprocess.run(['git', '-C', g.REPO, 'checkout', '--', 'analysis/likelihood/outputs/sprint2/amount_text_check.csv'], check=False)

BH_ROWS = [r for r in csv.DictReader(open(f'{OUT}/bh_amounts.csv', encoding='utf-8')) if r['include'] == '1']

def add(code, rows, value_key='lead'):
    g.CS[code] = [dict(lead=float(r[value_key]), sub=r['has_subunit'] == '1', doc=r['dossier'], notation=r['notation']) for r in rows]
    return code

# AJ amounts were page-checked on printed editions in v3a (grade P). Build AJ copies for the P+I runs.
AJ = v.AJ
FULL = dict(BH=lambda r: True, BH_sem=lambda r: r['stratum'] == 'BH_sem', BH_grk=lambda r: r['stratum'] != 'BH_sem')
for name, f in FULL.items():
    add(name, [r for r in BH_ROWS if f(r)])
    add(name + '_PI', [r for r in BH_ROWS if f(r) and r['grade'] in ('P', 'I')])
    add(name + '_first', [r for r in BH_ROWS if f(r)], 'first_written_value')
    add(name + '_noflag', [r for r in BH_ROWS if f(r) and not r['flag']])
add('BH_sign', [r for r in BH_ROWS if r['notation'] in ('sign', 'both')])

CLS = {
    'R3s': ['BH'], 'R3p': AJ + ['BH'], 'R3sem': AJ + ['BH_sem'],
    'R4p': g.CLASS_A + AJ + ['BH'], 'R4e_p': AJ + ['BH', 'G_eleph'],
    'R3s_PI': ['BH_PI'], 'R3p_PI': AJ + ['BH_PI'], 'R3sem_PI': AJ + ['BH_sem_PI'],
}

def slice_typo(classes, ge10_only):
    K = N = 0
    for c in classes:
        for r in g.CS[c]:
            x = r['lead']
            if x != int(x): continue
            if ge10_only and not g.ge10(x): continue
            N += 1; K += x in g.TYPO
    ci = [round(float(betad.ppf(q, K + .5, N - K + .5)), 4) for q in (.025, .975)]
    return K, N, ci

def n_ge10(classes):
    return sum(g.ge10(r['lead']) for c in classes for r in g.CS[c])

def run(name, scroll_list, classes, **kw):
    r = v.g1x(name, scroll_list, classes, **kw)
    am = v.scroll(scroll_list, kw.get('sign_only', False)); leads = [x['lead'] for x in am if x['lead'] == int(x['lead'])]
    sk = sum(x in g.TYPO for x in leads if g.ge10(x)); sn = sum(g.ge10(x) for x in leads)
    K, N, ci = slice_typo(classes, True)
    r.update(doc_n_ge10=n_ge10(classes), thin=n_ge10(classes) < 30,
             typo_ge10_scroll=f'{sk}/{sn}', typo_ge10_doc=f'{K}/{N}', typo_ge10_ci_doc=ci,
             typo_ge10_scroll_in_doc_ci=ci[0] <= sk / sn <= ci[1])
    return r

if __name__ == '__main__':
    R = []
    r0 = v.g1x("R0'", 'L-S2', g.CLASS_A)
    v.g1x('R1', 'L-plate', g.CLASS_A); v.g1x('R2', 'L-S2', AJ)  # same call order as the v3a run, so the Monte Carlo stream matches
    r0v = v.g1x("R3 (v3a)", 'L-plate', AJ)
    ok = (round(r0['log10BF_ab'], 2), round(r0['log10BF_ac'], 2), round(r0['log10BF_cb'], 2)) == (7.44, 0.92, 6.52) and \
         (round(r0v['log10BF_ab'], 2), round(r0v['log10BF_ac'], 2), round(r0v['log10BF_cb'], 2)) == (6.49, 1.14, 5.36)
    print("R0'", r0['log10BF_ab'], r0['log10BF_ac'], r0['log10BF_cb'], '| v3a R3', r0v['log10BF_ab'], r0v['log10BF_ac'], r0v['log10BF_cb'], 'OK' if ok else 'FAIL')
    R += [dict(r0, regression_ok=ok), dict(r0v, regression_ok=ok)]
    if not ok:
        json.dump(R, open(f'{OUT}/g1_runs.json', 'w'), indent=1, ensure_ascii=False); sys.exit("R0' failed")
    R.append(run('R3s', 'L-plate', CLS['R3s']))
    R.append(run('R3p', 'L-plate', CLS['R3p']))
    R.append(run('R3sem', 'L-plate', CLS['R3sem']))
    R.append(run("R4'", 'L-plate', CLS['R4p']))
    R.append(run("R4e'", 'L-plate', CLS['R4e_p']))
    R.append(run("R5'", 'L-plate', CLS['R3p'], cap_B_to_A=True))
    R.append(run("R6'", 'L-plate-Milik', CLS['R3p']))
    R.append(run("R8'", 'L-plate', v.AJ_SIGN + ['BH_sign'], sign_only=True))
    for k in ('R3s_PI', 'R3p_PI', 'R3sem_PI'):
        if sum(len(g.CS[c]) for c in CLS[k]) > 0: R.append(run('R-PI ' + k[:-3], 'L-plate', CLS[k]))
    R.append(run('S-unit (R3p)', 'L-plate', AJ + ['BH_first']))
    R.append(run('POSTHOC no-flag (R3p)', 'L-plate', AJ + ['BH_noflag']))
    strata = {}
    for lab, cl in (('BH', ['BH']), ('BH_sem', ['BH_sem']), ('BH_grk', ['BH_grk']), ('BH_PI', ['BH_PI']), ('AJ', AJ), ('AJ+BH', AJ + ['BH']),
                    ('AJ+BH_sem', AJ + ['BH_sem']), ('E', ['G_eleph'])):
        st = {}
        for s in ('round', 'myriad', 'typo'):
            dc = g.doc_counts(cl, s); K = sum(x[0] for x in dc.values()); N = sum(x[1] for x in dc.values()); st[s] = f'{K}/{N}'
        k10, n10, ci10 = slice_typo(cl, True); st['typo_ge10'] = f'{k10}/{n10}'; st['typo_ge10_ci'] = ci10
        st['n_amounts'] = sum(len(g.CS[c]) for c in cl); st['n_ge10'] = n_ge10(cl)
        st['docs_or_dossiers'] = sorted(g.doc_counts(cl, 'typo'))
        strata[lab] = st
    json.dump(dict(runs=R, strata=strata, R7='not run: commodity amounts were not extracted'), open(f'{OUT}/g1_runs.json', 'w'), indent=1, ensure_ascii=False)
    keys = ['run', 'scroll_list', 'a_classes', 'round_k', 'round_n', 'typo_k', 'typo_n', 'log10BF_ab', 'log10BF_ac', 'log10BF_cb', 'log10BF_ab_round_only',
            'log10BF_ab_myriad_only', 'w_hat_posterior_mean', 'beta_A_round', 'beta_A_round_method', 'beta_B_round', 'typo_A', 'typo_ci_A', 'typo_rate_scroll', 'G1d_vote',
            'doc_n_ge10', 'thin', 'typo_ge10_scroll', 'typo_ge10_doc', 'typo_ge10_ci_doc', 'typo_ge10_scroll_in_doc_ci']
    with open(f'{OUT}/g1_runs.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=keys, extrasaction='ignore'); w.writeheader(); w.writerows(R)
    for r in R: print({k: r.get(k) for k in keys if k not in ('scroll_list', 'a_classes')})
    print(json.dumps({k: {kk: vv for kk, vv in s.items() if kk != 'docs_or_dossiers'} for k, s in strata.items()}, indent=0))

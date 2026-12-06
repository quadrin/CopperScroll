"""Plan v3a Amendment 2 run: stratum MKH (Masada, Ketef Jericho, Hebrew deeds) added to AJ+BH.

Imports s3a1_run (which imports s3a_run and s2_generator unchanged). Reads
outputs/sprint2_followup_a2/mkh_amounts.csv (reconciled coding) and runs the A2 §4 table.
"""
import os, sys, csv, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import s3a1_run as a1
v = a1.v; g = a1.g
OUT = os.path.join(HERE, '..', 'outputs', 'sprint2_followup_a2')
ROWS = list(csv.DictReader(open(f'{OUT}/mkh_amounts.csv', encoding='utf-8')))
INC = [r for r in ROWS if r['include'] == '1']
SENS = [r for r in ROWS if r['include'] == '1' or (r['kj001_sens'] == '1' and r['total'] != '1')]
SENS_T = [r for r in ROWS if r['include'] == '1' or r['kj001_sens'] == '1']  # also the 21 total, as in the first pass
add = a1.add
add('MKH', INC); add('MKH_PI', [r for r in INC if r['grade'] in ('P', 'I')])
add('MKH_first', INC, 'first_written_value'); add('MKH_sign', [r for r in INC if r['notation'] in ('sign', 'both')])
add('MKH_pre70', [r for r in INC if r['pre70'] == '1'])
add('MKH_kjsens', SENS); add('MKH_kjsens_T', SENS_T)
for s in ('MKH_mas', 'MKH_kj', 'MKH_heb27', 'MKH_heb2'):
    add(s, [r for r in INC if r['stratum'] == s])
AJ = v.AJ
BASE = AJ + ['BH']
CLS = {'R3m': ['MKH'], 'R3q': BASE + ['MKH'], 'R3qsem': AJ + ['BH_sem', 'MKH'],
       'R4': g.CLASS_A + BASE + ['MKH'], 'R4e': BASE + ['MKH', 'G_eleph'],
       'PI_R3m': ['MKH_PI'], 'PI_R3q': AJ + ['BH_PI', 'MKH_PI'], 'PI_R3qsem': AJ + ['BH_sem_PI', 'MKH_PI']}
run = a1.run

if __name__ == '__main__':
    R = []
    r0 = v.g1x('R0"', 'L-S2', g.CLASS_A)
    v.g1x('R1', 'L-plate', g.CLASS_A); v.g1x('R2', 'L-S2', AJ)
    r0v = v.g1x('R3 (v3a)', 'L-plate', AJ)
    run('R3s (A1)', 'L-plate', ['BH'])
    r0p = run('R3p (A1)', 'L-plate', BASE)
    t = lambda r: (round(r['log10BF_ab'], 3), round(r['log10BF_ac'], 3), round(r['log10BF_cb'], 3))
    ok = t(r0) == (7.441, 0.922, 6.519) and t(r0v) == (6.494, 1.138, 5.356) and t(r0p) == (5.902, 1.234, 4.668)
    print('R0"', t(r0), t(r0v), t(r0p), 'OK' if ok else 'FAIL')
    R += [dict(r0, regression_ok=ok), dict(r0v, regression_ok=ok), dict(r0p, regression_ok=ok)]
    if not ok:
        json.dump(R, open(f'{OUT}/g1_runs.json', 'w'), indent=1, ensure_ascii=False); sys.exit('R0" failed')
    if sum(len(g.CS[c]) for c in CLS['R3m']) and any(g.ge10(x['lead']) for x in g.CS['MKH']):
        R.append(run('R3m', 'L-plate', CLS['R3m']))
    else:
        print('R3m: MKH has no amount >= 10; standalone G1a/G1b not computed (rates reported in strata)')
    R.append(run('R3q', 'L-plate', CLS['R3q']))
    R.append(run('R3qsem', 'L-plate', CLS['R3qsem']))
    R.append(run('R4"', 'L-plate', CLS['R4']))
    R.append(run('R4e"', 'L-plate', CLS['R4e']))
    R.append(run('R5"', 'L-plate', CLS['R3q'], cap_B_to_A=True))
    R.append(run('R6"', 'L-plate-Milik', CLS['R3q']))
    R.append(run('R8"', 'L-plate', v.AJ_SIGN + ['BH_sign', 'MKH_sign'], sign_only=True))
    for k in ('PI_R3q', 'PI_R3qsem'):
        if sum(len(g.CS[c]) for c in CLS[k]) > 0: R.append(run('R-PI ' + k[3:], 'L-plate', CLS[k]))
    R.append(run('S-unit" (R3q)', 'L-plate', AJ + ['BH_first', 'MKH_first']))
    R.append(run('SENS KJ001 items as money (R3q)', 'L-plate', BASE + ['MKH_kjsens']))
    R.append(run('SENS KJ001 items + total 21 (first pass, R3q)', 'L-plate', BASE + ['MKH_kjsens_T']))
    strata = {}
    for lab, cl in (('MKH', ['MKH']), ('MKH_mas', ['MKH_mas']), ('MKH_kj', ['MKH_kj']), ('MKH_heb27', ['MKH_heb27']), ('MKH_heb2', ['MKH_heb2']),
                    ('MKH_PI', ['MKH_PI']), ('pre70', ['MKH_pre70']), ('AJ+BH', BASE), ('AJ+BH+MKH', CLS['R3q']), ('AJ+BH_sem+MKH', CLS['R3qsem']),
                    ('AJ+BH+MKH_kjsens', BASE + ['MKH_kjsens']), ('E', ['G_eleph'])):
        st = {}
        for s in ('round', 'myriad', 'typo'):
            dc = g.doc_counts(cl, s); K = sum(x[0] for x in dc.values()); N = sum(x[1] for x in dc.values()); st[s] = f'{K}/{N}'
        k, n, ci = a1.slice_typo(cl, False); st['typo_full'] = f'{k}/{n}'; st['typo_full_ci'] = ci
        k, n, ci = a1.slice_typo(cl, True); st['typo_ge10'] = f'{k}/{n}'; st['typo_ge10_ci'] = ci
        st['n_amounts'] = sum(len(g.CS[c]) for c in cl); st['n_ge10'] = a1.n_ge10(cl)
        strata[lab] = st
    json.dump(dict(runs=R, strata=strata, R7='not run: commodity amounts were not extracted', R_4q='not run: Q1 default (excluded)'),
              open(f'{OUT}/g1_runs.json', 'w'), indent=1, ensure_ascii=False)
    keys = ['run', 'round_k', 'round_n', 'typo_k', 'typo_n', 'log10BF_ab', 'log10BF_ac', 'log10BF_cb', 'typo_A', 'typo_ci_A', 'typo_rate_scroll', 'G1d_vote',
            'doc_n_ge10', 'thin', 'typo_ge10_scroll', 'typo_ge10_doc', 'typo_ge10_ci_doc', 'typo_ge10_scroll_in_doc_ci']
    with open(f'{OUT}/g1_runs.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=keys, extrasaction='ignore'); w.writeheader(); w.writerows(R)
    for r in R: print({k: r.get(k) for k in keys})
    print(json.dumps(strata, indent=0, ensure_ascii=False))

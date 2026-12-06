"""Plan v3a run: Judaean documentary baseline (Class AJ) for G1a/G1b/G1d.

Reuses s2_generator.py unchanged (statistics, beta fit, Monte Carlo). Adds Class AJ from
outputs/sprint2_followup_a/aj_amounts.csv and runs R0-R6, R4e and R8 of the frozen plan.
R7 (commodity and count branches) is not run: commodity amounts were not extracted.
"""
import os, sys, csv, json, math, collections, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import s2_generator as g  # import writes outputs/sprint2/amount_text_check.csv; restored below if changed
from scipy.stats import beta as betad

OUT = os.path.join(HERE, '..', 'outputs', 'sprint2_followup_a')
REPO = g.REPO
subprocess.run(['git', '-C', REPO, 'checkout', '--', 'analysis/likelihood/outputs/sprint2/amount_text_check.csv'], check=False)

# ---------------------------------------------------------------- Class AJ
AJ_ROWS = list(csv.DictReader(open(f'{OUT}/aj_amounts.csv', encoding='utf-8')))
AJ_CODES = ['AJ_idum', 'AJ_mur', 'AJ_herod', 'AJ_qum']
for c in AJ_CODES: g.CS[c] = []
g.CS['AJ_idum_sign'] = []; g.CS['AJ_mur_sign'] = []
for r in AJ_ROWS:
    if r['include'] != 'True' or r['unit_group'] != 'money': continue
    rec = dict(lead=float(r['lead']), sub=r['has_subunit'] == 'True', doc=r['doc'], notation=r['notation'])
    g.CS[r['class_code']].append(rec)
    if r['notation'] == 'sign': g.CS[r['class_code'] + '_sign'].append(rec)
AJ = AJ_CODES; AJ_SIGN = ['AJ_idum_sign', 'AJ_mur_sign']
A = g.CLASS_A; AJE = AJ + ['G_eleph']; AUAJ = A + AJ

# dossier table
dz = collections.defaultdict(lambda: dict(texts=set(), n=0, ge10=0, round=0, typo=0))
for r in AJ_ROWS:
    if r['include'] != 'True': continue
    d = dz[(r['class_code'], r['doc'])]; v = float(r['lead'])
    d['texts'].add(r['text']); d['n'] += 1; d['ge10'] += g.ge10(v); d['round'] += g.is_round(v); d['typo'] += v in g.TYPO
with open(f'{OUT}/aj_dossiers.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['class_code', 'doc_or_dossier', 'texts', 'n_amounts', 'n_ge10', 'n_round', 'n_typo'])
    for (c, k), d in sorted(dz.items()): w.writerow([c, k, ' '.join(sorted(d['texts'])), d['n'], d['ge10'], d['round'], d['typo']])

# ---------------------------------------------------------------- scroll lists
NOTATION = {(a['entry'], a['line']): a['notation'] for a in g.AM}
def scroll(list_name, sign_only=False):
    rows = [r for r in g.amount_list('primary') if r['weight']]
    if list_name == 'L-S2': rows = [r for r in rows if r['entry'] not in ('45', '53', '57')]
    if list_name == 'L-plate-Milik':
        rows = [dict(r, value=11.0, lead=11.0) if r['entry'] == '45' else r for r in rows]
    if sign_only: rows = [r for r in rows if NOTATION[(r['entry'], r['line'])] == 'sign']
    return rows

def typo_ci(classes):
    dc = g.doc_counts(classes, 'typo'); K = sum(v[0] for v in dc.values()); N = sum(v[1] for v in dc.values())
    return K, N, [round(float(betad.ppf(q, K + .5, N - K + .5)), 4) for q in (.025, .975)]

def g1x(run, list_name, aclasses, bclasses=g.CLASS_B, cap_B_to_A=False, sign_only=False):
    am = scroll(list_name, sign_only); leads = [r['lead'] for r in am]
    kr = sum(g.is_round(x) for x in leads); nr = sum(g.ge10(x) for x in leads)
    km = sum(x >= 10000 for x in leads); nm = len(leads)
    kt = sum(x in g.TYPO for x in leads if x == int(x)); nt = sum(x == int(x) for x in leads)
    pa_r, ma_r, dca_r, _ = g.beta_params(aclasses, 'round'); pb_r, mb_r, _, _ = g.beta_params(bclasses, 'round')
    pa_m, ma_m, _, _ = g.beta_params(aclasses, 'myriad'); pb_m, mb_m, _, _ = g.beta_params(bclasses, 'myriad')
    if cap_B_to_A: pb_r = g.cap(pb_r, sum(pa_r)); mb_r += ' capped to documentary-class concentration'
    L = {m: g.mc_lik([kr, km], [nr, nm], [pa_r, pa_m], [pb_r, pb_m], m) for m in 'abc'}
    res = dict(run=run, scroll_list=list_name + (' (sign only)' if sign_only else ''), a_classes='+'.join(aclasses), b_classes='+'.join(bclasses),
               n_amounts=nm, round_k=kr, round_n=nr, myriad_k=km, typo_k=kt, typo_n=nt,
               beta_A_round=[round(x, 3) for x in pa_r], beta_A_round_method=ma_r, beta_B_round=[round(x, 3) for x in pb_r], beta_B_round_method=mb_r,
               beta_A_myriad=[round(x, 3) for x in pa_m], beta_A_myriad_method=ma_m)
    for name, (kk, nn, A_, B_) in {'round_only': (kr, nr, pa_r, pb_r), 'myriad_only': (km, nm, pa_m, pb_m)}.items():
        la = g.mc_lik([kk], [nn], [A_], [B_], 'a')[0]; lb = g.mc_lik([kk], [nn], [A_], [B_], 'b')[0]
        res[f'log10BF_ab_{name}'] = round(math.log10(la / lb), 3)
    res['log10BF_ab'] = round(math.log10(L['a'][0] / L['b'][0]), 3)
    res['log10BF_ac'] = round(math.log10(L['a'][0] / L['c'][0]), 3)
    res['log10BF_cb'] = round(math.log10(L['c'][0] / L['b'][0]), 3)
    res['w_hat_posterior_mean'] = round(L['c'][1], 3)
    ka, na, cia = typo_ci(aclasses); kb, nb, cib = typo_ci(bclasses)
    res.update(typo_rate_scroll=round(kt / nt, 4), typo_A=f'{ka}/{na}', typo_ci_A=cia, typo_B=f'{kb}/{nb}', typo_ci_B=cib)
    s = kt / nt
    inA = cia[0] <= s <= cia[1]; inB = cib[0] <= s <= cib[1]
    res['G1d_vote'] = 'a' if inA and not inB else ('b' if inB and not inA else ('a and b' if inA and inB else ('c' if min(cia[1], cib[1]) < s < max(cia[0], cib[0]) else 'none')))
    res['doc_rates_A_round'] = {k: f'{v[0]}/{v[1]}' for k, v in dca_r.items() if not k.startswith(('G_', 'IG', 'SEG'))} if aclasses != A else 'as Sprint 2'
    return res

if __name__ == '__main__':
    R = []
    R.append(g1x('R0', 'L-S2', A))
    r0 = R[0]; ok = (round(r0['log10BF_ab'], 2), round(r0['log10BF_ac'], 2), round(r0['log10BF_cb'], 2)) == (7.44, 0.92, 6.52)
    print('R0', r0['log10BF_ab'], r0['log10BF_ac'], r0['log10BF_cb'], 'reproduces' if ok else 'DOES NOT REPRODUCE')
    R[0]['regression_ok'] = ok
    if not ok: json.dump(R, open(f'{OUT}/g1_runs.json', 'w'), indent=1, ensure_ascii=False); sys.exit('R0 failed: stop (v3a §4.2)')
    R.append(g1x('R1', 'L-plate', A))
    R.append(g1x('R2', 'L-S2', AJ))
    R.append(g1x('R3', 'L-plate', AJ))
    R.append(g1x('R4', 'L-plate', AUAJ))
    R.append(g1x('R4e', 'L-plate', AJE))
    R.append(g1x('R5', 'L-plate', AJ, cap_B_to_A=True))
    R.append(g1x('R6', 'L-plate-Milik', AJ))
    R.append(g1x('R8', 'L-plate', AJ_SIGN, sign_only=True))
    # stratum E alone and AJ rates
    strata = {}
    for lab, cl in (('AJ', AJ), ('AJ_sign', AJ_SIGN), ('E (G_eleph)', ['G_eleph']), ('A', A), ('B', g.CLASS_B)):
        st = {}
        for s in ('round', 'myriad', 'typo'):
            dc = g.doc_counts(cl, s); K = sum(v[0] for v in dc.values()); N = sum(v[1] for v in dc.values()); st[s] = f'{K}/{N}'
        st['n_docs_or_dossiers'] = len(g.doc_counts(cl, 'typo')); st['n_amounts'] = sum(len(g.CS[c]) for c in cl)
        st['subunit'] = f"{sum(r['sub'] for c in cl for r in g.CS[c])}/{st['n_amounts']}"
        strata[lab] = st
    json.dump(dict(runs=R, strata=strata, R7='not run: commodity and count amounts were not extracted'), open(f'{OUT}/g1_runs.json', 'w'), indent=1, ensure_ascii=False)
    keys = ['run', 'scroll_list', 'a_classes', 'n_amounts', 'round_k', 'round_n', 'myriad_k', 'typo_k', 'typo_n', 'log10BF_ab', 'log10BF_ac', 'log10BF_cb',
            'log10BF_ab_round_only', 'log10BF_ab_myriad_only', 'w_hat_posterior_mean', 'beta_A_round', 'beta_A_round_method', 'beta_B_round', 'typo_rate_scroll', 'typo_A', 'typo_ci_A', 'typo_B', 'typo_ci_B', 'G1d_vote']
    with open(f'{OUT}/g1_runs.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=keys, extrasaction='ignore'); w.writeheader(); w.writerows(R)
    print(json.dumps(strata, indent=1))
    for r in R: print({k: r[k] for k in keys})

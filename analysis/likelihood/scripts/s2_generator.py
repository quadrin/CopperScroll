"""Sprint 2, Step 1: generator test (LIKELIHOOD_PLAN_v2.md section 2).
Run: python3 -I s2_generator.py   (from any directory)"""
import os, re, csv, json, math, collections
import numpy as np
from scipy.stats import spearmanr, kruskal, beta as betad

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT = os.path.join(HERE, '..', 'outputs', 'sprint2'); os.makedirs(OUT, exist_ok=True)
T08 = f'{REPO}/research/agent_review_2026-10-07/wave1/T08_real_or_legend/data'
TAB = f'{REPO}/research/sources/hexagon_registration_2026-11-11/notes/20_other_methods_2026-11-13/tables_2026-11-14'
SEED = 20261205; rng = np.random.default_rng(SEED); NPERM = 10000; NMC = 200000
def rd(p): return list(csv.DictReader(open(p, encoding='utf-8-sig')))

# ---------------------------------------------------------------- text
ROM = {r: i + 1 for i, r in enumerate('I II III IV V VI VII VIII IX X XI XII'.split())}
FIN = str.maketrans('ךםןףץ', 'כמנפצ')
def norm(s): return re.sub(r'[ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ+]', ' ', re.sub(r'[\[\]{}<>^°?\u202e]', '', s)).translate(FIN)
LINES = {(int(r['col']), int(r['line'])): r['text'] for r in rd(f'{TAB}/sqe_3q15_lines.csv')}
conc = rd(f'{REPO}/tables/entry_concordance.csv')
def parse_cl(s):
    parts = re.split('[–-]', s); a, b = parts[0], parts[-1]; ca, la = a.split(':'); cb, lb = b.split(':')
    return (ROM[ca], int(la)), (ROM[cb], int(lb))
ENTRY_TXT = {}
ordered = sorted(LINES)
for r in conc:
    e = r['entry_puech']; (s, t) = parse_cl(r['col_line'])
    toks = []
    for k in ordered:
        if s <= k <= t:
            w = norm(LINES[k]).split()
            if k == (1, 6):  # Puech p. 179: entry 3 starts mid-line at בבור
                i = w.index('בבור'); w = w[:i] if e == '2' else w[i:]
            toks += w
    ENTRY_TXT[e] = toks
ENTRIES = [r['entry_puech'] for r in conc]
assert len(ENTRIES) == 61, len(ENTRIES)

# ---------------------------------------------------------------- Hebrew numerals
UNITS = {'אחת': 1, 'אחד': 1, 'שתימ': 2, 'שתים': 2, 'שנינ': 2, 'שני': 2, 'שלוש': 3, 'שלש': 3, 'שלושה': 3, 'ארבע': 4, 'ארבעה': 4, 'אררבע': 4,
         'חמש': 5, 'חמשה': 5, 'שש': 6, 'ששה': 6, 'שבע': 7, 'שבעה': 7, 'שמונה': 8, 'תשע': 9, 'תשעה': 9,
         'עשר': 10, 'עסר': 10, 'עסרא': 10, 'עסרה': 10, 'עשרה': 10, 'עשרא': 10, 'עסורא': 10}
TENS = {'עשרינ': 20, 'עסרינ': 20, 'שלושינ': 30, 'ארבעינ': 40, 'חמשינ': 50, 'ששינ': 60, 'שבעינ': 70, 'שמונינ': 80, 'תשעינ': 90}
HUND = {'מאה': 100, 'מאת': 100, 'מאות': 100, 'מאתינ': 200}
FUSED = {'שבעשרה': 17}
def numword(t):
    t = t.translate(FIN)
    if t.startswith('ו') and len(t) > 2 and (t[1:] in UNITS or t[1:] in TENS or t[1:] in HUND): t = t[1:]
    if t in FUSED: return ('u', FUSED[t])
    if t in UNITS: return ('u', UNITS[t])
    if t in TENS: return ('t', TENS[t])
    if t in HUND: return ('h', HUND[t])
    return None
def word_values(toks):
    """Sum contiguous numeral-word runs; 'X מאות' multiplies."""
    vals = set(); run = []
    for t in toks + ['#']:
        n = numword(t)
        if n: run.append(n); continue
        if run:
            tot = 0; cur = 0
            for kind, v in run:
                if kind == 'h': cur = (cur or 1) * v if v == 100 else cur + v; tot += cur; cur = 0
                else: cur += v
            tot += cur; vals.add(tot)
            for kind, v in run: vals.add(v)
            run = []
    return vals
def digit_values(text):
    out = set()
    for d in re.findall(r'\d+', text):
        out.add(int(d)); out.add(int(d[::-1]))
    return out

# ---------------------------------------------------------------- amounts (primary = T08, doubtful excluded)
AM = rd(f'{T08}/scroll_amounts.csv')
chk = []; NOT_SUPPORTED = {}
for a in AM:
    c, l = a['line'].split(); key = (ROM[c], int(l)); txt = LINES.get(key, '')
    v = float(a['value']); lead = math.floor(v)
    wv = word_values(norm(txt).split()); dv = digit_values(txt)
    found = 'word' if lead in wv else ('digits' if lead in dv else 'not found')
    var = json.loads(a['variants'])
    if found == 'not found':  # look in the other lines of the same entry
        e = a['entry']; et = ENTRY_TXT.get(e, [])
        if lead in word_values(et) or lead in digit_values(' '.join(et)): found = 'other line of entry'
    nums = [x for x in var.values() if isinstance(x, (int, float))]
    keep = found != 'not found' or bool(nums)
    NOT_SUPPORTED[a['entry'] + '|' + a['line'] + '|' + a['value']] = not keep
    chk.append(dict(entry=a['entry'], line=a['line'], t08_value=a['value'], status=a['status'], notation=a['notation'], found_in_sqe_line=found,
                    kept_in_primary=not NOT_SUPPORTED[a['entry'] + '|' + a['line'] + '|' + a['value']], sqe_digit_strings=' '.join(re.findall(r'\d+', txt)), edition_variants=a['variants'], sqe_line=txt))
with open(f'{OUT}/amount_text_check.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(chk[0])); w.writeheader(); w.writerows(chk)

def amount_list(branch='primary'):
    rows = []
    for a in AM:
        if a['status'] == 'doubtful' and branch != 'B2': continue
        if NOT_SUPPORTED[a['entry'] + '|' + a['line'] + '|' + a['value']] and branch not in ('T08all',): continue
        v = float(a['value']); var = json.loads(a['variants'])
        if branch == 'B1' and var:
            nums = {k: x for k, x in var.items() if isinstance(x, (int, float))}
            if 'Puech 2006' in nums: v = float(nums['Puech 2006'])
            elif nums and len(set(nums.values())) == 1 and len(nums) == len(var): v = float(list(nums.values())[0])
        lead = math.floor(v) if a['entry'] == '59' else v
        rows.append(dict(entry=a['entry'], value=v, lead=lead, sub=a['has_subunit'] == 'True', weight=a['weight_unit'] == 'True',
                         unit=a['unit'], obj=a['object'], block=a['block'], line=a['line']))
    return rows

# ---------------------------------------------------------------- comparanda (T08 rules, copied)
def comparanda():
    sets = collections.defaultdict(list)
    for g in rd(f'{T08}/greek_amounts.csv'):
        if g['duplicate'] == 'True' or g['partial'] == 'True': continue
        lead = float(g['lead_value'])
        if lead == 0: continue
        sets[g['corpus']].append(dict(lead=lead, sub=g['has_subunit'] == 'True', doc=g['source'].split(',')[0]))
    for h in rd(f'{T08}/handcoded_amounts.csv'):
        sets[h['corpus']].append(dict(lead=float(h['value']), sub=h['has_subunit'] == 'True', doc=h['corpus']))
    STRICT = ('dinar', 'mithqal', 'qantar', 'quint', 'quilital', 'lingot', 'ardeb', 'drachme', 'dirham', 'pièce')
    for k in rd(f'{T08}/kanz_amounts.csv'):
        v = float(k['value'])
        if k['kind'] == 'treasure' and (k['unit'].startswith(STRICT) or v >= 2):
            sets['L_kanz'].append(dict(lead=v, sub=v != int(v), doc='L_kanz'))
        if k['kind'] == 'depth': sets['L_kanz_depths'].append(dict(lead=v))
    return sets
CS = comparanda()
CLASS_A = ['G_inventory', 'G_accounts', 'G_tribute', 'G_eleph']
CLASS_B = ['L_kelim', 'B_admin', 'L_bibchr']
CLASS_B_SENS = CLASS_B + ['L_kanz']
def is_round(x): return x >= 10 and x == int(x) and x % 10 == 0
def ge10(x): return x >= 10 and x == int(x)
TYPO = {7, 12, 40, 70, 700, 7000, 12000, 70000}
STATS = {'round': (ge10, is_round), 'myriad': (lambda x: True, lambda x: x >= 10000), 'typo': (lambda x: x == int(x), lambda x: x in TYPO)}
def doc_counts(classes, stat):
    den, num = STATS[stat]; d = collections.defaultdict(lambda: [0, 0])
    for c in classes:
        for r in CS[c]:
            if den(r['lead']): d[r['doc']][1] += 1; d[r['doc']][0] += num(r['lead'])
    return {k: tuple(v) for k, v in d.items() if v[1] > 0}
def beta_params(classes, stat, min_n=5):
    dc = doc_counts(classes, stat); K = sum(v[0] for v in dc.values()); N = sum(v[1] for v in dc.values())
    rates = [k / n for k, n in dc.values() if n >= min_n]
    pooled = (K + 0.5, N - K + 0.5)
    if len(rates) >= 3:
        m = float(np.mean(rates)); s2 = float(np.var(rates, ddof=1))
        if s2 > 0 and 0 < m < 1:
            ab = m * (1 - m) / s2 - 1
            if ab > 0: return (max(m * ab, 0.05), max((1 - m) * ab, 0.05)), 'document-level MoM', dc, pooled
    return pooled, 'pooled Jeffreys (MoM not estimable)', dc, pooled

def mc_lik(k_list, n_list, pa, pb, mode):
    """Average binomial likelihood over p ~ Beta; mode a, b or c (mixture with shared w ~ U(0,1)). Returns (lik, E[w|data])."""
    m = len(k_list); w = rng.uniform(0, 1, NMC); L = np.ones(NMC)
    for i in range(m):
        a = rng.beta(*pa[i], NMC); b = rng.beta(*pb[i], NMC)
        p = a if mode == 'a' else (b if mode == 'b' else w * b + (1 - w) * a)
        p = np.clip(p, 1e-12, 1 - 1e-12)
        L *= np.exp(k_list[i] * np.log(p) + (n_list[i] - k_list[i]) * np.log1p(-p))
    return float(L.mean()), float((w * L).sum() / L.sum()) if mode == 'c' else None

def cap(p, conc):
    if conc is None or sum(p) <= conc: return p
    m = p[0] / sum(p); return (m * conc, (1 - m) * conc)
def g1(branch='primary', bclasses=CLASS_B, weight_only=True, cap_B=False):
    am = [r for r in amount_list(branch) if (r['weight'] or not weight_only)]
    leads = [r['lead'] for r in am]
    kr = sum(is_round(x) for x in leads); nr = sum(ge10(x) for x in leads)
    km = sum(x >= 10000 for x in leads); nm = len(leads)
    ks = sum(r['sub'] for r in am)
    kt = sum(x in TYPO for x in leads if x == int(x)); nt = sum(x == int(x) for x in leads)
    pa_r, ma_r, dca_r, _ = beta_params(CLASS_A, 'round'); pb_r, mb_r, dcb_r, _ = beta_params(bclasses, 'round')
    pa_m, ma_m, _, _ = beta_params(CLASS_A, 'myriad'); pb_m, mb_m, _, _ = beta_params(bclasses, 'myriad')
    if cap_B:  # post-hoc sensitivity (not frozen): literary documents allowed to vary as much as documentary ones
        pb_r = cap(pb_r, sum(pa_r)); mb_r += ' capped to class A concentration'
    res = dict(branch=branch, b_classes='+'.join(bclasses), weight_only=weight_only, n_amounts=nm, round_k=kr, round_n=nr, myriad_k=km,
               subunit_k=ks, typo_k=kt, typo_n=nt,
               beta_A_round=[round(x, 3) for x in pa_r], beta_A_round_method=ma_r, beta_B_round=[round(x, 3) for x in pb_r], beta_B_round_method=mb_r,
               beta_A_myriad=[round(x, 3) for x in pa_m], beta_A_myriad_method=ma_m, beta_B_myriad=[round(x, 3) for x in pb_m], beta_B_myriad_method=mb_m)
    L = {}
    for mode in 'abc':
        L[mode] = mc_lik([kr, km], [nr, nm], [pa_r, pa_m], [pb_r, pb_m], mode)
    for name, (kk, nn, A_, B_) in {'round_only': (kr, nr, pa_r, pb_r), 'myriad_only': (km, nm, pa_m, pb_m)}.items():
        la = mc_lik([kk], [nn], [A_], [B_], 'a')[0]; lb = mc_lik([kk], [nn], [A_], [B_], 'b')[0]; lc = mc_lik([kk], [nn], [A_], [B_], 'c')[0]
        res[f'log10BF_ab_{name}'] = round(math.log10(la / lb), 3); res[f'log10BF_ac_{name}'] = round(math.log10(la / lc), 3)
    res['log10BF_ab'] = round(math.log10(L['a'][0] / L['b'][0]), 3)
    res['log10BF_ac'] = round(math.log10(L['a'][0] / L['c'][0]), 3)
    res['log10BF_cb'] = round(math.log10(L['c'][0] / L['b'][0]), 3)
    res['w_hat_posterior_mean'] = round(L['c'][1], 3)
    # G1d typological numbers: pooled Jeffreys 95% intervals
    for lab, cl in (('A', CLASS_A), ('B', bclasses)):
        dc = doc_counts(cl, 'typo'); K = sum(v[0] for v in dc.values()); N = sum(v[1] for v in dc.values())
        res[f'typo_rate_{lab}'] = round(K / N, 4); res[f'typo_ci_{lab}'] = [round(float(betad.ppf(q, K + .5, N - K + .5)), 4) for q in (.025, .975)]
    res['typo_rate_scroll'] = round(kt / nt, 4)
    # subunit (reported, not scored)
    for lab, cl in (('A', CLASS_A), ('B', bclasses)):
        s = [r['sub'] for c in cl for r in CS[c]]; res[f'subunit_rate_{lab}'] = round(sum(s) / len(s), 4)
    res['subunit_rate_scroll'] = round(ks / nm, 4)
    res['doc_rates_A_round'] = {k: f'{v[0]}/{v[1]}' for k, v in dca_r.items()}
    res['doc_rates_B_round'] = {k: f'{v[0]}/{v[1]}' for k, v in dcb_r.items()}
    return res

# ---------------------------------------------------------------- per-entry features (section 2.4)
lex = rd(f'{REPO}/tables/landmark_lexicon_index.csv')
TERMS = collections.defaultdict(set); PLACES = collections.defaultdict(set); BIB = {}
for x in lex:
    for e in re.match(r'^[\s\da]*', x['entries_puech'].replace('"', '')).group(0).split():  # leading Puech ids only, not '(Milik also ...)'
        if e in ENTRIES:
            TERMS[e].add(x['term_id'])
            if x['category'] == 'place name': PLACES[e].add(x['term_id'])
    if x['category'] == 'place name':
        m = re.match(r'\s*(\d+)', x['bible_relevant']); BIB[x['term_id']] = int(m.group(1)) if m else 0
CAP3 = {'bor', 'shit', 'shuhah', 'berekhah', 'ashiah', 'yam_basin', 'mearah', 'beit_mishkav', 'mishkan', 'qever'}
CAP2 = {'tseriah', 'migreh', 'ammah_conduit', 'mazqa', 'pinnah', 'amud', 'madaf', 'millo', 'kokh'}
CAP1 = {'sedeq', 'even', 'saf', 'shen_sela', 'sela', 'regel', 'tsuq'}
def capclass(e):
    t = TERMS[e]
    return 3 if t & CAP3 else (2 if t & CAP2 else (1 if t & CAP1 else None))
DIRS = {'east': 'מזרח', 'north': 'צפונ', 'south': 'דרומ', 'west': 'מערב'}
def depth_after_dig(toks):
    out = []
    for i, t in enumerate(toks):
        if re.fullmatch(r'ו?(חפור|חפר|חפוורוגת)', t):
            for j in range(i + 1, min(i + 5, len(toks))):
                if re.fullmatch(r'אמות|אמת|אמה', toks[j]):
                    vals = []
                    for k in range(j + 1, min(j + 4, len(toks))):
                        n = numword(toks[k])
                        if n: vals.append(n)
                        elif vals: break
                    if vals:
                        tot = sum(v for _, v in vals); out.append(tot)
                    break
    return out
ENT_BLOCK = {r['entry']: r['block'] for r in rd(f'{T08}/scroll_entries.csv')}
def features(branch='primary'):
    am = amount_list(branch); byE = collections.defaultdict(list)
    for r in am: byE[r['entry']].append(r)
    F = []
    for e in ENTRIES:
        toks = ENTRY_TXT[e]; j = ' '.join(toks)
        dig = any(re.fullmatch(r'ו?(חפור|חפר|חפוורוגת)', t) for t in toks)
        cub = any(re.fullmatch(r'אמות|אמת|אמה', t) and i + 1 < len(toks) and (numword(toks[i + 1]) or re.fullmatch(r'\d+', toks[i + 1])) for i, t in enumerate(toks))
        dirs = {k: (v in j) for k, v in DIRS.items()}
        cont = any(t in ('שדת', 'שדה') or t.startswith('דוד') or t == 'קלל' for t in toks)
        S = int(dig) + int(cub) + int(any(dirs.values())) + int(cont)
        leads = [r['lead'] for r in byE[e]]
        lit_amt = any((x >= 100 and x % 100 == 0) or x >= 10000 for x in leads)
        bib = any(BIB.get(p, 0) > 0 for p in PLACES[e])
        wsum = sum(r['value'] for r in byE[e] if r['weight'])
        F.append(dict(entry=e, block=ENT_BLOCK.get(e, ''), dig=dig, cubits=cub, **{f'dir_{k}': v for k, v in dirs.items()}, container=cont, S=S,
                      lit_amount=lit_amt, biblical_place=bib, L=int(lit_amt) + int(bib), weight_total=wsum, capacity=capclass(e),
                      depths=' '.join(str(x) for x in depth_after_dig(toks)), places=' '.join(sorted(PLACES[e])), terms=' '.join(sorted(TERMS[e]))))
    return F

def perm_spearman(x, y, alt='greater'):
    x = np.asarray(x, float); y = np.asarray(y, float); r0 = spearmanr(x, y).correlation
    if np.isnan(r0): return r0, float('nan')
    rs = np.array([spearmanr(x, rng.permutation(y)).correlation for _ in range(NPERM)])
    p = float(((rs >= r0) if alt == 'greater' else (rs <= r0)).mean()) if alt != 'two' else float((np.abs(rs) >= abs(r0)).mean())
    return float(r0), p
def perm_kw(groups_lab, vals):
    lab = np.asarray(groups_lab); v = np.asarray(vals, float); G = sorted(set(lab))
    def H(l):
        gs = [v[l == g] for g in G]
        try: return kruskal(*gs).statistic
        except ValueError: return 0.0
    h0 = H(lab); hs = np.array([H(rng.permutation(lab)) for _ in range(NPERM)])
    return float(h0), float((hs >= h0).mean())

REGION = {'absalom': 'JER', 'siloam': 'JER', 'bethesda': 'JER', 'shaveh': 'JER', 'achor': 'JDS', 'sekakah': 'JDS', 'jericho': 'JDS',
          'kozeba': 'JDS', 'masada': 'JDS', 'gerizim': 'N', 'beth_shean': 'N'}
def region_runs(F, block=None):
    seq = []
    for i, x in enumerate(F):
        if block and x['block'] not in block: continue
        regs = {REGION[p] for p in x['places'].split() if p in REGION}
        if len(regs) == 1: seq.append((i, regs.pop()))
    labs = [r for _, r in seq]
    def runs(l): return sum(l[i] == l[i + 1] for i in range(len(l) - 1))
    r0 = runs(labs); rs = np.array([runs(list(rng.permutation(labs))) for _ in range(NPERM)])
    return dict(n_entries=len(labs), sequence=' '.join(f'E{F[i]["entry"]}:{r}' for i, r in seq), observed_runs=r0,
                expected=round(float(rs.mean()), 3), p_ge=float((rs >= r0).mean()))

def run_tests(branch='primary'):
    F = features(branch); T = []
    def add(id_, stat, value, a, b, c, note=''):
        T.append(dict(branch=branch, test=id_, statistic=stat, value=value, a_holds=a, b_holds=b, c_holds=c, note=note))
    g = g1(branch)
    add('G1a+b', 'log10 BF a:b / a:c / c:b (roundness + myriads)', f"{g['log10BF_ab']} / {g['log10BF_ac']} / {g['log10BF_cb']}", '', '', '',
        f"round {g['round_k']}/{g['round_n']}, myriads {g['myriad_k']}/{g['n_amounts']}, w_hat {g['w_hat_posterior_mean']}")
    add('G1c', 'sub-unit share (not scored)', f"{g['subunit_rate_scroll']} (A {g['subunit_rate_A']}, B {g['subunit_rate_B']})", 'n/s', 'n/s', 'n/s', 'genre-confounded')
    t = g['typo_rate_scroll']; ca, cb = g['typo_ci_A'], g['typo_ci_B']
    inA = ca[0] <= t <= ca[1]; inB = cb[0] <= t <= cb[1]
    lo, hi = sorted([g['typo_rate_A'], g['typo_rate_B']])
    add('G1d', 'typological-number share', f"{t} ({g['typo_k']}/{g['typo_n']}); A {g['typo_rate_A']} {ca}; B {g['typo_rate_B']} {cb}", inA, inB, (lo < t < hi) and not inA and not inB)
    x = [f_['capacity'] for f_ in F if f_['capacity'] and f_['weight_total'] > 0]; y = [math.log10(f_['weight_total']) for f_ in F if f_['capacity'] and f_['weight_total'] > 0]
    r, p = perm_spearman(x, y)
    add('G2a', 'Spearman log10(weight total) vs capacity class; one-sided p', f'rho={r:.3f}, p={p:.4f}, n={len(x)}', r > 0 and p < 0.10, abs(r) < 0.15 or p >= 0.10, '', 'c judged through G5a')
    toks = [p_ for f_ in F for p_ in f_['places'].split()]; rep = (len(toks) - len(set(toks))) / len(toks)
    add('G3a', 'place-name repeat share', f'{rep:.3f} ({len(toks)} tokens, {len(set(toks))} names)', rep >= 0.30, rep < 0.30, '')
    names = set(toks); bs = sum(BIB.get(n, 0) > 0 for n in names) / len(names)
    add('G3b', 'biblical share of distinct place names', f'{bs:.3f} ({sum(BIB.get(n, 0) > 0 for n in names)}/{len(names)})', bs < 0.5, bs >= 0.5, '', 'weak threshold, no reference corpus')
    cnt = {k: sum(f_[f'dir_{k}'] for f_ in F) for k in DIRS}; tot = sum(cnt.values()); mx = max(cnt.values()) / tot
    add('G4a', 'cardinal-direction shares (entries)', ', '.join(f'{k} {v}' for k, v in cnt.items()) + f'; largest {mx:.3f}, east {cnt["east"] / tot:.3f}',
        mx < 0.5, cnt['east'] / tot >= 0.5, '')
    x = [f_['S'] for f_ in F if f_['weight_total'] > 0]; y = [math.log10(f_['weight_total']) for f_ in F if f_['weight_total'] > 0]
    r, p = perm_spearman(x, y)
    add('G4b', 'Spearman S_j vs log10(weight total); one-sided p', f'rho={r:.3f}, p={p:.4f}, n={len(x)}', r > 0 and p < 0.10, p >= 0.10, '')
    dep = [int(d) for f_ in F for d in f_['depths'].split()]
    c_ = collections.Counter(dep); ms = c_.most_common(1)[0][1] / len(dep) if dep else float('nan')
    add('G4c', 'depth modal share', f'{ms:.3f} (mode {c_.most_common(1)[0][0]}, n={len(dep)}, distinct {len(c_)})', ms < 0.5, ms >= 0.5, '')
    r, p = perm_spearman([f_['L'] for f_ in F], [f_['S'] for f_ in F], alt='less')
    add('G5a', 'Spearman L_j vs S_j (61 entries); one-sided p for rho<0', f'rho={r:.3f}, p={p:.4f}', p >= 0.10, p >= 0.10, r < 0 and p < 0.10)
    Fb = [f_ for f_ in F if f_['block']]
    h, p = perm_kw([f_['block'] for f_ in Fb], [f_['L'] for f_ in Fb])
    add('G5b', 'Kruskal-Wallis L_j across blocks A-D; permutation p', f'H={h:.3f}, p={p:.4f}', p >= 0.10, p >= 0.10, p < 0.10)
    rr = region_runs(F); rA = region_runs(F, {'A', 'B'}); rC = region_runs(F, {'C', 'D'})
    add('G5c', 'region runs (all / blocks A-B / blocks C-D); one-sided p',
        f"{rr['observed_runs']} vs {rr['expected']} p={rr['p_ge']:.4f} / {rA['observed_runs']} vs {rA['expected']} p={rA['p_ge']:.4f} / {rC['observed_runs']} vs {rC['expected']} p={rC['p_ge']:.4f}",
        rr['p_ge'] < 0.05, rr['p_ge'] >= 0.05, (rA['p_ge'] < 0.05) != (rC['p_ge'] < 0.05), rr['sequence'])
    return T, F, g

if __name__ == '__main__':
    allT = []; gs = {}
    for br in ('primary', 'B1', 'B2', 'T08all'):
        T, F, g = run_tests(br); allT += T; gs[br] = g
        if br == 'primary':
            with open(f'{OUT}/entry_features.csv', 'w', newline='', encoding='utf-8') as f:
                w = csv.DictWriter(f, fieldnames=list(F[0])); w.writeheader(); w.writerows(F)
    gs['primary_B_with_kanz'] = g1('primary', CLASS_B_SENS)
    gs['primary_all_amounts'] = g1('primary', CLASS_B, weight_only=False)
    gs['POSTHOC_primary_B_concentration_capped'] = g1('primary', CLASS_B, cap_B=True)
    gs['POSTHOC_primary_B_with_kanz_capped'] = g1('primary', CLASS_B_SENS, cap_B=True)
    # G3c reproduced from the ordering audit results file
    oa = json.load(open(f'{REPO}/deep_analysis/ordering_audit_results.json'))['name_adjacency']
    for k, v in oa.items():
        allT.append(dict(branch=k, test='G3c', statistic='shared-name adjacent pairs (ordering audit, exact)', value=f"{v['observed']} observed, p_ge={v['p_ge']['decimal']:.3g}",
                         a_holds='', b_holds='', c_holds='', note='read from deep_analysis/ordering_audit_results.json'))
    with open(f'{OUT}/generator_tests.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(allT[0])); w.writeheader(); w.writerows(allT)
    json.dump(gs, open(f'{OUT}/generator_bf.json', 'w'), indent=1, ensure_ascii=False)
    for t in allT: print(t['branch'], t['test'], '|', t['value'], '| a', t['a_holds'], 'b', t['b_holds'], 'c', t['c_holds'], '|', t['note'][:80])
    print(json.dumps({k: {kk: v[kk] for kk in ('log10BF_ab', 'log10BF_ac', 'log10BF_cb', 'w_hat_posterior_mean', 'round_k', 'round_n', 'myriad_k', 'n_amounts',
                                                'log10BF_ab_round_only', 'log10BF_ab_myriad_only', 'beta_A_round', 'beta_A_round_method', 'beta_B_round', 'beta_B_round_method', 'beta_B_myriad', 'beta_B_myriad_method')} for k, v in gs.items()}, indent=1))

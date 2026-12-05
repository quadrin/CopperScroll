"""Step 2 (plan §3): detection probability of ASI records for features documented by other sources."""
import sys, os, csv, re, pickle, math, collections, unicodedata
sys.path.insert(0, os.path.dirname(__file__))
import asi_common as C
from scipy.stats import beta
OUT = os.path.join(os.path.dirname(__file__), '..', 'outputs')
K = pickle.load(open('/home/user/ll_cache.pkl', 'rb')); rows, sheets = K['rows'], K['sheets']
for r in rows: r['A'] = C.atoms(r['codes'])
def sheet_of(lat, lon):
    for s in sheets.values():
        if float(s['lat_lo']) <= lat <= float(s['lat_hi']) and float(s['lon_lo']) <= lon <= float(s['lon_hi']): return s
    return None
# simple grid index
G = collections.defaultdict(list)
for r in rows: G[(int(r['lat'] * 100), int(r['lon'] * 100))].append(r)
def near(lat, lon, rkm):
    out = []
    for i in range(int(lat * 100) - 1, int(lat * 100) + 2):
        for j in range(int(lon * 100) - 1, int(lon * 100) + 2):
            for r in G[(i, j)]:
                if C.dkm(lat, lon, r['lat'], r['lon']) <= rkm: out.append(r)
    return out
bymapsite = collections.defaultdict(list)
for r in rows: bymapsite[(r['map_num'], r['site_num'])].append(r)
pairs = []
def add(src, unit, feat, lat, lon, recs_fn, method, note=''):
    s = sheet_of(lat, lon) if lat is not None else None
    for rkm in (0.15, 0.30, 0.60):
        if method == 'radius':
            if s is None: continue
            recs = near(lat, lon, rkm)
        else:
            if rkm != 0.30: continue
            recs = recs_fn()
            s = sheets[recs[0]['asi_map_id']] if recs else s
            if s is None: continue
        pairs.append(dict(ref_source=src, unit_id=unit, feature=feat, r_km=rkm if method == 'radius' else 'identity', method=method,
                          asi_map=s['map_num'], corridor=s['corridor'], intensity=s['intensity'],
                          site_detected=int(bool(recs)), feature_described=int(any(x['A'][feat] for x in recs)),
                          asi_records=';'.join(sorted(set(f"{x['map_num']}/{x['site_num']}" for x in recs)))[:200], note=note))
# 1 Adler (unit = distinct site point)
ad = list(csv.DictReader(open(f'{C.BR}/miqwaot/adler2011_table1.csv')))
sites = collections.OrderedDict()
for x in ad:
    if not x['lat']: continue
    sites.setdefault((round(float(x['lat']), 5), round(float(x['lon']), 5)), []).append(x)
for i, ((lat, lon), xs) in enumerate(sites.items()):
    add('Adler2011', f"adler_site_{xs[0]['no']}", 'miqveh', lat, lon, None, 'radius', note=f"n_rows={len(xs)}")
# 1b (Amendment 1) Ben-Shlomo 2017 / Tal 2019 units
bs = collections.OrderedDict(); unmatched_bs = []
for x in csv.DictReader(open(f'{C.BR}/miqwaot/benshlomo2017_tal2019_controls_coded.csv')):
    if x['lat_approx']: bs.setdefault((float(x['lat_approx']), float(x['lon_approx'])), []).append(x)
for (lat, lon), xs in bs.items():
    if sheet_of(lat, lon) is None: unmatched_bs.append(('BenShlomo2017+Tal2019', xs[0]['id'], xs[0]['site'], 'no online ASI sheet covers the point'))
    add('BenShlomo2017+Tal2019', xs[0]['id'], 'miqveh', lat, lon, None, 'radius', note=f"n_rows={len(xs)}; approximate point; A1")
# 2 Atiqot 41 caves
cv = list(csv.DictReader(open(f'{C.REPO}/research/regional/caves_entry25/caves.csv')))
for x in cv:
    if 'Atiqot 41' not in x['lineage'] or x['row_kind'] != 'cave' or x['coord_ok'] != 'yes' or not x['lat']: continue
    lat, lon = float(x['lat']), float(x['lon'])
    add('Atiqot41', x['cave_id'], 'cave', lat, lon, None, 'radius')
    if x['n_openings'].isdigit() and int(x['n_openings']) >= 2: add('Atiqot41', x['cave_id'], 'two_openings', lat, lon, None, 'radius')
    if x['pillar'] == 'yes': add('Atiqot41', x['cave_id'], 'pillar', lat, lon, None, 'radius')
# 3 HA-ESI
FT = {'cistern': 'cistern', 'pool_reservoir': 'pool', 'ritual_bath': 'miqveh', 'tomb_burial_cave': 'tomb', 'cave_with_finds': 'cave'}
for x in csv.DictReader(open(f'{C.REPO}/research/regional/haesi_features/features.csv')):
    if x['feature_type'] in FT and x['lat']:
        add('HA-ESI', x['report_id'] + ':' + x['feature_type'], FT[x['feature_type']], float(x['lat']), float(x['lon']), None, 'radius')
# 4 Hachlili / KZ crosswalked Jerusalem tombs (identity)
def xw(text):
    out = []
    for m in re.finditer(r'ASI ?(\d+)/(\d+)(?:-(\d+))?', text):
        mp, a, b = m.group(1), int(m.group(2)), int(m.group(3) or m.group(2))
        for sn in range(a, b + 1): out += bymapsite[(mp, str(sn))]
    return out
units = {}
for x in csv.DictReader(open(f'{C.BR}/tombs/hachlili2005_units.csv')):
    if 'mention_only' in x['coder_note']: continue
    recs = xw(x['dup_of'])
    if not recs: continue
    key = tuple(sorted(set((r['map_num'], r['site_num']) for r in recs)))
    u = units.setdefault(key, {'ids': [], 'porch': False, 'kokhim': False, 'recs': recs})
    u['ids'].append(x['unit_id']); u['porch'] |= x['porch_class'].startswith('porch_columned'); u['kokhim'] |= x['kokhim'].startswith('y')
for x in csv.DictReader(open(f'{C.REPO}/research/sources/kloner_zissu2003_targeted_2026-10-12/tomb_observations.csv')):
    t = x['existing_crosswalk_and_exposure']
    if 'unverified' in t or 'not joined' in t: continue
    recs = xw(t.replace('ASI102', 'ASI 102'))
    if not recs: continue
    key = tuple(sorted(set((r['map_num'], r['site_num']) for r in recs)))
    u = units.setdefault(key, {'ids': [], 'porch': False, 'kokhim': False, 'recs': recs})
    u['ids'].append(x['record_id']); u['kokhim'] |= x['kokhim_F11'] == 'yes'
for key, u in units.items():
    for feat in ('porch', 'kokhim'):
        if u[feat]: add('Hachlili2005+KZ2003', '+'.join(u['ids']), feat, None, None, (lambda u=u: u['recs']), 'identity', note='crosswalk ' + ','.join('/'.join(k) for k in key))
# 5 name matches (Hachlili out-of-corridor kokhim; Shivtiel caves)
def norm(s):
    s = unicodedata.normalize('NFKD', s); s = ''.join(ch for ch in s if not unicodedata.combining(ch)).lower()
    s = re.sub(r"[ʿʾ'’`\-–()]", ' ', s); s = re.sub(r'\b(horvat|khirbet|kh|h|tel|tell|el|ha|mount|nahal|tombs?|and|\d+)\b\.?', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()
nm = collections.defaultdict(list)
for r in rows:
    if r['name_en']: nm[norm(r['name_en'])].append(r)
unmatched = list(unmatched_bs)
for x in csv.DictReader(open(f'{C.BR}/tombs/hachlili2005_units.csv')):
    if x['in_corridor'] == 'y' or 'mention_only' in x['coder_note'] or not x['kokhim'].startswith('y'): continue
    names = [norm(p) for p in re.split(r'[/;]', x['site'])]
    hits = [r for n in names if n for r in nm.get(n, [])]
    sites_hit = set((r['map_num'], r['site_num']) for r in hits)
    if len(sites_hit) == 1: add('Hachlili2005-name', x['unit_id'], 'kokhim', None, None, (lambda h=hits: h), 'identity', note='name match ' + x['site'])
    else: unmatched.append(('Hachlili2005', x['unit_id'], x['site'], len(sites_hit)))
for x in csv.DictReader(open(f'{C.BR}/hiding/shivtiel2019_units.csv')):
    names = [norm(p) for p in re.split(r'[/;,()]| and ', x['site'])]
    hits = [r for n in names if n for r in nm.get(n, [])]
    sites_hit = set((r['map_num'], r['site_num']) for r in hits)
    if len(sites_hit) == 1:
        add('Shivtiel2019-name', x['unit_id'], 'cave', None, None, (lambda h=hits: h), 'identity', note='name match ' + x['site'])
        for f, col in (('pillar', 'pillar'), ('two_openings', 'two_openings')):
            if x[col].startswith(('y', 'natural', 'left', 'built')): add('Shivtiel2019-name', x['unit_id'], f, None, None, (lambda h=hits: h), 'identity')
    else: unmatched.append(('Shivtiel2019', x['unit_id'], x['site'], len(sites_hit)))
with open(f'{OUT}/detection_pairs.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(pairs[0].keys())); w.writeheader(); w.writerows(pairs)
with open(f'{OUT}/detection_unmatched.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['ref_source', 'unit_id', 'site', 'n_asi_sites_matching_name']); w.writerows(unmatched)
# estimates
def jeff(k, n): return (beta.ppf(.025, k + .5, n - k + .5) if k > 0 else 0.0, beta.ppf(.975, k + .5, n - k + .5) if k < n else 1.0)
def need(k, n):
    p = k / n if n and 0 < k < n else 0.5
    return math.ceil(1.96 ** 2 * p * (1 - p) / 0.10 ** 2)
est = []
prim = [p for p in pairs if p['r_km'] in (0.30, 'identity')]
def cells(ps, keyf):
    g = collections.defaultdict(list)
    for p in ps: g[keyf(p)].append(p)
    return g
for scope, keyf in (('by_source_class', lambda p: (p['feature'], p['ref_source'], p['intensity'])), ('by_class', lambda p: (p['feature'], 'all', p['intensity'])), ('pooled', lambda p: (p['feature'], 'all', 'pooled')), ('by_source_pooled', lambda p: (p['feature'], p['ref_source'], 'pooled'))):
    for (feat, src, cls), ps in sorted(cells(prim, keyf).items()):
        n = len(ps); ks = sum(p['site_detected'] for p in ps); kf = sum(p['feature_described'] for p in ps)
        lo, hi = jeff(kf, n); slo, shi = jeff(ks, n)
        kc = sum(p['feature_described'] for p in ps if p['site_detected'])
        est.append(dict(scope=scope, feature=feat, ref_source=src, intensity=cls, n_pairs=n, site_detected=ks, p_site=round(ks / n, 3), p_site_lo=round(slo, 3), p_site_hi=round(shi, 3),
                        feature_described=kf, p_d=round(kf / n, 3), p_d_lo=round(lo, 3), p_d_hi=round(hi, 3), p_desc_given_site=round(kc / ks, 3) if ks else '',
                        silence_factor=round(1 - kf / n, 3), silence_lo=round(1 - hi, 3), silence_hi=round(1 - lo, 3),
                        status='estimate' if n >= 10 else 'too few to estimate', pairs_needed_hw010=need(kf, n)))
# radius sensitivity, pooled
for rk in (0.15, 0.30, 0.60):
    for (feat,), ps in sorted(cells([p for p in pairs if p['r_km'] == rk], lambda p: (p['feature'],)).items()):
        n = len(ps); kf = sum(p['feature_described'] for p in ps); lo, hi = jeff(kf, n)
        est.append(dict(scope=f'radius_{rk}', feature=feat, ref_source='radius-matched only', intensity='pooled', n_pairs=n, site_detected=sum(p['site_detected'] for p in ps), p_site='', p_site_lo='', p_site_hi='', feature_described=kf, p_d=round(kf / n, 3), p_d_lo=round(lo, 3), p_d_hi=round(hi, 3), p_desc_given_site='', silence_factor=round(1 - kf / n, 3), silence_lo=round(1 - hi, 3), silence_hi=round(1 - lo, 3), status='estimate' if n >= 10 else 'too few to estimate', pairs_needed_hw010=need(kf, n)))
with open(f'{OUT}/detection_estimates.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(est[0].keys())); w.writeheader(); w.writerows(est)
for e in est:
    if e['scope'] in ('pooled', 'by_class', 'by_source_pooled'):
        print(e['scope'], e['feature'], e['ref_source'], e['intensity'], f"n={e['n_pairs']} site={e['site_detected']} desc={e['feature_described']} p_d={e['p_d']} [{e['p_d_lo']},{e['p_d_hi']}] {e['status']}")
for e in est:
    if e['scope'].startswith('radius'): print(e['scope'], e['feature'], e['n_pairs'], e['p_d'])
print('unmatched', unmatched)

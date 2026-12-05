"""Shared loaders for the Sprint 1 likelihood scripts. Reads held data from project files; writes nothing."""
import gzip, json, re, html, csv, math, os
BR = os.environ.get('BASE_RATE', '/mnt/project-files/base-rate')
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
ASI_GZ = f'{BR}/asi-online-2026-12-04/asi_online_all_maps_2026-12-04.json.gz'
def clean(s):
    if not s: return ''
    s = re.sub(r'<[^>]+>', ' ', s); s = html.unescape(s); return re.sub(r'\s+', ' ', s).strip()
def load_asi():
    """Same parse as base-rate/asi-sectionB/scripts/asi_load.py."""
    d = json.load(gzip.open(ASI_GZ)); it = d['items']; out = {}
    for k, v in it.items():
        m = re.match(r'poly_(en|he)_(\d+)$', k)
        if not m or v.get('status') != 200: continue
        lang, mid = m.groups()
        try: fs = json.loads(v['body'])['d']['features']
        except Exception: continue
        for f in fs:
            p = {kv['key']: kv['value'] for kv in f['properties']}
            lon, lat = f['geometry']['coordinates'][:2]
            key = (mid, str(p.get('id')))
            r = out.setdefault(key, {'map_id': mid, 'site_num': str(p.get('site_num')), 'lat': lat, 'lon': lon})
            r[f'name_{lang}'] = clean(p.get('name_heb')); r[f'desc_{lang}'] = clean(p.get('description_heb'))
            r[f'find_{lang}'] = clean(p.get('finding_heb')); r[f'id_{lang}'] = p.get('id')
    return d, out
def maps():
    return {r['asi_map_id']: r for r in csv.DictReader(open(f'{BR}/asi-online-2026-12-04/maps.csv'))}
KMLAT, KMLON = 110.6, 94.7
def dkm(a, b, c, e): return math.hypot((a - c) * KMLAT, (b - e) * KMLON)
ATOMS = ['cave','tomb','kokhim','cistern','pool','miqveh','spring','spring_tunnel','pillar','two_openings','facing','porch','monumental','twin_pool','spring_mouth']
def atoms(c):
    y = lambda k: c[k] == 'y'
    return {'cave': y('cave_natural') or y('chamber_rockcut'), 'tomb': y('tomb_rockcut'), 'kokhim': y('tomb_kokhim'),
            'cistern': y('cistern'), 'pool': y('pool_reservoir'), 'miqveh': y('miqveh'), 'spring': y('spring'),
            'spring_tunnel': y('spring_tunnel'), 'pillar': y('pillar_m'), 'two_openings': y('two_openings'),
            'facing': y('facing'), 'porch': y('porch_col'), 'monumental': y('monumental'), 'twin_pool': y('twin_pool'),
            'spring_mouth': y('spring_mouth')}

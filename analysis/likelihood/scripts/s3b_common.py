"""Shared helpers for the v3b run: name keys, gazetteer, regions."""
import re, csv, json, math, os, collections
from unidecode import unidecode
csv.field_size_limit(10**9)
AOI = (29.0, 33.8, 33.5, 36.5)  # lat_lo, lat_hi, lon_lo, lon_hi (Sprint 1 AOI)
PLE = '/home/user/isawnyu/pleiades-datasets/data/gis'
REPO = '/home/user/copperscroll'
def key(s):
    s = unidecode(s).lower()
    s = re.sub(r"[^a-z]", '', s)
    for a, b in (('ai', 'e'), ('ei', 'i'), ('ph', 'f'), ('th', 't'), ('ch', 'c'), ('kh', 'c'), ('sh', 's'), ('ae', 'e'), ('oe', 'e'), ('ou', 'u'), ('j', 'i'), ('y', 'i'), ('k', 'c'), ('q', 'c'), ('z', 's'), ('w', 'u'), ('v', 'u')):
        s = s.replace(a, b)
    s = re.sub(r'h', '', s)
    s = re.sub(r'(.)\1+', r'\1', s)
    s = re.sub(r'(a|e|on|os|us|um|is|i)$', '', s) if len(s) > 5 else s
    return s
def inaoi(lat, lon): return AOI[0] <= lat <= AOI[1] and AOI[2] <= lon <= AOI[3]
def dkm(a, b, c, d): return math.hypot((a - c) * 110.6, (b - d) * 94.7)
def build_gaz():
    G = collections.defaultdict(list); meta = {}
    A = json.load(open(f'{REPO}/atlas/app/atlas-data.json'))
    for p in A['places']:
        for nm in {p['name'], p.get('shortName') or p['name']}:
            k = key(re.sub(r'\(.*?\)', '', nm))
            if len(k) >= 4: G[k].append(('atlas:' + p['id'], p['lat'], p['lon'], 'atlas', nm))
    acc = {}
    for r in csv.DictReader(open(f'{PLE}/places_accuracy.csv', encoding='utf-8-sig')):
        acc[r['place_id']] = float(r['max_accuracy_meters'] or -1)
    types = collections.defaultdict(set)
    for r in csv.DictReader(open(f'{PLE}/places_place_types.csv', encoding='utf-8-sig')): types[r['place_id']].add(r['place_type'])
    NONPOINT = {'region', 'province', 'people', 'label', 'labeled feature', 'cultural-landscape', 'unknown', 'plain', 'peninsula', 'water-open', 'lake', 'river', 'valley'}
    places = {}
    for r in csv.DictReader(open(f'{PLE}/places.csv', encoding='utf-8-sig')):
        if types[r['id']] and types[r['id']] <= NONPOINT: continue
        try: lat = float(r['representative_latitude']); lon = float(r['representative_longitude'])
        except ValueError: continue
        if not inaoi(lat, lon) or r['location_precision'] != 'precise': continue
        a = acc.get(r['id'], -1)
        if a > 2000: continue
        places[r['id']] = (lat, lon, r['title'], a)
    forms = collections.defaultdict(set)
    for pid, (lat, lon, t, a) in places.items(): forms[pid].add(t)
    for r in csv.DictReader(open(f'{PLE}/names.csv', encoding='utf-8-sig')):
        if r['place_id'] in places:
            for f in ('romanized_form_1', 'romanized_form_2', 'romanized_form_3'):
                for v in (r[f] or '').split(','):
                    if v.strip(): forms[r['place_id']].add(v.strip())
    for pid, fs in forms.items():
        lat, lon, t, a = places[pid]
        for f in fs:
            f2 = re.sub(r'\(.*?\)|\?', '', f).strip()
            k = key(f2)
            if len(k) >= 4 and not any(x[0] == 'pleiades:' + pid for x in G[k]):
                G[k].append(('pleiades:' + pid, lat, lon, 'pleiades', t))
    return G, places
# regions (plan 3.3)
TM = (31.7781, 35.2354)
_DEM = None
def dem_elev(lat, lon):
    global _DEM
    import numpy as np
    if _DEM is None:
        z = np.load('/home/user/s3b/dem_terrarium_z10.npz'); _DEM = (z['dem'], int(z['Z']), int(z['tx0']), int(z['ty0']))
    dem, Z, tx0, ty0 = _DEM; n = 2 ** Z
    x = (lon + 180) / 360 * n; y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    px = int((x - tx0) * 256); py = int((y - ty0) * 256)
    if 0 <= py < dem.shape[0] and 0 <= px < dem.shape[1]: return float(dem[py, px])
    return None
_DS = None
def near_dead_sea(lat, lon, r=3.0):
    global _DS
    import numpy as np
    from scipy.spatial import cKDTree
    if _DS is None:
        z = np.load('/home/user/s3b/dem_terrarium_z10.npz'); dem = z['dem']; Z = int(z['Z']); tx0 = int(z['tx0']); ty0 = int(z['ty0']); n = 2 ** Z
        ys, xs = np.where(dem < -395)  # Dead Sea surface (c. -430 m) and its exposed shore below -395 m
        lon_ = (tx0 + (xs + .5) / 256) / n * 360 - 180
        lat_ = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (ty0 + (ys + .5) / 256) / n))))
        _DS = cKDTree(np.c_[lat_ * 110.6, lon_ * 94.7])
    d, _ = _DS.query([lat * 110.6, lon * 94.7]); return d <= r
def region(lat, lon):
    if dkm(lat, lon, *TM) <= 5: return 'JER'
    e = dem_elev(lat, lon)
    if (e is not None and e < -150) or near_dead_sea(lat, lon): return 'JDS'
    if lat > 32.05: return 'N'
    return 'O'

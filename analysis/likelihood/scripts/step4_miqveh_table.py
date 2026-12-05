"""Amendment 1 §A1.2: district false-match probability against the miqveh compilations (Adler 2011 + Ben-Shlomo 2017/Tal 2019)."""
import sys, os, csv, json, pickle, math
import numpy as np
from scipy.spatial import cKDTree
from shapely.prepared import prep
from shapely.geometry import Point
sys.path.insert(0, os.path.dirname(__file__))
import asi_common as C
OUT = os.path.join(os.path.dirname(__file__), '..', 'outputs', 'a1_out_of_corridor')
K = pickle.load(open('/home/user/ll_cache.pkl', 'rb')); sheets, landg = K['sheets'], K['landg']
baths = []
for x in csv.DictReader(open(f'{C.BR}/miqwaot/adler2011_table1.csv')):
    if x['lat']: baths.append(dict(src='Adler2011', lat=float(x['lat']), lon=float(x['lon']), win=x['window'], de=(x['double_entrance'] == 'y' or x['entrance_divider'] not in ('m', ''))))
for x in csv.DictReader(open(f'{C.BR}/miqwaot/benshlomo2017_tal2019_controls_coded.csv')):
    n = 8 if x['id'] == 'BN-BB-1..8' else 1
    for _ in range(n): baths.append(dict(src='BenShlomo/Tal', lat=float(x['lat_approx']), lon=float(x['lon_approx']), win=x['window'], de=(x['double_entrance'] == 'y' or x['entrance_divider'] not in ('m', ''))))
B = np.array([[b['lat'] * C.KMLAT, b['lon'] * C.KMLON] for b in baths]); DE = np.array([b['de'] for b in baths]); WIN = np.array([b['win'] in ('y', 'partly') for b in baths])
tree = cKDTree(B); lp = prep(landg); rng = np.random.default_rng(20261205)
def sample(scope, n=20000):
    sh = [s for s in sheets.values() if s['corridor'] == scope and s['intensity'] in ('full', 'systematic') and s['land_km2'] > 0]
    w = np.array([s['land_km2'] for s in sh]); w = w / w.sum(); pts = []
    while len(pts) < n:
        s = sh[rng.choice(len(sh), p=w)]
        lat = rng.uniform(float(s['lat_lo']), float(s['lat_hi'])); lon = rng.uniform(float(s['lon_lo']), float(s['lon_hi']))
        if lp.contains(Point(lon, lat)): pts.append((lat, lon))
    return np.array(pts)
res = []
for scope in ('out', 'corridor'):
    P = sample(scope); XY = np.c_[P[:, 0] * C.KMLAT, P[:, 1] * C.KMLON]
    for R in (1.0, 2.5, 5.0):
        nb = tree.query_ball_point(XY, R)
        for lab, m in (('any miqveh', np.ones(len(baths), bool)), ('any miqveh, window y/partly', WIN), ('double or divided entrance', DE), ('double or divided entrance, window y/partly', DE & WIN)):
            q = np.mean([m[l].any() if l else False for l in nb])
            res.append(dict(sheets=f'{scope} full+systematic', R_km=R, clause=lab, q=round(float(q), 4), n_baths_listed=int(m.sum())))
places = {p['id']: p for p in json.load(open(f'{C.REPO}/atlas/app/atlas-data.json'))['places']}
p = places['horvat_geres_miqveh']; nb = tree.query_ball_point([p['lat'] * C.KMLAT, p['lon'] * C.KMLON], 2.5)
local = dict(candidate='horvat_geres_miqveh', baths_within_2_5km=len(nb), de_within_2_5km=int(DE[nb].sum()))
with open(f'{OUT}/miqveh_table_background.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(res[0].keys())); w.writeheader(); w.writerows(res)
json.dump(local, open(f'{OUT}/miqveh_table_candidate.json', 'w'))
for r in res: print(r)
print(local)

"""Step 0: code all 153 ASI sheets with the Section B rules; regression-check against asi_records_coded.csv.
Writes a private cache (not committed) and a public sheet table (ids, class, area; no quotations)."""
import sys, csv, json, pickle, collections, os
sys.path.insert(0, os.path.dirname(__file__))
import asi_common as C, asi_rules as R
from shapely.geometry import shape, box
from shapely.ops import unary_union
d, recs = C.load_asi(); R.d = d
M = C.maps()
land = json.load(open(os.environ.get('NE_LAND', '/home/user/ne/land.geojson')))
AOI = box(33.5, 29.0, 36.5, 33.8)
landg = unary_union([shape(f['geometry']).intersection(AOI) for f in land['features'] if shape(f['geometry']).intersects(AOI)])
import math
def km2(g):
    if g.is_empty: return 0.0
    return g.area * (111.32 ** 2) * math.cos(math.radians(g.centroid.y))
sheets = {}
for mid, m in M.items():
    cls, ev, out, excl, n = R.intensity2(mid)
    b = box(float(m['lon_lo']), float(m['lat_lo']), float(m['lon_hi']), float(m['lat_hi']))
    sheets[mid] = dict(asi_map_id=mid, map_num=m['map_num'], name=m['name'], corridor=m['corridor'], intensity=cls,
                       land_km2=round(km2(b.intersection(landg)), 2), lat_lo=m['lat_lo'], lat_hi=m['lat_hi'], lon_lo=m['lon_lo'], lon_hi=m['lon_hi'])
rows = []
for (mid, rid), r in recs.items():
    if mid not in sheets: continue
    c = R.code(r)
    rows.append(dict(asi_map_id=mid, map_num=sheets[mid]['map_num'], site_num=r['site_num'], record_id=rid, lat=r['lat'], lon=r['lon'],
                     name_en=r.get('name_en', ''), corridor=sheets[mid]['corridor'], intensity=sheets[mid]['intensity'], window=c['window'], codes=c))
# regression check
ref = {row['record_id']: row for row in csv.DictReader(open(f'{C.BR}/asi-sectionB/asi_records_coded.csv'))}
cols = ['window','cave_natural','chamber_rockcut','tomb_rockcut','tomb_kokhim','cistern','pool_reservoir','miqveh','spring','spring_tunnel','pillar_m','two_openings','facing','porch_col','monumental','twin_pool','spring_mouth']
mism = 0; n = 0
for r in rows:
    if r['corridor'] != 'out': continue
    n += 1; x = ref.get(r['record_id'])
    if x is None or any(x[k] != (r['window'] if k == 'window' else r['codes'][k]) for k in cols): mism += 1
    if x is not None and x['intensity'] != r['intensity']: mism += 1
print('out-of-corridor records', n, 'reference', len(ref), 'mismatches', mism)
assert n == len(ref) == 18127 and mism == 0, 'REGRESSION FAILED'
pickle.dump({'rows': rows, 'sheets': sheets, 'landg': landg}, open('/home/user/ll_cache.pkl', 'wb'))
with open(os.path.join(os.path.dirname(__file__), '..', 'outputs', 'asi_sheets_all.csv'), 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['asi_map_id','map_num','name','corridor','intensity','land_km2','n_records']); w.writeheader()
    cnt = collections.Counter(r['asi_map_id'] for r in rows)
    for s in sheets.values(): w.writerow({k: s[k] for k in ['asi_map_id','map_num','name','corridor','intensity','land_km2']} | {'n_records': cnt[s['asi_map_id']]})
print('all records', len(rows), collections.Counter((s['corridor'], s['intensity']) for s in sheets.values()))

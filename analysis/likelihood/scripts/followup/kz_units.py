"""Part A1: KZ 2003 units from the bucket OCR (plan DETECTION_FOLLOWUP_PLAN_v1 §2 A1). Writes private units file (with text) to scratch,
and a public file without text."""
import json, re, csv, sys, os
from pyproj import Transformer
src, scratch, out = sys.argv[1], sys.argv[2], sys.argv[3]
L = [json.loads(l) for l in open(src)]
T = Transformer.from_crs('EPSG:28191', 'EPSG:4326', always_xy=True)
GR = re.compile(r'(?<!\d)(1[2-4]\d{3}|1[5-7]\d{3})\s+(1[2-4]\d{3}|1[5-7]\d{3})(?!\d)')
SHEETS = {'101': (31.76268, 31.852902, 35.104693, 35.210254), '102': (31.762718, 31.852854, 35.210249, 35.315913),
          '105': (31.672495, 31.762719, 35.10479, 35.210249), '106': (31.672533, 31.76267, 35.210243, 35.315805)}
def sheet(lat, lon):
    for k, (a, b, c, d) in SHEETS.items():
        if a <= lat <= b and c <= lon <= d: return k
    return ''
# flatten lines with page refs
lines = []
for x in L:
    if x['page'] < 80: continue
    for ln in x['text'].split('\n'): lines.append((x['page'], ln))
hits = []
for i, (p, ln) in enumerate(lines):
    for m in GR.finditer(ln):
        a, b = int(m.group(1)), int(m.group(2))
        nums = sorted([a, b]); n, e = nums[0], nums[1]
        if not (12000 <= n <= 14999 and 15000 <= e <= 17999): continue
        hits.append((i, p, n, e, ln.strip()))
units = {}
for j, (i, p, n, e, ln) in enumerate(hits):
    nxt = hits[j + 1][0] if j + 1 < len(hits) else min(i + 60, len(lines))
    text = '\n'.join(l for _, l in lines[i:max(nxt, i + 1)])
    lon, lat = T.transform(e * 10, n * 10)
    key = (n, e)
    if key in units: units[key]['text'] += '\n' + text; units[key]['pages'] += f';{p}'; continue
    units[key] = dict(unit_id=f'KZ_{n}_{e}', pdf_page=p, pages=str(p), grid_n=n, grid_e=e, lat=round(lat, 6), lon=round(lon, 6), sheet=sheet(lat, lon), line=ln[:80], text=text)
U = list(units.values())
K = dict(tomb=re.compile(r'קבר|קבור|כוך|כוכ|מקמר|ארקוסול|גלוסקמ'), kokhim=re.compile(r'כוך|כוכים|כוכי'),
         porch_cand=re.compile(r'עמוד|דיסטיל|בין אנט|אנטות|אכסדר|פרוסטיל|סטיו|פילסטר'))
for u in U:
    for k, rx in K.items(): u[k] = int(bool(rx.search(u['text'])))
json.dump(U, open(scratch, 'w'), ensure_ascii=False)
with open(out, 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['unit_id', 'pdf_page', 'pages', 'grid_n', 'grid_e', 'lat', 'lon', 'sheet', 'tomb', 'kokhim', 'porch_cand'])
    w.writeheader(); [w.writerow({k: u[k] for k in w.fieldnames}) for u in U]
import collections
print(len(hits), 'grid hits', len(U), 'units', collections.Counter(u['sheet'] for u in U))
print('in sheets: tomb', sum(u['tomb'] for u in U if u['sheet']), 'kokhim', sum(u['kokhim'] for u in U if u['sheet']), 'porch_cand', sum(u['porch_cand'] for u in U if u['sheet']))

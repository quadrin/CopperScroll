"""Add the historical map comparisons to the otherwise reviewed Pages edition.

Keep the v102 register, its static export and its own tests independent. The
additional anchors retain the older public map's uncertainty and precision.
"""
import json
import shutil
import subprocess
import sys
from html import escape
from pathlib import Path

here = Path(__file__).resolve().parent
atlas = here.parent
out = Path(sys.argv[1]).resolve()
subprocess.run([sys.executable, '-B', here/'reviewed-inputs.py', out], check=True)
src, app, public = atlas/'app', out/'app', out/'public'


def read(name, folder=src):
    return json.loads((folder/f'atlas-{name}.json').read_text())


def write(name, value):
    (app/f'atlas-{name}.json').write_text(json.dumps(value, ensure_ascii=False))


def asset(rel):
    original = (atlas/'public'/rel).resolve()
    assert original.is_file() and original.is_relative_to(atlas/'public')
    (public/rel).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(original, public/rel)


positions = json.loads((here/'map-estimates.json').read_text())['positions']
current = read('data', app)
old = {p['id']:p for p in current['places']}
assert len(positions) == 22 and positions.keys() <= old.keys()
assert sum(p['lat'] is not None for p in old.values()) == 28
changes = {'withheld':0, 'regional':0}
for key, estimate in positions.items():
    p = old[key]
    changes[p['locationStatus']] += 1
    assert set(estimate) == {'lat','lon','precision'}
    p.update(estimate, locationStatus='historical')
assert changes == {'withheld':13, 'regional':9}
assert sum(p['lat'] is not None for p in old.values()) == 41
write('data', current)
pairs=read('public-models')
reviewed = {key for keys in pairs.values() for key in keys}
extra={'3':['temple-great-sea'],'9':['east-gate-warren'],'16':['hyrcania-waterworks'],
       '20':['qumran-ilan'],'21':['qumran-reeder','qumran-ilan'],'29':['jericho-late','jericho-ac'],
       '31':['doq-waterworks'],'51':['kidron-bene-hezir']}
for entry,keys in extra.items():
    pairs.setdefault(entry,[]).extend(keys)
ids={key for keys in pairs.values() for key in keys}
source_plans={p['id']:p for p in read('site-plans')}
assert len(ids)==14
for entry,keys in pairs.items():
    active={c['placeId'] for e in current['entries'] if e['id']==entry for c in e['candidates'] if c['status']!='eliminated'}
    for key in keys:
        plan=source_plans[key]
        assert plan['source'] and plan['limit'] and active.intersection(plan['placeIds']), (entry,key)
        if key in extra.get(entry,[]):
            assert any(entry in f['entryIds'] for f in plan['features']), (entry,key)
plans=[source_plans[key] for key in dict.fromkeys(k for keys in pairs.values() for k in keys)]
# Settlement and early Jericho first. The same location can also have other plans.
assert plans[0]['id']=='qumran-settlement'
places={v for p in plans for v in p['placeIds']}
assert len(places)==11
for plan in plans:
    plan['supplementary'] = plan['id'] not in reviewed
write('site-plans',plans)
write('public-models',pairs)
for p in plans:
    if p.get('image'):asset(p['image'])
terrain={k:v for k,v in read('model-terrain').items() if k in places}
write('model-terrain',terrain)
for name,field in [('site-context','plans'),('site-surfaces','sites')]:
    data=read(name)
    data[field]={key:(dict(v,features='',counts={}) if field=='plans' else v)
                 for key,v in data[field].items() if key in ids}
    write(name,data)
# Leave the unmapped cave plan and survey sheet out of the renderer.
geometry = (src/'atlas-model-geometry.ts').read_text()
a = geometry.index('if(plan.id==="abu-saraj-iv17"')
b = geometry.index('if(plan.id==="hyrcania-waterworks"',a)
geometry = geometry[:a] + geometry[b:]
for key in ('hyrcania-waterworks','gerizim-precinct','doq-waterworks','bethesda-pools',
            'east-gate-warren','kidron-bene-hezir','temple-great-sea'):
    assert f'if(plan.id==="{key}")' in geometry, key
(app/'atlas-model-geometry.ts').write_text(geometry)
for name in ['atlas-ancient-ground.ts','atlas-walk-signs.ts']:
    shutil.copyfile(src/name,app/name)
index=json.loads((atlas/'public/minecraft/index.json').read_text())
sites={k:v for k,v in index['sites'].items() if v['plan'] in ids and
       (k.endswith('.bare') or k in ids and k not in read('site-context')['plans'])}
for item in sites.values():
    if item.get('file'):asset('minecraft/'+item['file'])
(public/'minecraft/index.json').write_text(json.dumps(dict(sites=sites,minecraft=index['minecraft'])))

# Never slide terrain under a different anchor to make a plan fit.
wide = {key for p in plans if p.get('terrain')=='wide' for key in p['placeIds']}
assert len(wide)==8
for key in places:
    if key in wide:
        loc=f'terrain/{key}.json'
        asset(loc)
        grid=json.loads((public/loc).read_text())
        assert grid['place']==key
    else:
        grid=terrain[key]
    assert all(grid[k]==old[key][k] for k in ['lat','lon']), key

directory = """<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Site models · Copper Scroll Atlas</title>
<style>
body{max-width:46rem;margin:auto;background:#f7f3e9;padding:1.5rem;color:#263c34;font:1rem/1.5 system-ui}
h1{font:normal 2.3rem Georgia,serif;margin:1rem 0}a{color:#154e41;text-underline-offset:4px}
ul{padding:0;list-style:none}li{border-top:1px solid #c9c6b4}li a{display:block;padding:.85rem .3rem;text-decoration:none}
li a:focus-visible,li a:hover{background:#e2ebdf;outline:2px solid #17483e}
small{display:block;color:#665441}b{font:normal 1.26rem Georgia,serif}</style>
<a href="./#entry-21/2d">← Map</a><h1>Site models</h1>
<p>14 plans across 10 principal sites. Qumran and Jericho each have three models. Open a model and choose Explore for its source and limits.</p>
<p>Locations are approximate. The map retains 41 older estimates. Register v102 omits 13 of these pins and shows nine only regionally. Supplementary plans are for comparison. The modern terrain and illustrative surfaces do not establish ancient levels.</p><ul>"""
targets={'temple-great-sea':'3','east-gate-warren':'9','hyrcania-waterworks':'16',
         'qumran-settlement':'21','qumran-reeder':'21','qumran-ilan':'21',
         'jericho-early':'29','jericho-late':'29','jericho-ac':'29',
         'doq-waterworks':'31','siloam-receiver':'49','kidron-bene-hezir':'51',
         'bethesda-pools':'55','gerizim-precinct':'57'}
assert set(targets)==ids
for key,num in targets.items():
    assert key in pairs[num]
    plan=source_plans[key]
    name=next(p['shortName'] for p in current['places'] if p['id']==plan['placeIds'][0])
    directory+=f'<li><a href="./#entry-{num}/site/{key}/model"><small>Entry {num} · {escape(name)}{" · Supplementary" if plan["supplementary"] else ""}</small><b>{escape(plan["label"])}</b></a></li>'
(public/'models.html').write_text(directory+'</ul></html>')

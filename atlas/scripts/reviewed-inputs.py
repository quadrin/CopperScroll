"""Prepare reviewed input overrides for the existing Pages app in a fresh directory."""
import json
import re
import shutil
import sys
from pathlib import Path

atlas = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1])
app = out / 'app'
app.mkdir(parents=True)
public = out / 'public'
public.mkdir()


def read(name):
    return json.loads((atlas / 'app' / f'atlas-{name}.json').read_text())


def write(name, value):
    (app / f'atlas-{name}.json').write_text(json.dumps(value, ensure_ascii=False))


def asset(path):
    source = atlas / 'public' / path
    dest = public / path
    dest.parent.mkdir(exist_ok=True, parents=True)
    if source.is_dir():
        shutil.copytree(source, dest,dirs_exist_ok=True)
    else:
        shutil.copyfile(source, dest)


models = {key for keys in read('public-models').values() for key in keys}
assert models == {'jericho-early','bethesda-pools','siloam-receiver','qumran-settlement','gerizim-precinct'}
plans = [p for p in read('site-plans') if p['id'] in models]
assert len(plans) == 5 and all(p['source'] for p in plans)
places = {site for p in plans for site in p['placeIds']}
write('site-plans', plans)
write('view-options', {'modernContext':False, 'reviewed':True, 'limitedTools':True})
for p in plans:
    if p.get('image'):
        asset(p['image'])

catalogue = read('data')
review = json.loads((atlas / 'research/register-v102.json').read_text())
for p in catalogue['places']:
    if p['lat'] is None:
        assert p['lon'] is None and p['id'] not in places
    if p.get('locationStatus') == 'withheld':
        assert p['lat'] is None
    # Old gazetteer sources can contain grid references even on a regional row.
    p['source'] = 'Atlas gazetteer 1fa3ad82 · ' + p['id']
    p['note'] = review['locationReview'].get(p['id'], {}).get('reason', '')
for entry in catalogue['entries']:
    entry['evidence'] = review['entryNotes'].get(entry['id'], '')
    entry['landmark'] = ''
    entry['caution'] = 'Candidate comparisons remain provisional.'
write('data', catalogue)

for name in ['landscape-cave-survey','landscape-features','image-sites']:
    write(name, dict(type='FeatureCollection', features=[], comparisons=[]))
geo = read('geographic-plans')
geo['features']['features'] = []
for sheet in geo['plans']:
    assert set(sheet['siteIds']) <= places
    asset(sheet['image'])
write('geographic-plans', geo)
write('model-terrain', {k:v for k,v in read('model-terrain').items() if k in places})
context = read('site-context')
# The placement transform belongs to the measured plan. Omit modern features.
context['plans'] = {k:dict(v, features='', counts={}) for k,v in context['plans'].items() if k in models}
write('site-context', context)
surfaces = read('site-surfaces')
surfaces['sites'] = {k:v for k,v in surfaces['sites'].items() if k in models}
write('site-surfaces', surfaces)
write('photo-viewpoints', {'viewpoints':{}})
write('library-references', dict(sources={}, planReferences={}, placeReferences={}, libraryUrl=''))
media = read('site-media')
media.update(videos={}, models={})
write('site-media', media)
scenes = [s for s in read('scenes') if s['placeId'] in places]
for scene in scenes:
    asset(scene['src'])
write('scenes', scenes)
gallery = [s for s in read('site-gallery') if s['placeId'] in places
           and not re.search('cave|tomb|burial|cemetery',str(s),re.I)]
for item in gallery:
    for key in ['web','thumb']:
        asset('dossiers/site-photos/gallery/'+item[key])
write('site-gallery',gallery)

index = json.loads((atlas/'public/minecraft/index.json').read_text())
sites = {k:v for k,v in index['sites'].items() if v['plan'] in models and
         (k.endswith('.bare') or k == 'siloam-receiver')}
for item in sites.values():
    if item['file']: asset('minecraft/'+item['file'])
(public/'minecraft/index.json').write_text(json.dumps({'sites':sites, 'minecraft':index['minecraft']}))
for place in places:
    if (atlas/'public/terrain'/f'{place}.json').exists():
        asset(f'terrain/{place}.json')
for path in ('favicon.svg','maplibre','scroll','licenses','archive-imagery','landscapes',
             'inventory.html','candidate-register.html'):
    asset(path)
for plan_id in models:
    asset(f'register-models/{plan_id}.png')
for path in public.glob('*.html'):
    path.write_text(path.read_text().replace('href="reviewed-map.html"', 'href="./#entry-21/2d"'))

# Do not ship dormant layouts in the smooth model renderer either.
geometry = (atlas/'app/atlas-model-geometry.ts').read_text()
for start,end in [('plan.id==="abu-saraj-iv17"', 'plan.id==="gerizim-precinct"'),
                  ('plan.id==="doq-waterworks"', 'plan.id==="bethesda-pools"'),
                  ('plan.id==="east-gate-warren"', 'plan.traced&&traced[plan.traced]')]:
    geometry = geometry[:geometry.index('if('+start)] + geometry[geometry.index('if('+end):]
geometry = geometry[:geometry.index('// Hyrcania, metres')] + geometry[geometry.index('// Gerizim, metres'):]
(app/'atlas-model-geometry.ts').write_text(geometry)
for name in ['ancient-ground','walk-signs']:
    lines = (atlas/f'app/atlas-{name}.ts').read_text().splitlines()
    (app/f'atlas-{name}.ts').write_text('\n'.join(line for line in lines
        if not re.search('kidron-bene-hezir|temple-great-sea|hyrcania-waterworks|doq-waterworks',line))+'\n')
for name, replacement in [('context-evidence','evidence'),('landing-investigation','introduction'),
                          ('introduction','overview')]:
    shutil.copyfile(atlas/f'app/atlas-reviewed-{replacement}.tsx',app/f'atlas-{name}.tsx')
for name in ['workbench','field-notes','changelog']:
    (app/f'atlas-{name}.tsx').write_text('''export default function Restricted(){
      return <main style={{padding:"2rem"}}>This view is unavailable in the reviewed edition.
        <a href="#entry-21/2d"> Return to the map</a></main>
    }''')

# Only the Siloam reading comparison consumes dossier records in this edition.
source = (atlas/'app/atlas-dossiers-data.ts').read_text()
parts = [line for line in source.splitlines() if line.startswith('  { id: "siloam-')]
argument = source[source.index('  { entryId: "49"'):source.index('  { entryId: "60"')]
(app/'atlas-dossiers-data.ts').write_text(source[source.index('const repo ='):source.index('export const dossierSources')]+ 'export const dossierSources=[\n'+'\n'.join(parts)+
    '\n];\nexport const entryArguments=[\n'+argument+'\n];\n')

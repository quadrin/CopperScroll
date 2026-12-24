"""Verify the actual Pages inputs without Vite or network access."""
import csv
import json
import os
import re
import runpy
import shutil
import subprocess
import sys
import tempfile
import unittest
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ATLAS = ROOT / 'atlas'


def read(path):
    return json.loads(path.read_text())


class ReviewedPages(unittest.TestCase):
    def test_sheet_bounds_and_inventory(self):
        with (ROOT / 'research/regional/asi_jerusalem/maps_used.csv').open() as f:
            sheets = [dict(number=r['map_num'], name=r['name'], method=r['coverage_statement_type'],
                           bounds=[float(r[k]) for k in ('lon_lo','lat_lo','lon_hi','lat_hi')])
                      for r in csv.DictReader(f)]
        self.assertEqual(sheets, read(ATLAS/'app/atlas-survey-sheets.json'))
        self.assertEqual(len({s['number'] for s in sheets}),18)
        builder = runpy.run_path(str(ATLAS/'scripts/build-public-atlas.py'))
        rows = builder['reconciled_inventory']()
        self.assertEqual(builder['inventory_page'](), (ATLAS/'public/inventory.html').read_bytes())
        self.assertEqual(len(rows),14217)
        with (ATLAS/'research/map-cave-inventory.csv').open() as f:
            leads = {str(i) for i,x in enumerate(csv.DictReader(f),1) if x['disposition']=='Review lead'}
        with (ATLAS/'research/coverage-review.csv').open() as f:
            self.assertTrue(leads <= {x['original_row'] for x in csv.DictReader(f)})
        self.assertEqual(len(leads),3233)
        self.assertEqual(sum(r['disposition']=='Review lead' for r in rows),2057)
        def states(family):
            return Counter(r['disposition'] for r in rows if r['family']==family)
        self.assertEqual(states('Historical distribution'),{'Retained asset':102,'Legacy asset only':411,'Build output':71})
        self.assertEqual(states('Regional cave survey'),{'No adopted ID':662,'Adopted comparison':3})
        self.assertEqual(states('ASI sheet inventory'),{'Sheet outline':18,'Catalogue only':135})
        self.assertEqual(states('Report screens'),{'Pair screen':260,'Excluded pair':4,'Outside pair list':112})
        pairs = {r['entries']+'|'+r['place_id'] for r in rows if r['family']=='Register entries' and r['place_id']}
        self.assertEqual(len(pairs),99)
        self.assertFalse(any(p.startswith('41|') for p in pairs))
        screens = read(ATLAS/'app/atlas-pair-screens.json')
        self.assertEqual(len(screens),81)
        self.assertTrue(screens.keys() <= pairs)
        self.assertEqual(sum(sum(n.values()) for v in screens.values() for n in v.values()),264)
        expected = Counter((r['entries']+'|'+r['place_id'],*r['basis'].split('.')[0].split(' · '))
                           for r in rows if r['family']=='Report screens' and r['place_id'])
        self.assertEqual(expected,{(p,k,field):n for p,v in screens.items() for k,t in v.items() for field,n in t.items()})
        counts = {}
        for row in rows:
            for entry in filter(None,row['entries'].split(',')):
                counts.setdefault(entry,{}).setdefault(row['family'],Counter())[row['disposition']] += 1
        self.assertEqual(counts, read(ATLAS/'app/atlas-inventory-counts.json'))

    def test_local_release_scripts(self):
        # Copy both scripts so their relative paths can only affect this fixture.
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            scripts = root/'atlas/scripts'
            scripts.mkdir(parents=True)
            for name in ('publish-pages.mjs', 'check-pages-payload.mjs'):
                shutil.copyfile(ATLAS/'scripts'/name, scripts/name)
            site = root/'atlas-site'
            (site/'research').mkdir(parents=True)
            (site/'minecraft').mkdir()
            (site/'minecraft/index.json').write_text('{}')
            for name in ('inventory.html', 'candidate-register.html', 'favicon.svg'):
                (site/name).write_text('fixture')
            restricted = site/'research/qumran-video-comparison.html'
            restricted.write_text('fixture')
            (site/'index.html').write_text('<link href="./favicon.svg">')
            homepage = root/'index.html'
            homepage.write_text('previous')
            env = dict(os.environ)
            env.pop('ATLAS_SITE_OUT', None)
            prepare = ['node', scripts/'publish-pages.mjs']
            subprocess.run(prepare, env=dict(env, ATLAS_SITE_OUT=str(root/'preview')), check=True)
            self.assertEqual(homepage.read_text(), 'previous')
            self.assertTrue(restricted.exists())
            subprocess.run(prepare, env=env, check=True)
            self.assertFalse(restricted.exists())
            self.assertEqual(homepage.read_text(), '<link href="/CopperScroll/atlas-site/favicon.svg">')
            output = root/'output'
            shutil.copytree(site, output/'atlas-site')
            shutil.copyfile(homepage, output/'index.html')
            validate = ['node', scripts/'check-pages-payload.mjs', '--site-dir', output]
            subprocess.run(validate, check=True, capture_output=True)
            (output/'atlas-site/extra.js').write_text('stale')
            result = subprocess.run(validate, text=True, capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn('Stale or missing Atlas files', result.stderr)

    def test_published_files_do_not_place_withheld_places(self):
        """The older bundles are served too, so they must follow the register."""
        withheld = {p['id'] for p in read(ATLAS/'app/atlas-data.json')['places']
                    if p.get('locationStatus')=='withheld'}
        self.assertEqual(len(withheld),17)
        site = ROOT/'atlas-site'
        self.assertFalse({p.stem for p in (site/'terrain').glob('*.json')} & withheld)
        # The older map's estimates hold the only exact positions these places had.
        positions = {k:(str(p['lat']),str(p['lon'])) for k,p in
                     read(ATLAS/'scripts/map-estimates.json')['positions'].items() if k in withheld}
        self.assertEqual(len(positions),13)
        ids = '|'.join(sorted(withheld))
        tagged = re.compile(r'(?:place_id|siteId)"?:\s*[`"](?:'+ids+r')[`"]')
        for path in site.rglob('*'):
            if path.suffix not in {'.js','.json','.html','.md','.csv','.geojson'}:
                continue
            text = path.read_text()
            for key,(lat,lon) in positions.items():
                at = text.find(lat)
                while at>=0:
                    beside = text[max(0,at-len(lon)-12):at+len(lat)+len(lon)+12]
                    self.assertNotIn(lon,beside,(key,str(path.relative_to(ROOT))))
                    at = text.find(lat,at+1)
            # Map features carry the ID of the place they mark.
            for match in tagged.finditer(text):
                before = text[max(0,match.start()-250):match.start()]
                self.assertNotRegex(before.rsplit('Feature',1)[-1] if 'Feature' in before else '',
                                    r'coordinates"?:',(match[0],str(path.relative_to(ROOT))))

    def test_atlas_data_comes_from_its_builder(self):
        """A change made only in the JSON would be lost at the next build."""
        with tempfile.TemporaryDirectory() as tmp:
            research, app = Path(tmp)/'research', Path(tmp)/'app'
            app.mkdir()
            research.mkdir()
            for path in (ATLAS/'research').iterdir():
                if path.is_file():
                    shutil.copyfile(path, research/path.name)
            subprocess.run([sys.executable,'-B',research/'build_atlas.py'],check=True,stdout=subprocess.DEVNULL)
            self.assertEqual((app/'atlas-data.json').read_bytes(),(ATLAS/'app/atlas-data.json').read_bytes())

    def test_pages_inputs(self):
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run([sys.executable,'-B',ATLAS/'scripts/reviewed-inputs.py',tmp],check=True)
            app, public = Path(tmp)/'app', Path(tmp)/'public'
            data = read(app/'atlas-data.json')
            self.assertEqual(len(data['entries']),61)
            self.assertEqual(sum(p['lat'] is not None for p in data['places']),29)
            withheld = [p for p in data['places'] if p.get('locationStatus')=='withheld']
            self.assertEqual(len(withheld),17)
            self.assertTrue(all(p['lat'] is None and p['lon'] is None for p in withheld))
            for name in ['image-sites','landscape-features','landscape-cave-survey']:
                self.assertFalse(read(app/f'atlas-{name}.json')['features'])
            self.assertFalse(read(app/'atlas-geographic-plans.json')['features']['features'])
            self.assertFalse((public/'context').exists())
            self.assertFalse((public/'introduction').exists())
            self.assertFalse((public/'reviewed-map.html').exists())
            self.assertTrue((public/'inventory.html').exists())
            plans = read(app/'atlas-site-plans.json')
            enabled = read(ATLAS/'app/atlas-public-models.json')
            self.assertEqual({p['id'] for p in plans},set().union(*enabled.values()))
            for e in data['entries']:
                for key in enabled.get(e['id'],[]):
                    plan = next(p for p in plans if p['id']==key)
                    self.assertTrue(any(c['placeId'] in plan['placeIds'] and c['status']!='eliminated'
                                        for c in e['candidates']))
            index = read(public/'minecraft/index.json')
            self.assertTrue(index['minecraft']['edition'])
            for key,build in index['sites'].items():
                self.assertTrue(key.endswith('.bare') or key=='siloam-receiver')
                self.assertTrue((public/'minecraft'/build['file']).exists())
                for ring in build.get('surroundings') or []:
                    self.assertIn(ring,index['sites'])
            for f in ('atlas-model-geometry.ts','atlas-walk-signs.ts'):
                for excluded in ('abu-saraj-iv17','kidron-bene-hezir/','doq-waterworks/'):
                    self.assertNotIn(excluded,(app/f).read_text())


if __name__ == '__main__':
    unittest.main()

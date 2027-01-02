"""Check the public register against the canonical Atlas and its reviewed models."""
import json
import unittest
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

ATLAS = Path(__file__).resolve().parents[1] / 'atlas'


def read_json(path):
    return json.loads((ATLAS / path).read_text(encoding='utf-8'))


class RegisterPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sections = []
        self.images = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'section':
            self.sections.append(attrs['id'])
        if tag == 'img':
            self.images.append(attrs['src'])


class PublicRegisterTests(unittest.TestCase):
    def setUp(self):
        self.register = read_json('research/register-v102.json')
        self.atlas = read_json('app/atlas-data.json')
        self.page = RegisterPage()
        self.page.feed((ATLAS / 'public/candidate-register.html').read_text())

    def test_entry_place_crosswalk(self):
        entries = {e['id']: e for e in self.atlas['entries']}
        slots = self.register['entries']
        self.assertEqual(self.page.sections, ['E' + r['entry'] for r in slots])
        self.assertEqual(len(set(self.page.sections)), 61)
        # The register file is a dated v102 record. Rows added later are listed apart from it.
        added = self.register['candidatesAddedAfter']
        lifted = self.register['decisionsLiftedAfter']
        for slot in slots:
            row = entries[slot['entry']]
            self.assertCountEqual([c['placeId'] for c in row['candidates']],
                                  [c['placeId'] for c in slot['candidates']] + added.get(slot['entry'], []))
            retired = {c['placeId'] for c in slot['candidates'] if 'decision' in c}
            since = set(lifted.get(slot['entry'], {}))
            self.assertLessEqual(since, retired)
            self.assertEqual(retired - since, {c['placeId'] for c in row['candidates']
                                       if c['status'] == 'eliminated'})

    def test_source_coverage_and_unplaced_records(self):
        counts = Counter(self.register['extentAudit']['polygonsByPlaceId'].values())
        self.assertEqual(counts, {0: 3, 1: 31})
        places = {p['id']: p for p in self.atlas['places']}
        for pid, review in self.register['locationReview'].items():
            self.assertTrue(review['source'] and review['reason'])
            self.assertEqual(places[pid]['locationStatus'], review['status'])
            if review['status'] in ('regional', 'public'):
                self.assertIsNotNone(places[pid]['lat'])
                continue
            self.assertIsNone(places[pid]['lat'])
            self.assertIsNone(places[pid]['lon'])

    def test_model_views_have_plans_and_assets(self):
        approved = read_json('app/atlas-public-models.json')
        plans = {p['id']: p for p in read_json('app/atlas-site-plans.json')}
        slots = {r['entry']: {c['placeId'] for c in r['candidates']}
                 for r in self.register['entries']}
        images = []
        for entry, model_ids in approved.items():
            for key in model_ids:
                plan = plans[key]
                self.assertTrue(slots[entry].intersection(plan['placeIds']))
                self.assertTrue(plan['source'])
                self.assertTrue((ATLAS / 'public/minecraft' / (key + '.bin.gz')).is_file())
                image = 'register-models/' + key + '.png'
                self.assertTrue((ATLAS / 'public' / image).read_bytes().startswith(b'\x89PNG'))
                images.append(image)
        self.assertCountEqual(self.page.images, images)

class PublicExportTests(unittest.TestCase):
    def test_reviewed_output_boundary(self):
        import runpy
        from tempfile import TemporaryDirectory
        builder = runpy.run_path(str(ATLAS / 'scripts/build-public-atlas.py'))
        files = builder['assemble']()
        self.assertEqual(set(files), {'index.html', 'reviewed-map.html', 'candidate-register.html', 'inventory.html'} |
                         {'register-models/' + model + '.png' for model in builder['MODELS']})
        self.assertEqual(files['reviewed-map.html'], (ATLAS / 'public/reviewed-map.html').read_bytes())
        places = builder['payload']()['places']
        for row in places.values():
            if row['state'] in {'unresolved', 'withheld'}:
                self.assertNotIn('point', row)
        with TemporaryDirectory() as temp:
            out = Path(temp)
            (out / 'legacy.json').write_text('{}')
            with self.assertRaises(ValueError):
                builder['export'](out)

class SourceInventoryTests(unittest.TestCase):
    def setUp(self):
        import csv
        with (ATLAS / 'research/map-cave-inventory.csv').open() as source:
            self.rows=list(csv.DictReader(source))

    def test_catalogue_and_overlay_are_distinct(self):
        historic=[r for r in self.rows if r['family']=='1952 numbered catalogue']
        self.assertEqual({r['locator'] for r in historic},{str(i) for i in range(1,41)})
        self.assertEqual(sum(r['disposition']=='Historical layer' for r in historic),27)
        frozen=[r for r in self.rows if r['family']=='Regional cave survey']
        self.assertEqual(len({r['source_id'] for r in frozen}),665)
        self.assertEqual({r['place_id'] for r in frozen if r['place_id']},
                         {'abu_saraj_iv17','xii53','x35_cave13'})
        self.assertEqual(sum(r['family']=='Cave duplicate review' for r in self.rows),40)
        self.assertEqual(sum(r['family']=='IAA cave crosswalk' and r['disposition']=='Unresolved'
                             for r in self.rows),135)

    def test_plan_coverage_and_safety(self):
        approved={p for plans in read_json('app/atlas-public-models.json').values() for p in plans}
        rows=[r for r in self.rows if r['family']=='Site plans']
        self.assertEqual({r['locator'] for r in rows},{p['id'] for p in read_json('app/atlas-site-plans.json')})
        self.assertEqual({r['locator'] for r in rows if r['disposition']=='Supported public view'},approved)
        self.assertEqual(sum(r['family']=='ASI Jerusalem subset' for r in self.rows),18)

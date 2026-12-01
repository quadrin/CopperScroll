#!/usr/bin/env python3
"""East belt of the water inventory (Peraea): the east bank of the Jordan from the Dead Sea to the Ajlun hills.

Run from the repository root:
  python3 research/regional/water_systems/scripts/build_east_belt.py
  python3 -I research/regional/water_systems/scripts/score_a1.py east_belt_2026-11-30/water_east.csv east_belt_2026-11-30/a1

Belt (ASSUMPTION, a project choice): 31.40-32.35 N, 35.52-35.85 E.
Survey source: MEGA-Jordan (Department of Antiquities of Jordan), public endpoints, read on 30 November 2026.
  The site list with element flags is the export of 19 November 2026; for the 161 sites in the belt with a water
  element, the per-site element report gives each element its type and period. They are in
  east_belt_2026-11-30/mega_water_elements.json (283 water elements at 159 sites). Raw responses are kept outside the
  repository.
  One row per water element. MEGA records no attributes (head, side, size, shape, feed), so every attribute is
  unknown. Element periods are survey or legacy labels: they never fail a row.
Literature rows: literature_data_east.py.
"""
import csv, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
import build_north_belt as N  # noqa: E402

OUT = os.path.join(C.LANE, 'east_belt_2026-11-30')
TYPE = {'834': 'aqueduct', '835': 'cistern', '836': 'dam', '837': 'aqueduct', '838': 'reservoir_pool', '839': 'well',
        '840': 'water_system'}
IN = ('9044', '9041', '9042', '9043', '9036', '9037', '9038', '9039', '9040')   # Early Roman, Nabataean, Hellenistic
PARTLY = ('9046',)                                                                # Roman, unspecified


def date_code(periods):
    codes = [p.split()[0] for p in periods.split(';') if p.strip()]
    if any(c in IN for c in codes):
        return 'in_hedged'
    if any(c in PARTLY for c in codes):
        return 'partly'
    if all(c == '9999' for c in codes):
        return 'undated'
    return 'out'


def mega_rows():
    els = json.load(open(os.path.join(OUT, 'mega_water_elements.json'), encoding='utf-8'))
    out = []
    for e in els:
        code = e['element_type'].split()[0]
        r = {k: '' for k in C.COLUMNS + N.EXTRA}
        r.update(id=f"MEGA-{e['mega_number']}/{e['element_mega_number']}", lineage='MEGA', source='MEGA-Jordan',
                 record_id=e['element_mega_number'], locator=f"site {e['mega_number']}, JADIS {e['jadis']}",
                 name=e['name'], site_key=f"mega_{e['mega_number']}", type=TYPE[code], aggregate='no', count='1',
                 lat=e['lat'], lon=e['lon'], crs='EPSG:4326', precision_m='500',
                 coord_source='MEGA-Jordan site centroid', period_as_given=e['element_periods'],
                 date_code=date_code(e['element_periods']), excavated='unknown', label='EVIDENCE',
                 notes=e['element_type'] + ('' if e['element_name'] in ('', 'None') else '; ' + e['element_name']),
                 in_box='east_belt')
        for k in ('feed', 'feed_wadi', 'flow_from', 'shape', 'plaster', 'entrance', 'great', 'north', 'head', 'bend',
                  'wall_at_outlet', 'fissure_east', 'solomon'):
            r[k] = 'unknown'
        for k in ('qelt', 'kidron_feed', 'cypros', 'jericho_oasis', 'qumran'):
            r[k] = 'no'
        out.append(r)
    return out


def main():
    rows = sorted(mega_rows() + N.lit_rows('literature_data_east', 'east_belt'), key=lambda r: (r['lineage'], r['id']))
    with open(os.path.join(OUT, 'water_east.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=C.COLUMNS + N.EXTRA, lineterminator='\n', extrasaction='ignore')
        w.writeheader(); w.writerows(rows)
    print(len(rows), 'rows')


if __name__ == '__main__':
    main()

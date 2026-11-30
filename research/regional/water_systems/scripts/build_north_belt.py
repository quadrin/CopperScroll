#!/usr/bin/env python3
"""North belt of the water inventory: Samaria hills and the Jordan valley up to Beth Shean.

Run from the repository root:
  python3 research/regional/water_systems/scripts/build_north_belt.py WBADB_data1.xlsx ASI_CACHE_DIR

The frozen inventory (water.csv) stops at the box of PLAN.md §2, which was drawn around the editors' places.
This script collects the same two survey sources for a belt north of that box, with the frozen coding rules of
build_survey.py (same word lists, same attribute codes). No literature rows and no HA-ESI rows are added yet.

Belt (ASSUMPTION, a project choice): 31.90-32.55 N, 35.05-35.60 E.
ASI maps: every online map whose centre point is inside the belt widened by 0.05 degrees. Their English GeoJSON
is fetched into ASI_CACHE_DIR (outside the repository), one request per 1.2 s, as fetch_asi.py does.
Writes north_belt_2026-11-30/water_north.csv and asi_manifest.csv. Score it with:
  python3 -I research/regional/water_systems/scripts/score_a1.py north_belt_2026-11-30/water_north.csv north_belt_2026-11-30/a1
"""
import csv, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
import build_survey as B  # noqa: E402
import fetch_asi as FA  # noqa: E402

BELT = dict(lat_lo=31.900, lat_hi=32.550, lon_lo=35.050, lon_hi=35.600)
PAD = 0.05
EXTRA = ['near_bend_m', 'fissure_m', 'dest_lat', 'dest_lon', 'dest_prec', 'in_box', 'covered_by']
OUT = os.path.join(C.LANE, 'north_belt_2026-11-30')


def main(xlsx, cache):
    os.makedirs(cache, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    manifest, last = {}, [0.0]
    maps = FA.get(FA.BASE + 'Service_Eng.aspx/GetMaps', os.path.join(cache, 'Service_Eng_GetMaps.json'), manifest, last)['d']
    if isinstance(maps, str):
        maps = json.loads(maps)
    sel = [m for m in maps if BELT['lat_lo'] - PAD <= m['LatSWNE'] <= BELT['lat_hi'] + PAD
           and BELT['lon_lo'] - PAD <= m['LongSWNE'] <= BELT['lon_hi'] + PAD]
    asi = {}
    for m in sorted(sel, key=lambda m: str(m['map_num'])):
        url = FA.BASE + f"Service_Eng.aspx/GetPolygonsSites?MapId={m['id']}&sitesId=null"
        if FA.get(url, os.path.join(cache, f"GetPolygonsSites_en_map{m['id']}.json"), manifest, last) is not None:
            asi[str(m['id'])] = str(m['map_num']).strip()
    C.BOX = BELT            # in_box() reads the module value
    C.ASI_MAPS = asi
    places = C.load_places()
    wrows, wmeta = B.build_wbadb(xlsx, places)
    arows, ameta = B.build_asi(cache, places)
    B.dedup(wrows, wmeta, ameta, arows)
    rows = sorted(wrows + arows, key=lambda r: (r['lineage'], r['id']))
    for r in rows:
        for k in EXTRA:
            r[k] = ''
        r['in_box'] = 'north_belt'
    with open(os.path.join(OUT, 'water_north.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=C.COLUMNS + EXTRA, lineterminator='\n'); w.writeheader(); w.writerows(rows)
    with open(os.path.join(OUT, 'asi_manifest.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['file', 'url', 'http_status', 'bytes', 'sha256', 'fetched_utc'], lineterminator='\n')
        w.writeheader(); w.writerows(manifest[k] for k in sorted(manifest))
    print('ASI maps', sorted(asi.values()), '| WBADB rows', len(wrows), '| ASI rows', len(arows))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])

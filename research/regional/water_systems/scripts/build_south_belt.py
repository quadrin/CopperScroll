#!/usr/bin/env python3
"""South belt of the water inventory: the Dead Sea shore from ʿEin Gedi to Masada and the hills west of it.

Run from the repository root:
  python3 research/regional/water_systems/scripts/build_south_belt.py WBADB_data1.xlsx ASI_CACHE_DIR
  python3 -I research/regional/water_systems/scripts/score_a1.py south_belt_2026-11-30/water_south.csv south_belt_2026-11-30/a1

Belt (ASSUMPTION, a project choice): 31.20-31.60 N, 35.05-35.45 E, south of the frozen box of PLAN.md §2.
Same sources and coding rules as build_north_belt.py: WBADB (West Bank only, so not ʿEin Gedi or Masada), the ASI
online maps whose centre is in the belt widened by 0.05 degrees, and the hand-coded rows of literature_data_south.py.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
import build_north_belt as N  # noqa: E402

BELT = dict(lat_lo=31.200, lat_hi=31.600, lon_lo=35.050, lon_hi=35.450)
OUT = os.path.join(C.LANE, 'south_belt_2026-11-30')

if __name__ == '__main__':
    N.main(sys.argv[1], sys.argv[2], belt=BELT, module='literature_data_south', out=OUT, tag='south_belt',
           fname='water_south.csv')

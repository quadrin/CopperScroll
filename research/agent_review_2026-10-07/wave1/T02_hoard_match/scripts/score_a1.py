#!/usr/bin/env python3
"""Hoard match without leader proximity (amendment of 30 November 2026, section C). Standard library only.

Run from the repository root:  python3 -I research/agent_review_2026-10-07/wave1/T02_hoard_match/scripts/score_a1.py

score.py stays as the frozen record. Its R component rises with nearness to an atlas candidate site, so it
measures agreement with the current placement model. This script reads the stored scores_all.csv, removes R from
the sum (S_a1 = L + C + K + P + D) and keeps the distance to the nearest atlas candidate as a descriptive column.
The location-permutation null test of score.py does not apply: without R the score has no location term.
Writes a1_2026-11-30/scores_no_region.csv and top_pairs_no_region.csv.
"""
import csv, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, 'a1_2026-11-30')


def main():
    os.makedirs(OUT, exist_ok=True)
    rows = list(csv.DictReader(open(os.path.join(HERE, 'scores_all.csv'), encoding='utf-8')))
    out = []
    for r in rows:
        s = sum(int(r[k]) for k in 'LCKPD')
        out.append(dict(record=r['record'], record_name=r['record_name'], entry=r['entry'], entry_title=r['entry_title'],
                        L=r['L'], C=r['C'], K=r['K'], P=r['P'], D=r['D'], S_a1=s, S_frozen=r['S'], R_frozen=r['R'],
                        nearest_atlas_candidate_km_and_id=r['nearest']))
    out.sort(key=lambda r: (-r['S_a1'], r['record'], r['entry']))
    for name, rs in (('scores_no_region.csv', out), ('top_pairs_no_region.csv', out[:60])):
        with open(os.path.join(OUT, name), 'w', newline='', encoding='utf-8') as f:
            w = csv.DictWriter(f, fieldnames=list(out[0]), lineterminator='\n'); w.writeheader(); w.writerows(rs)
    print(len(out), 'pairs; max S_a1', out[0]['S_a1'])


if __name__ == '__main__':
    main()

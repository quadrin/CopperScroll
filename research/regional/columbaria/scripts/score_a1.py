#!/usr/bin/env python3
"""Re-score columbaria.csv under the amendment of 30 November 2026 (evidence tiers). Standard library only.

Run from the repository root:  python3 -I research/regional/columbaria/scripts/score_a1.py

Differences from score.py (which stays as the frozen record, with its stored tables):
  C. No place gate. The distances to the two Netophah points (N1, N2) and the latitude are raw descriptive
     columns. The three latitude lines for "the south" are not scored: south of what is an editor's choice.
     S-C (the source puts the columbarium in the southern part of its own fort or site) stays as a clause.
     Rows outside the region polygon are scored too; the inventory itself covers only that polygon.
  B. A period code never fails a row: L (later than the window) gives UNKNOWN, and the code is reported.
Entry 38 has no feature clause in this lane other than "a columbarium", so every row is equal for it.
Writes a1_2026-11-30/scores.csv and counts.csv.
"""
import csv, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import score as S  # noqa: E402

OUT = os.path.join(S.FOLDER, 'a1_2026-11-30')


def main():
    os.makedirs(OUT, exist_ok=True)
    rows = [r for r in S.load_rows() if not r['dup_of']]
    out, counts = [], {}
    for r in rows:
        s = S.score_row(r)
        p = 'M' if r['date_code'] == 'D' else 'U'
        rec = dict(id=r['id'], name=r['name'], source=r['source'], in_region=r['in_region'], lat=r['lat'], lon=r['lon'],
                   date_code=r['date_code'], km_N1=s['N1_km'], km_N2=s['N2_km'], model_masada=s['Masada'],
                   fort_survey=s['F_survey'], fort_text=s['F_text'], fort_or_tower_survey=s['Fplus_survey'],
                   fort_or_tower_text=s['Fplus_text'], south_part_of_site=s['S_C'], storeys2=s['L2'], storeys3=s['L3'],
                   down_from_above=s['A'], period=p)
        br = {}
        for fname, f in (('fort', s['F_survey']), ('fort_text', s['F_text']), ('fort_or_tower', s['Fplus_survey'])):
            for lname, l in (('2storeys', s['L2']), ('3storeys', s['L3'])):
                br[f'44|{fname}|{lname}'] = S.combine([f, l, s['A']])
                br[f'44|{fname}|{lname}|south_part'] = S.combine([f, l, s['A'], s['S_C']])
        br['44|structure_only|2storeys'] = S.combine([s['L2'], s['A']])
        br['44|structure_only|3storeys'] = S.combine([s['L3'], s['A']])
        rec.update(br)
        rec['n_match_clauses'] = sum(v == 'M' for v in (s['Fplus_survey'], s['L2'], s['A'], s['S_C']))
        out.append(rec)
        for k, v in br.items():
            c = counts.setdefault(k, dict(N=0, M=0, F=0, U=0)); c['N'] += 1; c[v] += 1
    with open(os.path.join(OUT, 'scores.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(out[0]), lineterminator='\n'); w.writeheader(); w.writerows(out)
    with open(os.path.join(OUT, 'counts.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n'); w.writerow(['branch', 'N', 'k_match', 'f_fail', 'm_unknown'])
        for k in sorted(counts):
            c = counts[k]; w.writerow([k, c['N'], c['M'], c['F'], c['U']])
    print(len(out), 'rows')


if __name__ == '__main__':
    main()

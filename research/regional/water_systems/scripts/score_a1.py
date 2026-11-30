#!/usr/bin/env python3
"""Re-score water.csv under the amendment of 30 November 2026 (evidence tiers). Standard library only.

Run from the repository root:
  python3 -I research/regional/water_systems/scripts/score_a1.py [INPUT.csv OUT_DIR]   (paths inside the lane folder)

Differences from score.py (which stays as the frozen record, with its stored tables):
  C. No place clause in any branch. Editors' placements are descriptive model columns
     (model_* and raw distances in km), never a MATCH or FAIL of the installation.
     The fixed list of "great wadis" is not scored; the named wadi is reported.
  B. A date never fails a row here. date_code is reported. A row dated outside the window by a
     literature source is listed in date_out_literature.csv for a check by hand.
  A. Direction: delta from north 0-45 MATCH, over 45 to 135 UNKNOWN (off-axis), over 135 FAIL.
     Distance limits give MATCH inside and UNKNOWN beyond; raw distances are reported.
  Rows without a point ("unplaced") are scored too. The inventory itself covers only the box of PLAN.md §2.
Writes a1_2026-11-30/scores.csv, counts.csv, matches.csv, near.csv, date_out_literature.csv.
"""
import csv, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
import score as S  # noqa: E402

M, F, U, NS = S.M, S.F, S.U, S.NS
OUT = os.path.join(C.LANE, 'a1_2026-11-30')
DELTA = {'N': 0, 'NNE': 22.5, 'NNW': 22.5, 'NE': 45, 'NW': 45, 'ENE': 67.5, 'WNW': 67.5, 'E': 90, 'W': 90,
         'ESE': 112.5, 'WSW': 112.5, 'SE': 135, 'SW': 135, 'SSE': 157.5, 'SSW': 157.5, 'S': 180}


def cls(delta):
    if delta is None:
        return U
    return M if delta <= 45 else (U if delta <= 135 else F)


def flow(r):
    """(code, delta_deg) for 'from the north' as the direction the water comes from."""
    f = (r['flow_from'] or '').strip()
    if f in DELTA:
        return cls(DELTA[f]), DELTA[f]
    lat, lon, dlat, dlon = S.flt(r['lat']), S.flt(r['lon']), S.flt(r.get('dest_lat')), S.flt(r.get('dest_lon'))
    if None in (lat, lon, dlat, dlon):
        return U, None
    sep = C.km(dlat, dlon, lat, lon) * 1000.0
    prec = max(S.flt(r['precision_m']) or 0.0, S.flt(r.get('dest_prec')) or 0.0)
    b = C.bearing(dlat, dlon, lat, lon)
    d = min(b, 360 - b)
    return (U if sep < 3 * prec else cls(d)), round(d, 1)


def side(r):
    ms = (r['marker_side'] or '').strip()
    return (cls(DELTA[ms]), DELTA[ms]) if ms in DELTA else (U, None)


def score_row(r):
    out, t = [], r['type']
    if t == 'aqueduct':
        H = S.tri(r['head'], no=U)
        fl, sd = flow(r), side(r)
        for s in ('stone', 'pool', 'any'):
            mk = S.marker_present(r, s)
            out.append(('21', f'S-{s}|N-side', dict(head=H, marker=mk, side=sd[0] if mk == M else U)))
            out.append(('21', f'S-{s}|F-flow', dict(head=H, marker=mk, flow=fl[0])))
        out.append(('21', 'S-open|F-flow', dict(head=H, flow=fl[0])))
    if t in ('reservoir_pool', 'cistern'):
        for elig in S.eligibilities(r):
            name = M if r['solomon'] == 'yes' else U
            out.append(('22', f'{elig}|fissure-1km', dict(name=name, fissure=S.fissure(r, 1.0))))
            out.append(('29', elig, dict(conduit=S.conduit29(r), great=S.tri(r['great']), north=S.tri(r['north']),
                                         four=M if r['shape'] == 'four_sides' else (F if r['shape'] == 'not_four_sides' else U))))
            out.append(('46', elig, dict(entrance=M if r['entrance'] == 'yes' else U)))
    if t in ('spring', 'aqueduct', 'outlet'):
        o = M if t in ('spring', 'outlet') else S.tri(r['head'], no=U)
        ob = 'O-spring' if t == 'spring' else 'O-built'
        out.append(('32', f'{ob}|T-wall', dict(outlet=o, tur=M if r['wall_at_outlet'] == 'yes' else U)))
        out.append(('32', f'{ob}|T-none', dict(outlet=o)))
    if t in ('waterfall', 'dam', 'reservoir_pool'):
        nb = S.flt(r.get('near_bend_m'))
        out.append(('42', ('W-fall' if t == 'waterfall' else 'W-dam') + '|bend-1km', dict(bend=M if (nb is not None and nb <= 1000) else U)))
    if t in ('cistern', 'well'):
        ch = M if r['feed'] in ('channel', 'wadi_diversion', 'aqueduct') else (F if r['feed'] in ('roof_runoff', 'runoff', 'groundwater') else U)
        d = dict(channels=ch, wadi=S.tri(r['feed_wadi']))
        if t == 'cistern':
            out.append(('45', 'C-plaster', dict(d, plaster=S.tri(r['plaster']))))
            out.append(('45', 'C-open', d))
        else:
            out.append(('45', 'M-well', d))
    return out


def models(r, places):
    """Descriptive columns: which editors' placements the row agrees with, and raw distances."""
    lat, lon = S.flt(r['lat']), S.flt(r['lon'])
    dist = lambda p: '' if lat is None else round(C.km(lat, lon, p[0], p[1]), 2)
    fl, sd = flow(r), side(r)
    return dict(model_sekakah_qumran=r.get('qumran', ''), model_kozeba_qelt=r['qelt'], model_qi_kidron=r['kidron_feed'],
                model_qi_cypros=r['cypros'], model_qi_jericho=r['jericho_oasis'],
                km_ramat_rahel=dist(places['ramat_rahel']), km_ein_karem=dist(C.EIN_KAREM), named_wadi=r['named_wadi'],
                flow_delta_deg='' if fl[1] is None else fl[1], side_delta_deg='' if sd[1] is None else sd[1],
                fissure_m=r.get('fissure_m', ''), near_bend_m=r.get('near_bend_m', ''))


def main(src=None, out=None):
    global OUT
    src = os.path.join(C.LANE, src) if src else os.path.join(C.LANE, 'water.csv')
    OUT = os.path.join(C.LANE, out) if out else OUT
    os.makedirs(OUT, exist_ok=True)
    places = C.load_places()
    with open(src, encoding='utf-8') as f:
        rows = [r for r in csv.DictReader(f) if not r['dup_of'] and not r['superseded_by']]
    scores, counts = [], {}
    for r in rows:
        md = models(r, places)
        for entry, branch, clauses in score_row(r):
            ov = S.overall(clauses.values())
            n_match = sum(v == M for v in clauses.values())
            scores.append(dict(id=r['id'], name=r['name'], lineage=r['lineage'], source=r['source'], type=r['type'], entry=entry,
                               branch=branch, clauses=';'.join(f'{k}={v}' for k, v in clauses.items()), overall=ov,
                               n_match=n_match, n_clauses=len(clauses), date_code=r['date_code'], excavated=r['excavated'],
                               in_box=r['in_box'], lat=r['lat'], lon=r['lon'], precision_m=r['precision_m'], **md))
            c = counts.setdefault((entry, branch), dict(N=0, k=0, f=0, m=0))
            c['N'] += 1
            c['k' if ov == M else ('f' if ov == F else 'm')] += 1
    cols = list(scores[0])
    def write(name, rs):
        with open(os.path.join(OUT, name), 'w', newline='', encoding='utf-8') as f:
            w = csv.DictWriter(f, fieldnames=cols, lineterminator='\n'); w.writeheader(); w.writerows(rs)
    write('scores.csv', scores)
    write('matches.csv', [s for s in scores if s['overall'] == M])
    write('near.csv', [s for s in scores if s['overall'] == U and s['n_clauses'] >= 2 and s['n_match'] == s['n_clauses'] - 1 and 'FAIL' not in s['clauses']])
    with open(os.path.join(OUT, 'counts.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n'); w.writerow(['entry', 'branch', 'N', 'k_match', 'f_fail', 'm_unknown'])
        for k in sorted(counts):
            c = counts[k]; w.writerow([k[0], k[1], c['N'], c['k'], c['f'], c['m']])
    with open(os.path.join(OUT, 'date_out_literature.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n'); w.writerow(['id', 'name', 'source', 'type', 'period_as_given', 'excavated'])
        for r in rows:
            if r['date_code'] == 'out' and r['lineage'] == 'LIT':
                w.writerow([r['id'], r['name'], r['source'], r['type'], r['period_as_given'], r['excavated']])
    print(len(rows), 'rows;', len(scores), 'scored')


if __name__ == '__main__':
    main(*sys.argv[1:3])

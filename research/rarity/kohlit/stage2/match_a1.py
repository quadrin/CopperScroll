#!/usr/bin/env python3
"""Koḥlit rarity, Stage 2, re-run under the amendment of 30 November 2026 (direction classes). Geometry only.

Usage:
    python3 match_a1.py WBADB_data1.xlsx OUT_DIR [NIGRO_GEOM.json]

match.py and the stored results stay as the frozen record. The unit packets are outside the repository, but
the matcher takes each feature's bearing and distance from WBADB rows (source 1) and Nigro 2011 entries
(source 5) only. This script rebuilds the WBADB geometry from the hash-pinned spreadsheet, exactly as
build_packets.py does, and applies the coded sheets to it.

Without NIGRO_GEOM.json a feature that takes its position from a Nigro catalogue entry has no position
(UNKNOWN). Only units of the Jericho oasis are affected.

Two runs are written:
  frozen_rule/  the frozen quadrant rule on the rebuilt geometry. It is a check: it must reproduce the stored
                results, apart from features placed by a Nigro entry.
  a1/           the amendment's rule. delta = angle from the named direction.
                delta 0-45 and inside the distance limit: in position (can MATCH).
                delta over 135: positively elsewhere. Everything else, including "beyond the limit": unknown.
Also written: a1/features.csv, with the raw distance and delta of every positioned feature.
"""
from __future__ import annotations
import csv, json, math, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE / "addendum_s4"))
import match as M  # noqa: E402
import merge_s4 as S4  # noqa: E402
C = M.C
CENTRE = {"C1": 90.0, "C2": 0.0, "C3": 0.0}


def precision_m(x, y):
    for p in (1000, 500, 100, 50, 10):
        if int(round(x)) % p == 0 and int(round(y)) % p == 0:
            return p
    return 1


def geometry(ux, uy, uprec, fx, fy, fprec):
    d = math.hypot(fx - ux, fy - uy)
    coarse = max(uprec, fprec)
    b = (math.degrees(math.atan2(fx - ux, fy - uy)) + 360.0) % 360.0
    return {"distance_m": round(d), "bearing_deg": round(b, 1) if d > 0 else None, "precision_m": coarse,
            "bearing_valid": bool(d >= 3 * coarse)}


def wbadb_points(xlsx):
    import pandas as pd
    sys.path.insert(0, str(M.KOHLIT))
    import stage1_screen as s1a
    if s1a.sha256(Path(xlsx)) != s1a.WBADB_SHA256:
        sys.exit("WBADB hash does not match the frozen value")
    book = pd.ExcelFile(xlsx)
    sur, exc = book.parse("Surveyed"), book.parse("Excavations")
    sur["row_id"] = "S" + sur["Index"].astype(str); exc["row_id"] = "E" + exc["Index"].astype(str)
    rows = pd.concat([sur, exc], ignore_index=True, sort=False)
    rows = rows[pd.to_numeric(rows["X"], errors="coerce").notna() & pd.to_numeric(rows["Y"], errors="coerce").notna()]
    return {r["row_id"]: (int(float(r["X"])), int(float(r["Y"]))) for _, r in rows.iterrows()}


def delta(b, centre):
    return abs((b - centre + 180.0) % 360.0 - 180.0)


def feature_geom(f, refs):
    """(bearing_deg or None, distance_m or None, basis) for one coded feature."""
    p = f.get("position") or {}
    k = p.get("kind")
    if k == "grid":
        g = refs.get(p.get("ref"))
        if not g:
            return None, None, "grid: reference has no geometry here"
        if not g.get("bearing_valid") or g.get("bearing_deg") is None:
            return None, g.get("distance_m"), "grid: closer than three times the point precision"
        return g["bearing_deg"], g["distance_m"], "grid"
    if k == "plan":
        b, d = p.get("bearing_deg"), p.get("distance_m")
        return (None if b is None else float(b) % 360), (None if d is None else float(d)), "plan"
    if k == "words" and p.get("relative_to") == "unit":
        w = (p.get("direction") or "").strip()
        d = p.get("distance_m")
        d = None if d is None else float(d)
        if w.lower() in C["east_part_words"]:
            return 90.0, d, "words: east part"
        if w.upper() in C["compass_deg"]:
            return float(C["compass_deg"][w.upper()]), d, "words"
    return None, None, k or "none"


def make_position_a1(centre_of):
    def position(f, sector, limit, refs, east_part_ok):
        b, d, basis = feature_geom(f, refs)
        if b is None:
            return None
        if basis == "words: east part":
            return (True if (d is None or d <= limit) else None) if east_part_ok else None
        dl = delta(b, centre_of(sector))
        if dl > 135:
            return False
        if dl <= 45 and (d is None or d <= limit):
            return True
        return None
    return position


def run(points, A, B, units, position, nigro_geom):
    old = M.position
    M.position = position
    final = {}
    try:
        for uid, u in units.items():
            if not u["stage2"]:
                continue
            ux, uy = points[uid]
            up = precision_m(ux, uy)
            refs = {rid: geometry(ux, uy, up, x, y, precision_m(x, y)) for rid, (x, y) in points.items()
                    if rid != uid and math.hypot(x - ux, y - uy) <= 2000}
            for ref, (x, y) in (nigro_geom or {}).items():
                if math.hypot(x - ux, y - uy) <= 2000:
                    refs[ref] = geometry(ux, uy, up, x, y, 30)
            va = M.unit_values(A[uid], refs)
            vb = M.unit_values(B[uid], refs) if uid in B else None
            final[uid] = ({key: {c: (va[key][c] if (vb is None or va[key][c] == vb[key][c]) else "UNKNOWN")
                                 for c in M.CONDITIONS} for key in va}, va[("primary", "with")]["_features"], refs)
    finally:
        M.position = old
    return final


def write(out, units, final):
    out.mkdir(parents=True, exist_ok=True)
    rows = []
    for uid, u in units.items():
        keys = [(v, n) for v in C["variants"] for n in ("with", "without")]
        for key in keys:
            cv = final[uid][0][key] if uid in final else {c: "UNKNOWN" for c in M.CONDITIONS}
            r = {"unit_id": uid, "name": u["name"], "variant": key[0], "nigro": key[1], "main_set": u["main"],
                 "in_R2": u["R2"], "excavated": u["excavated"], "coverage": u["coverage"],
                 "stage1": "to Stage 2" if u["stage2"] else "not recorded"}
            r.update({c: cv[c] for c in M.CONDITIONS})
            r.update({br: M.combine([cv[c] for c in conds]) for br, conds in M.BRANCHES.items()})
            rows.append(r)
    with open(out / "unit_results.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    return rows


def main(xlsx, out_dir, nigro_json=None):
    out = Path(out_dir)
    points = wbadb_points(xlsx)
    nig = {k: tuple(v) for k, v in json.loads(Path(nigro_json).read_text())["points"].items()} if nigro_json else None
    units = M.all_units()
    A0, B0 = M.load_sheets(HERE / "coded" / "A"), M.load_sheets(HERE / "coded" / "B")
    s4a, s4b = M.load_sheets(HERE / "addendum_s4" / "coded_s4" / "A"), M.load_sheets(HERE / "addendum_s4" / "coded_s4" / "B")
    A = {u: (S4.merge(s, s4a[u]) if u in s4a else s) for u, s in A0.items()}
    B = {u: (S4.merge(s, s4b[u]) if u in s4b else s) for u, s in B0.items()}
    B.update(M.load_sheets(HERE / "addendum_s4" / "coded_B_full"))
    centre = lambda sector: 90.0 if list(sector) == C["sectors_deg"]["C1_east"] else 0.0
    frozen = run(points, A, B, units, M.position, nig)
    a1 = run(points, A, B, units, make_position_a1(centre), nig)
    rf = write(out / "frozen_rule", units, frozen)
    ra = write(out / "a1", units, a1)
    # every positioned feature, with raw distance and delta
    feats = []
    for uid, (_, _, refs) in a1.items():
        for f in A[uid]["features"]:
            b, d, basis = feature_geom(f, refs)
            if b is None and d is None:
                continue
            t = f["type"]
            centre_deg = 90.0 if t == "pool" else 0.0
            feats.append({"unit_id": uid, "unit": units[uid]["name"], "feature_id": f["id"], "type": t,
                          "subtype": f.get("subtype", ""), "source": f["source"], "date": f["date"]["code"],
                          "named_direction": "east" if t == "pool" else "north", "bearing_deg": "" if b is None else b,
                          "delta_deg": "" if b is None else round(delta(b, centre_deg), 1),
                          "distance_m": "" if d is None else d, "basis": basis, "cite": f.get("cite", "")})
    with open(out / "a1" / "features.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(feats[0])); w.writeheader(); w.writerows(feats)
    print(len(frozen), "stage-2 units;", len(feats), "positioned features")
    return rf, ra


if __name__ == "__main__":
    main(*sys.argv[1:])

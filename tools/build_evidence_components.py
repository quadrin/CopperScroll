#!/usr/bin/env python3
"""Build the evidence-component ratings outputs.

Input:  research/assessments/evidence_components/ratings.json (reviewed ratings, one row per atlas candidate)
Output: research/assessments/evidence_components/ratings.csv
        atlas/app/atlas-components.json (compact copy for the atlas)

  python3 tools/build_evidence_components.py            # validate and write outputs
  python3 tools/build_evidence_components.py --check    # validate and fail if outputs are stale
  python3 tools/build_evidence_components.py --merge DIR  # first assembly from rater part files

The rubric is research/assessments/evidence_components/RUBRIC.md.
"""
import argparse, csv, io, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / "research/assessments/evidence_components"
RATINGS = DIR / "ratings.json"
CSV_OUT = DIR / "ratings.csv"
ATLAS_DATA = ROOT / "atlas/app/atlas-data.json"
ATLAS_OUT = ROOT / "atlas/app/atlas-components.json"
LABELS = {3: "strong", 2: "partial", 1: "weak", 0: "none"}
U_VALUES = {"discriminates", "not unique", "conditionally excluded", "untested"}
LEVEL_KEYS = ("R", "P", "F", "D")
OPEN = "u"  # rubric amendment A1: open, not observed
# What the D evidence dates (RUBRIC.md, "D date class"). Descriptive only; it does not change D.
DATE_CLASSES = {"A", "A-", "B", "C", "E", "N"}


def relation_count(row):
    """Relations matched and described, e.g. "3 of 4" (RUBRIC.md, "F relation count"). Descriptive only; it does not change F."""
    rel = (row.get("F") or {}).get("relations")
    return f"{len(rel['matched'])} of {len(rel['described'])}" if rel else ""


def rival_margin(row):
    """Relations matched here minus those matched by the best recorded rival (RUBRIC.md, "F margin"). Descriptive only."""
    f = row.get("F") or {}
    if "rival" not in f:
        return ""
    if f["rival"]["name"] is None:
        return "no rival scored"
    n = len(f["relations"]["matched"]) - len(f["rival"]["matched"])
    return f"{n:+d}" if n else "0"


def rival_errors(k, row, rows):
    """F 2 or 3 needs a rival, or a reason why none is scored. A rival that is also a row must score as in that row."""
    f = row.get("F") or {}
    rival = f.get("rival")
    if f.get("level") not in (2, 3):
        return [f"{k}: F rival given below F 2"] if rival else []
    if not rival or not rival.get("basis"):
        return [f"{k}: F has no rival or no rival basis"]
    errors = []
    if not set(rival["matched"]) <= set(f["relations"]["described"]):
        errors.append(f"{k}: F rival matches a relation that is not described")
    others = {r["candidate"]: r["F"]["relations"]["matched"] for r in rows
              if r["entry"] == row["entry"] and r is not row and (r.get("F") or {}).get("relations")}
    if rival.get("candidate") and set(others.get(rival["candidate"], ["missing"])) != set(rival["matched"]):
        errors.append(f"{k}: F rival {rival['candidate']} does not match its own row")
    if any(len(m) > len(rival["matched"]) for m in others.values()):
        errors.append(f"{k}: another candidate of the entry matches more relations than the F rival")
    return errors


def relation_errors(k, f):
    """A row with an F level needs relations; an open F has none to count."""
    rel = f.get("relations")
    if f.get("level") == OPEN:
        return [f"{k}: F is open but has relations"] if rel else []
    if not rel or not rel.get("described"):
        return [f"{k}: F has no described relations"]
    described, matched, contradicted = (rel.get(n, []) for n in ("described", "matched", "contradicted"))
    errors = []
    for name, items in (("described", described), ("matched", matched), ("contradicted", contradicted)):
        if len(set(items)) != len(items):
            errors.append(f"{k}: F relations repeat in {name}")
        if not set(items) <= set(described):
            errors.append(f"{k}: F relations {name} but not described: {sorted(set(items) - set(described))}")
    if set(matched) & set(contradicted):
        errors.append(f"{k}: F relations both matched and contradicted")
    return errors


def key(row):
    return f"{row['entry']}|{row['candidate'] or ''}"


def finish(row):
    """Recompute the derived fields so they always follow the levels (rubric amendment A1, 30 Nov 2026).

    A level is 0-3 or "u" (open: not observed). A 0 always gives "none". "Partial" needs P, F and D at 2 or
    higher and no levelled component below 2; "strong" needs all four at 3. Fewer than two levels gives "open".
    """
    if row["candidate"] is None:
        row["weakest"], row["label"], row["limited_by"] = None, "unplaced", []
        return row
    lv = {k: row[k]["level"] for k in LEVEL_KEYS}
    known = [v for v in lv.values() if v != OPEN]
    row["open"] = [k for k in LEVEL_KEYS if lv[k] == OPEN]
    w = min(known) if known else None
    row["weakest"] = w
    two_plus = lambda k: lv[k] != OPEN and lv[k] >= 2
    if 0 in known:
        label = "none"
    elif len(known) < 2:
        label = "open"
    elif all(lv[k] == 3 for k in LEVEL_KEYS):
        label = "strong"
    elif w >= 2 and two_plus("P") and two_plus("F") and two_plus("D"):
        label = "partial"
    else:
        label = "weak"
    row["label"] = label
    row["limited_by"] = [k for k in LEVEL_KEYS if lv[k] == w] if w is not None else []
    return row


def validate(rows, atlas):
    errors = []
    expected = {f"{e['id']}|{c['placeId']}" for e in atlas["entries"] for c in e["candidates"]}
    expected |= {f"{e['id']}|" for e in atlas["entries"] if not e["candidates"]}
    seen = {}
    for r in rows:
        k = key(r)
        if k in seen:
            errors.append(f"duplicate row {k}")
        seen[k] = r
        if r["candidate"] is not None:
            for c in LEVEL_KEYS:
                lv = r.get(c, {}).get("level")
                if lv not in (0, 1, 2, 3, OPEN):
                    errors.append(f"{k}: {c} level {lv!r}")
                if not r.get(c, {}).get("sources"):
                    errors.append(f"{k}: {c} has no source")
            errors += relation_errors(k, r.get("F", {}))
            if r["D"].get("date_class") not in DATE_CLASSES:
                errors.append(f"{k}: D date_class {r['D'].get('date_class')!r}")
            if r.get("U", {}).get("value") not in U_VALUES:
                errors.append(f"{k}: U value {r.get('U', {}).get('value')!r}")
        elif r.get("R", {}).get("level") not in (0, 1, 2, 3):
            errors.append(f"{k}: R level missing")
    for k in sorted(expected - set(seen)):
        errors.append(f"missing row {k}")
    for k in sorted(set(seen) - expected):
        errors.append(f"row not in atlas {k}")
    if not errors:
        for r in rows:
            errors += rival_errors(key(r), r, rows)
    # R may differ between candidates of one entry only when they rely on different anchor words.
    by_entry = {}
    for r in rows:
        by_entry.setdefault(r["entry"], []).append(r)
    for e, rs in by_entry.items():
        if len({r["R"]["level"] for r in rs}) > 1 and len({tuple(r.get("anchor_words") or []) for r in rs}) == 1:
            errors.append(f"entry {e}: R differs between candidates with the same anchor words")
        # The described relations come from the entry's words, so they are the same for all its candidates.
        if len({tuple(r["F"]["relations"]["described"]) for r in rs if (r.get("F") or {}).get("relations")}) > 1:
            errors.append(f"entry {e}: described F relations differ between candidates")
    return errors


def entry_order(atlas):
    return {e["id"]: i for i, e in enumerate(atlas["entries"])}


def render_csv(rows):
    buf = io.StringIO()
    w = csv.writer(buf, lineterminator="\n")
    w.writerow(["entry", "lines", "candidate", "candidate_name", "R", "P", "F", "F_relations", "F_margin", "F_rival", "D", "D_class", "U", "weakest", "label",
                "limited_by", "open", "R_basis", "P_basis", "F_basis", "D_basis", "U_basis", "decisive_next",
                "atlas_status", "atlas_confidence"])
    for r in rows:
        g = lambda c: r[c]["level"] if r.get(c) and r[c].get("level") is not None else ""
        b = lambda c: r[c]["basis"] if r.get(c) else ""
        w.writerow([r["entry"], r["lines"], r["candidate"] or "", r.get("candidate_name") or "", g("R"), g("P"), g("F"),
                    relation_count(r), rival_margin(r), ((r.get("F") or {}).get("rival") or {}).get("name") or "", g("D"), (r.get("D") or {}).get("date_class", ""), r["U"]["value"] if r.get("U") else "", "" if r["weakest"] is None else r["weakest"],
                    r["label"], " ".join(r["limited_by"]), " ".join(r.get("open") or []), b("R"), b("P"), b("F"), b("D"), b("U"),
                    r.get("decisive_next") or "", r.get("atlas_status") or "", r.get("atlas_confidence") or ""])
    return buf.getvalue()


def render_atlas(rows):
    out = {"rubric": "https://github.com/quadrin/CopperScroll/blob/main/research/assessments/evidence_components/RUBRIC.md",
           "table": "https://github.com/quadrin/CopperScroll/blob/main/research/assessments/evidence_components/ratings.csv",
           "window": "50 BCE–70 CE, extended to 135 CE", "rows": {}}
    for r in rows:
        if r["candidate"] is None:
            continue
        # An open component is null in the atlas copy; "open" lists them. The basis text gets the A1 reason first.
        basis = {c: ((r[c]["a1"] + " — ") if r[c].get("a1") and r[c]["level"] == OPEN else "") + r[c]["basis"] for c in LEVEL_KEYS}
        out["rows"][key(r)] = {
            "levels": {c: (None if r[c]["level"] == OPEN else r[c]["level"]) for c in LEVEL_KEYS},
            "open": r.get("open") or [], "provisional": [c for c in LEVEL_KEYS if r[c].get("provisional")],
            "basis": basis | {"U": r["U"]["basis"]},
            "dateClass": r["D"].get("date_class", ""), "fRelations": relation_count(r),
            "fMargin": rival_margin(r), "fRival": (r["F"].get("rival") or {}).get("name") or "",
            "u": r["U"]["value"], "weakest": r["weakest"], "label": r["label"], "limitedBy": r["limited_by"],
            "limitingWord": r["R"].get("limiting_word") or "", "next": r.get("decisive_next") or "",
        }
    return json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n"


def render_secacah_comparison():
    """Project the recorded E21 tests for the two conduits into the atlas."""
    ledger = ROOT / "research/regional/water_systems/manual_review_2026-10-12/verified_merged_scores.csv"
    conduits = {"G-NAARAN-AQ": "Naʿaran", "G-QUMRAN-AQ": "Qumran"}
    branches = ("S-open|F-flow", "S-stone|N-side", "S-pool|N-side")
    grouped = {branch: [] for branch in branches}
    with ledger.open(encoding="utf-8", newline="") as source:
        for row in csv.DictReader(source):
            branch, unit = row["branch"], row["unit_id"]
            if row["entry"] == "21" and branch in grouped and unit in conduits:
                grouped[branch].append({"site": conduits[unit], "result": row["overall"]})
    for branch, results in grouped.items():
        if {r["site"] for r in results} != set(conduits.values()) or len(results) != len(conduits):
            raise ValueError(f"Incomplete or repeated E21 comparison records for {branch}")
    return json.dumps(grouped, ensure_ascii=False, indent=2) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--merge", metavar="DIR")
    a = ap.parse_args()
    atlas = json.loads(ATLAS_DATA.read_text(encoding="utf-8"))
    order = entry_order(atlas)
    if a.merge:
        rows = [row for p in sorted(Path(a.merge).glob("*.json")) for row in json.loads(p.read_text(encoding="utf-8"))]
    else:
        rows = json.loads(RATINGS.read_text(encoding="utf-8"))
    rows = [finish(r) for r in rows]
    cand_order = {f"{e['id']}|{c['placeId']}": i for e in atlas["entries"] for i, c in enumerate(e["candidates"])}
    rows.sort(key=lambda r: (order.get(r["entry"], 999), cand_order.get(key(r), 0)))
    errors = validate(rows, atlas)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)
    outputs = {CSV_OUT: render_csv(rows), ATLAS_OUT: render_atlas(rows),
               ATLAS_OUT.with_name("atlas-secacah-comparison.json"): render_secacah_comparison()}
    if a.merge:
        outputs[RATINGS] = json.dumps(rows, ensure_ascii=False, indent=1) + "\n"
    if a.check:
        if json.dumps(rows, ensure_ascii=False, indent=1) + "\n" != RATINGS.read_text(encoding="utf-8"):
            print("ratings.json derived fields are stale; run without --check", file=sys.stderr)
            sys.exit(1)
        stale = [str(p.relative_to(ROOT)) for p, text in outputs.items() if not p.exists() or p.read_text(encoding="utf-8") != text]
        if stale:
            print("stale: " + ", ".join(stale), file=sys.stderr)
            sys.exit(1)
        print(f"ok: {len(rows)} rows")
        return
    if not a.merge:
        outputs[RATINGS] = json.dumps(rows, ensure_ascii=False, indent=1) + "\n"
    for p, text in outputs.items():
        p.write_text(text, encoding="utf-8")
    counts = {}
    for r in rows:
        counts[r["label"]] = counts.get(r["label"], 0) + 1
    print(f"{len(rows)} rows; " + ", ".join(f"{k} {v}" for k, v in sorted(counts.items())))


if __name__ == "__main__":
    main()

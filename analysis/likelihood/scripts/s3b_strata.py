"""Separate Jerusalem from the other place IDs in the 6 December 2026 run.

Run python3 analysis/likelihood/scripts/s3b_strata.py from the repository.
The default checks the committed CSV. Use --write to regenerate it.
Only Python's standard library and five saved output files are needed.
This replays the name samples and conditions on the original spatial answers.
"""
import argparse
import ast
import csv
import io
import json
import math
import random
from collections import Counter
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "outputs/sprint2_followup_b"
JERUSALEM = "pleiades:687928"


def rows(base, name):
    with (base / name).open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def quantile(ordered, frac):
    i = (len(ordered) - 1) * frac
    lo, hi = math.floor(i), math.ceil(i)
    return round(ordered[lo] + (i - lo) * (ordered[hi] - ordered[lo]), 4)


def replay(base):
    pools = {"ONO": [], "JOS": []}
    for row in rows(base, "mentions.csv"):
        pool = pools[row["source"]]
        assert int(row["idx"]) == len(pool), "Mention order changed"
        pool.append(row)
    assert [len(p) for p in pools.values()] == [601, 1640]
    summary = json.loads((base / "synthetic_summary.json").read_text(encoding="utf-8"))
    rng = random.Random(20261206)
    selected = []
    for source, code in (("ONO", "C1"), ("JOS", "C2"), ("MIX", "C3")):
        for order in ("O1", "O2"):
            repeats, features = [], Counter()
            for _ in range(1000):
                group = []
                for _ in range(50):
                    src = source if source != "MIX" else rng.choice(["ONO", "JOS"])
                    group.append(rng.choice(pools[src]))
                if order == "O2":
                    rng.randrange(50)  # First stop. Route order does not affect T1/T4.
                rng.sample(range(50), 17)  # The shuffles use separate generators.
                if code == "C3" and order == "O1":
                    selected.extend(group)
                repeats.append((50 - len({r["place"] for r in group})) / 50)
                features.update(r["feature"] or "None" for r in group)
            key = f"{code}-{order}|"
            stats = {"mean": round(sum(repeats) / len(repeats), 4)}
            repeats.sort()
            stats.update({f"p{x}": quantile(repeats, x / 100) for x in (5, 50, 95)})
            assert stats == summary[key + "T1_repeat"], key
            assert {k: round(v / 50000, 4) for k, v in features.items()} == summary[key + "T4_feature_mix"], key
    assert len(selected) == 50000
    return selected


def carrier(row, groups):
    # See s3b_run.py carriers(). The only retained qualifier here is monumental.
    features = {item[0] for item in groups[0]}
    return row["feature"] in features and all(
        group[0][0] in {row["feature"], row["qualifiers"]} for group in groups[1:]
    )


def calculate(base):
    log = json.loads((base / "run_log.json").read_text(encoding="utf-8"))
    assert log["search_allowance_N"] == 1, "Requires a single point per place ID"
    draws = replay(base)
    planned = {r["entry"]: r for r in rows(base, "pi_null.csv") if r["scope"] == "all"}
    wider = {r["entry"]: r for r in rows(base, "pi_name_posthoc.csv")}
    assert len(planned) == 8 and planned.keys() == wider.keys()

    # Only Jerusalem offered exactly 45 pool draws. E55 used all 45 covered
    # draws at one ID. Coverage of this point therefore holds in BOTH tests.
    pool = Counter(r["place"] for r in draws if r["feature"] == "pool")
    assert pool == {JERUSALEM: 45, "pleiades:687917": 19}
    e55 = planned["E55"]
    assert e55["carriers_S"] == "[[('pool',)]]"
    assert int(e55["n_tokens"]) == int(e55["matched"]) == pool[JERUSALEM]
    assert int(e55["n_distinct_places"]) == 1
    jer = [r for r in draws if r["place"] == JERUSALEM]
    assert len(jer) == 8524
    out = io.StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(["entry", "sample", "place_group", "matched_draws", "covered_draws",
                     "distinct_covered_ids", "match_share"])
    for entry, p in planned.items():
        w = wider[entry]
        assert p["S"] == w["S"]
        groups = ast.literal_eval(p["carriers_S"])
        assert len(groups) == 1 or groups[1:] == [[("monumental",)]]
        assert all(len(item) == 1 for item in groups[0])
        n_jer = sum(carrier(r, groups) for r in jer)
        # Each planned query matched every covered draw or none. Each had
        # Jerusalem carriers. This fixes the Jerusalem result for all names
        # because tok_match() uses the full query even with reduced carriers.
        assert 0 < n_jer <= int(p["n_tokens"])
        assert int(p["matched"]) in (0, int(p["n_tokens"]))
        jer_hit = int(p["matched"]) > 0
        for sample, r, count in (("planned", p, n_jer), ("all_names", w, len(jer))):
            total, hits, ids = (int(r[k]) for k in ("n_tokens", "matched", "n_distinct_places"))
            if sample == "all_names":
                assert total == 24691 and ids == 51
                assert round(hits / total, 4) == float(r["pi_name"])
            j = int(jer_hit) * count
            for label, y, n, k in (("Jerusalem", j, count, 1),
                                   ("other_ids", hits - j, total - count, ids - 1)):
                assert 0 <= y <= n and 0 <= k <= n and (n == 0) == (k == 0)
                writer.writerow([entry, sample, label, y, n, k, f"{y/n:.6f}" if n else ""])
    return out.getvalue()


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Use Python without -O to enable the consistency checks.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, default=BASE, help="Saved input and output directory")
    parser.add_argument("--write", action="store_true", help="Regenerate only the split CSV")
    args = parser.parse_args()
    target = args.base / "pi_jerusalem_strata.csv"
    result = calculate(args.base)
    if args.write:
        target.write_bytes(result.encode("utf-8"))
    elif target.read_text(encoding="utf-8") != result:
        raise SystemExit("CSV differs from the 6 December replay.")
    print("Checked six name samples and eight queries. Original map matches held fixed.")

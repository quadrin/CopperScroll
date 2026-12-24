#!/usr/bin/env python3
"""Fail if an image or publication scan that must stay out of this repository is tracked by Git.

Usage (repository root):  python3 -I tools/check_restricted_images.py [commit]

A tracked file fails if its path matches a rule below, or if its content is one
of the images listed in restricted_image_blobs.txt, under any name. The check
reads only the Git tree, so it needs no file contents. It cannot recognise a
resized, cropped or re-encoded copy: keep those out by hand. The scans are listed
in research/assets/plans/scans_moved.csv.
"""
import hashlib, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
RULES = [
    (re.compile(r"^images/"), "the images/ folder is kept outside the repository"),
    (re.compile(r"(^|/)UC\d{8,}[^/]*\.(jpe?g|png|webp|tiff?|gif)$", re.I), "USC Digital Library file name"),
    (re.compile(r"(^|/)DSS_3Q15[^/]*\.(jpe?g|png|webp|tiff?|gif)$", re.I), "USC Digital Library file name"),
    (re.compile(r"(^|/)imaging-figures-pp51-53\.pdf$"), "figure pages kept outside the repository"),
]


def problems(entries, blobs):
    """entries: (blob id, path) pairs; blobs: SHA-256 of each restricted blob id. Returns one message for each file that must not be tracked."""
    found = []
    for blob, path in entries:
        reason = next((why for rule, why in RULES if rule.search(path)), None)
        if reason is None and hashlib.sha256(blob.encode()).hexdigest() in blobs:
            reason = "same content as a restricted image or scan"
        if reason:
            found.append(f"{path}: {reason}")
    return found


def restricted_blobs():
    lines = (HERE / "restricted_image_blobs.txt").read_text(encoding="utf-8").splitlines()
    return {line for line in lines if line and not line.startswith("#")}


def tree(commit):
    out = subprocess.run(["git", "ls-tree", "-r", "-z", "--full-tree", commit], cwd=HERE, check=True, capture_output=True).stdout.decode()
    for item in filter(None, out.split("\0")):
        meta, path = item.split("\t", 1)
        yield meta.split()[2], path


if __name__ == "__main__":
    found = problems(tree(sys.argv[1] if len(sys.argv) > 1 else "HEAD"), restricted_blobs())
    if found:
        print(f"{len(found)} restricted image file(s) tracked:", *found[:50], sep="\n  ")
        sys.exit(1)
    print("No restricted image files are tracked.")

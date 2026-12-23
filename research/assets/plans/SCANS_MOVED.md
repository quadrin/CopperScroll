# Publication scans kept outside the repository

On 23 December 2026 the scans, page images, figures and maps taken from publications with no open licence on record were moved out of this public repository: 855 tracked files, 429 different ones, counting the copies under `atlas/research/` once. They are in the project's private storage bucket.

- [scans_moved.csv](scans_moved.csv) gives, for each file, its old path, size, SHA-256 and storage key. Every stored copy was read back and matched its SHA-256.
- To get one, use `tools/bucket.py` with the read key.
- Data files that name an old path (`asset`, `archive` and similar fields) keep it as a record. Look it up in the table.
- The manifests, page mappings, hashes, measurements and notes in each folder stay here.
- `strobel1972/plate10.png` was an empty file, so there was nothing to store.
- `magen-peleg2018/water-cemetery-pp88-100.pdf` has an open licence (CC BY-NC 4.0). It was moved because its pages carry a download stamp. The figure pages stay. Figs. 102, 104, 107, 112 and 114 were cropped just below the printed page number to take the same stamp off, and their manifest has the new hashes.

**What may be added here:** public-domain scans, project drawings, and material whose own licence allows it (record the licence). Put everything else in the private bucket and record its key. `tools/check_restricted_images.py` fails if one of the moved files is tracked again.

# Verification and reconciliation

Commit `598befb43bd12ac754ae72f76279b3b19ac3abab`  
Tree `c2eacc010d5271e9d38e33a03bbc89ecabc05676`

Every tracked leaf is assigned once or explicitly marked as compiler output. Directory tree IDs are recorded separately. JSON and YAML agree. Resource IDs and review membership reconcile.

This verifies structure only. Inspect the [review queue](REVIEW.md) for missing descriptions, unknown formats and inaccessible content. External references, archives, submodules, symlink targets and LFS payloads are never traversed.

| Measure | Count |
|---|---:|
| Paths | 1,197 |
| Support paths | 895 |
| Entrypoints | 302 |
| Extracted unreviewed | 154 |
| Directories | 184 |
| Generated excluded | 0 |
| Blobs | 1,197 |
| Distinct blobs | 1,148 |
| Duplicate groups | 34 |
| Duplicate paths | 49 |
| Lfs pointers | 0 |
| Symlinks | 0 |
| Submodules | 0 |
| Archives | 4 |
| Unknown files | 39 |
| Resources | 308 |
| External | 1 |
| Needing review | 97 |
| Review records | 97 |
| Imported collections | 0 |
| Acquisition records | 0 |

## Review reasons

Counts overlap.

- contents not inspected — 4
- external reference not inspected — 1
- needs description — 87
- unclassified file format — 9

[Machine report](verification.json) · [Start](START.md)

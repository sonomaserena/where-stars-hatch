# Verification · Review edition

**Passed.** The original checkout remained clean and matched the pre-generation snapshot. No integration, game build, deployment, dependency installation or game test was performed.

| Check | Result |
|---|---|
| Game HEAD and advertised main | 598befb43bd12ac754ae72f76279b3b19ac3abab |
| Repository Compiler | 80c9ac6bb2c29acea4520a40b78c0da47023b678 |
| Before and after | Identical path sets, SHA-256 values for all 1,197 files, permission modes, file kinds, link targets, HEAD and empty Git status |
| Compiler check | Zero changed outputs after enrichment. See [structural verification](compiler/VERIFICATION.md). |
| Crosswalk | All 250 visual identities, 47 collections, 223 assignments and 19 audio entries preserved. All assigned subjects resolve. All 54 plan documents map to assignments. |
| Asset checks | 8 packed payloads match declared hashes. All 62 concept manifest rows match size and SHA-256. |
| Reader | Chromium rendered the embedded HTML and exercised five searches, audio filtering, pagination and 375 px layout. Browser policy blocked direct file navigation in the test environment, so the test loaded the identical page content in memory. |

The before and after manifests have the same SHA-256 digest.

```
59ef3a241299eb1c1b255068c334c2c533b234d5fa56a3bb54964ec0e5e39a0f
```

The manifest covers the working tree outside .git, including directory modes. It excludes timestamps. Per-file hashes appear in [knowledge.json](knowledge.json). Archive contents and the external repository were outside the scan. Metadata and static source review do not establish visual quality, runtime correctness, deployment state or new founder acceptance.

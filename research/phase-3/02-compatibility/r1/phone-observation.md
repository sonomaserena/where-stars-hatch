# P3-02A-R1 — Owner physical iPhone observation and independent review

**Date:** 2026-11-30. **Reference Device 01:** owner-confirmed iPhone SE (2nd generation, A13 Bionic), iOS 18.7.8, Safari portrait.

**Preview:** https://sonomaserena.github.io/where-stars-hatch/ . Owner configured Pages and supplied the physical-device screenshot and interaction report in the project conversation. The screenshot shows build `P3-02A-d43c0de89084`, Babylon.js 9.38.0, WebGL2, blue egg, counter 1, readable footer, viewport 375 × 547 CSS px, DPR 2 and render 375 × 547. Chart not run.

| Check | Outcome |
| --- | --- |
| HTTPS preview launch on physical iPhone | PASS — owner report and screenshot |
| Amber-to-blue tap, counter 0 to 1 | PASS — owner report and screenshot |
| Refresh resets amber/0, second tap returns blue/1 | PASS — owner confirmation |
| Brief app switch and Safari resume retains blue/1 | PASS — owner confirmation |
| Corrected visual fixture and readable build ID | PASS — screenshot and recorded corrected normals/browser evidence |
| Two separately controlled cold launches, load timing, network conditions, brightness and thermal observations | Not measured; refresh is not a controlled cold launch |

## Build identity and evidence reconciliation

The earlier R1 narrative and initial phone observation named `P3-02A-4f18f06b9aeb`. That is inconsistent with the actual corrected build logs, browser evidence, publishing branch metadata and physical screenshot. Use **P3-02A-d43c0de89084** as the corrected build ID. The full input digest is `d43c0de89084682e7fe1694b7fecb53b3a056b7e3f4e368d9cdcec4780115295`.

- Corrected source commit: [f1812e6](https://github.com/sonomaserena/where-stars-hatch/tree/f1812e68efbd160d5f83138106463d71d55ece92/experiments/phase-3/gate-1/babylon).
- Immutable preview artifact commit: [87e5718](https://github.com/sonomaserena/where-stars-hatch/tree/87e5718e2c90b52f7a602360952a563133723a2f); [build metadata](https://github.com/sonomaserena/where-stars-hatch/blob/87e5718e2c90b52f7a602360952a563133723a2f/build.json).
- Corrected clean builds: [RA.log](RA.log), [RB.log](RB.log), [static hashes](static.sha256), [browser evidence](browser.json), [outward normals](normals.log). R1 reports byte-identical outputs from two clean source extractions; no independent rebuild was performed during review.
- Previous failed visual revision and its recovery results are preserved unchanged in [P3-02A report](../P3-02A-babylon.md).

**Independent disposition:** accept corrected basic browser and physical-device compatibility evidence for the Babylon.js path. Recommend advancing to the next comparable Gate 1 experiment. Full formal Gate 1 protocol coverage is qualified by unmeasured cold-launch and environmental observations and the lack of independent corrected-artifact retrieval/rebuild testing in this review. No performance, thermal endurance, production readiness, final engine selection or astronomical correctness claim. Preview URL may serve a different build in the future; use immutable artifact commit and build ID to identify this result. No main merge or further deployment authorized by this observation.

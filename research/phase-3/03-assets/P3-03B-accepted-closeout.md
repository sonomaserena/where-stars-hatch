# P3-03B — Accepted closeout

**Owner accepted:** November 30, 2026 (Pacific time), following the revised independent review and explicit direction to proceed.
**Status:** Babylon.js engineering controls and founder-confirmed physical-device functional testing accepted after one bounded correction. Gate 1 and Gate 2 remain open for their outstanding evidence obligations.
**Original evidence:** [report](P3-03B-babylon.md), [research commit 88cde36e3e007b9fbbefbdf43fc2d767981ede0d](https://github.com/sonomaserena/where-stars-hatch/commit/88cde36e3e007b9fbbefbdf43fc2d767981ede0d), [source and evidence](../../../experiments/phase-3/gate-2/babylon/). Preserve unchanged. This closeout supersedes the original report's pending physical-functional status.

## Owner disposition

The owner reported testing the preview on their phone, that it worked including all options clicked, and clarified that it met all the assigned functional checks during use. The owner explicitly directed progression based on the revised recommendation. Accept launch, fixture switching, lighting, animation playback, close/gameplay views, background/resume and refresh as founder-confirmed functional results. No repeat of P3-03B is required. Per the governing [founder testing and acceptance rule](../../../AGENTS.md), firsthand confirmation is sufficient for the assigned functional scope; screenshots supplement it and are not required for each check.

Accept corrected native import and animation, reproducible build and remote artifact recovery evidence. Preserve first-pass failure, corrective compile failure, correction effort and enlarged bundle. Keep Babylon.js eligible without selection. Carry the layered macro geometry / meso baked texture / micro close-up detail hypothesis to comparative review; no production art standard approved. Proceed to P3-03C only.

## Founder physical observation

Corrected build P3-03B-48bf6aca0617, [immutable artifact](https://github.com/sonomaserena/where-stars-hatch/tree/8435afe6e1aaded20919f4faecb506e75980d2ba/p3-03b/P3-03B-48bf6aca0617), [preview](https://sonomaserena.github.io/where-stars-hatch/p3-03b/P3-03B-48bf6aca0617/). Reference device iPhone SE 2 / iOS 18.7.8 Safari portrait from Gate 1; model/OS not independently reverified in this session. Founder-provided screenshot displays Knight, Gameplay, Neutral, Idle, viewport 375 x 547 CSS, DPR 2, render 375 x 547, WebGL 2; LTE indicator and 43% battery with charging indicator.

| Screenshot timing | Value |
| --- | ---: |
| Engine ready | 2711 ms |
| Knight body ready | 4380 ms |
| Controls body ready | 7108 ms |
| Knight transfer | 1177577 B |
| Controls transfer | 3233751 B |
| Knight import duration | 959 ms |
| Controls import duration | 244 ms |
| Scene ready | 12385 ms |
| Complete frame submitted | 12446 ms |
| Paint opportunity proxy | 12792 ms |
| Controls enabled | 12792 ms |
| First control handled | 29602 ms |

Offsets are from navigation start except import durations. First handled control includes human time before action, not input latency. Paint opportunity is not a physical display timestamp. One screenshot-recorded navigation; process-cold/cache conditions and a second measured launch not established. Transfer values are for individual GLBs, not total network transfer. Raw personal screenshot not republished; measurements transcribed here. Founder functional confirmation stands independently of screenshot coverage.

## Engineering findings and remaining obligations

- First pass failed during native bone construction. One bounded module-registration correction, including an intermediate compile failure, resolved import. The JS bundle increased from 2734366 to 7917082 bytes; corrected distribution 14895760 bytes. These are disk sizes, not transfer or memory. Retain for later optimization comparison without another corrective run.
- Corrected Chromium baseline imported 41 joints, 76 animation groups; 16 reference samples matched within rounded reference precision (reported maximum discrepancy 0.00000063 m). Native PBR, rigid cape attachment and segmented limb motion demonstrated within fixture scope. No continuous collision sweep. Coarse ribs and environmental forms readable; fine knit detail subdued at close range and largely unreadable at gameplay distance, especially dusk; temporal aliasing inconclusive. Normal/roughness diagnostics show subtle changes, with lighting/BRDF/filtering confounders.
- Codex reported clean A/B-equivalent artifact reproduction and remote recovery/reimport, static GLB byte-identical regeneration and frozen inputs verified. Knight native master and fleece capture/processing master unavailable. Independent review inspected branch/diff, source, logs, baseline/diagnostic data, artifact manifest, recovery register, Pages deployment record and founder screenshot; did not independently rebuild, rehash binaries or rerun hardware.
- Preserve two controlled process-cold launch measurements, cache condition, comparable transfer/initialization/frame timings, environment/thermal, sustained mobile performance and matched quantitative visual evidence as outstanding where unmeasured. Coordinate these during later mobile evaluation (Gate 4); no redundant P3-03B functional test. Representative humanoid, hair, skin, garment and inclusive customization evidence remains blocked; independent astronomy remains separate.
- Reported elapsed ~19 min including founder response window, assistant upper bound ~19 min, build/recovery ~26 s, active machine checks under 3 min (scope as report), one corrective rerun, USD 0 incremental. Subsequent founder testing minutes unmetered; do not certify full founder cap retrospectively.

**Next:** [P3-03C — PlayCanvas authorized assignment](P3-03C-assignment.md), under existing approved caps and preview route. No production adoption, engine selection, new infrastructure or expenditure.

# P3-02C — Godot Web prerequisite screening

**Outcome: operationally blocked on November 30, 2026.** The installed standard Godot editor reports `4.7.2.stable.official.ed1daf0bf`. The matching single-threaded Web release template, `4.7.2.stable/web_nothreads_release.zip`, is missing. The matching debug template is also absent. A temporary, scene-free headless probe using the Compatibility renderer and disabled thread and GDExtension support reached Godot's missing-template diagnostic. The experiment stopped before scene implementation. [Prerequisite evidence](godot-evidence/prerequisites.txt)

| Check | Status | Evidence |
| --- | --- | --- |
| Editor and export path | Pass at screening | The installed editor accepts headless Web export. The single-threaded preset selected the expected non-threaded template filenames. The intended browser backend is WebGL2 via Compatibility. |
| Standard web templates | Blocked | The release and debug packages were absent from the editor's expected location and the other local locations searched. |
| Licensing | Source notices verified | The versioned engine license is MIT. Any later distribution must include the MIT copyright and permission notice and applicable third-party notices. [Engine license](https://raw.githubusercontent.com/godotengine/godot/4.7.2-stable/LICENSE.txt) · [Third-party notices](https://raw.githubusercontent.com/godotengine/godot/4.7.2-stable/COPYRIGHT.txt) |
| Chromium | Pass at screening | Existing Chromium 156.0.8078.79 and Playwright created a WebGL2 context with SwiftShader at 375 × 547 CSS pixels, DPR 2 and touch emulation. Godot runtime and interaction remain untested. |
| Clean A/B builds, source and artifact recovery, visual equivalence, interaction and iPhone delivery | Blocked | The template prerequisite prevented producing a fixture build. Build ID, output hashes and size, loading observations and screenshots are unavailable. |

The review branch is based on `074757c3f4b68e26e789f095b5ba68577b7aa4b1`, which includes both accepted experiments. Their implementations and the frozen fixture were inspected. Existing immutable preview artifacts remain at [Babylon.js](https://github.com/sonomaserena/where-stars-hatch/tree/87e5718e2c90b52f7a602360952a563133723a2f) and [PlayCanvas](https://github.com/sonomaserena/where-stars-hatch/tree/ec980ba023b338207830186b8ff36660ee5311fb). The [planned Godot URL](https://sonomaserena.github.io/where-stars-hatch/godot/) received no deployment in this run.

The smallest zero-cost remedy is for the owner to supply the official `web_nothreads_release.zip` from an existing copy of the Godot 4.7.2 stable standard templates, for placement in the editor's versioned export template directory. The debug ZIP is optional for the release run. If no existing copy is available, obtaining the official 1.28 GB template bundle requires separate authorization. A header-only request returned HTTP 200 for that release asset. [Official template bundle](https://github.com/godotengine/godot-builds/releases/download/4.7.2-stable/Godot_v4.7.2-stable_export_templates.tpz)

Screening took under three minutes. The headless prerequisite probe took about four seconds. Clean build and recovery machine time, owner time, corrective rebuilds and incremental spending were all zero. Physical Safari checks await a validated preview.

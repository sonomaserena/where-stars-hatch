# P3-02B — Physical iPhone observation and independent review

**Date:** 2026-11-30. Reference Device 01: owner-confirmed iPhone SE (2nd generation, A13 Bionic), iOS 18.7.8, Safari portrait.

The owner provided screenshots of the PlayCanvas and accepted Babylon previews and confirmed the PlayCanvas footer build ID, first tap, repeated tap, refresh and brief app switch/resume all worked. The PlayCanvas screenshot shows `P3-02B-d6139f7dfb27`, PlayCanvas 2.24.2, WebGL2, blue egg, counter 1, viewport 375 × 547 CSS pixels, DPR 2, render 375 × 547, readable footer and chart not run. This is physical-device evidence supplied by the owner, not an independently operated device test.

| Check | Disposition |
| --- | --- |
| HTTPS preview delivery | PASS — owner screenshot and report |
| Correct build identity | PASS — screenshot matches build metadata |
| Amber-to-blue tap and repeated tap | PASS — owner confirmation |
| Refresh/reset | PASS — owner confirmation |
| Brief background/resume | PASS — owner confirmation |
| Matched visible fixture and readable footer | PASS — owner screenshots and Chromium evidence |
| Controlled cold launches, load time, network, thermal and other environmental measurements | Not measured |

**Preview:** https://sonomaserena.github.io/where-stars-hatch/playcanvas/

**Evidence identity:** source commit `e604fcebb9921737a5a8a9a23a76672d7f2c2c57`; original experiment report commit `0e0155dcf55695aa0135431c98360c17a3f8592a`; immutable preview commit `ec980ba023b338207830186b8ff36660ee5311fb`. Published build metadata contains digest `d6139f7dfb27e2c78823d13da7ffaf87393815b7c41bfb4e376fa0e5c61d8b54`. Independent repository inspection confirmed the preview commit adds only five files under playcanvas/ relative to the accepted Babylon artifact, leaving the Babylon root unchanged.

## Independent disposition

Recommend acceptance of basic PlayCanvas code-only browser and physical-device compatibility screening. Reviewed the source, geometry implementation, experimental report, build metadata, recovery log, visual comparison data and branch changes. Did not independently rerun builds or browser tests. The reported two clean builds and remote artifact recovery are accepted as recorded evidence.

The greater than 99.98% silhouette intersection-over-union applies to the reported matched Chromium screenshots, not a measured comparison of the owner's physical screenshots. PlayCanvas deliberately uses a custom ShaderMaterial reproducing the Babylon fixture's matte hemispheric response, analytic normals and reflected coordinates. The comparison demonstrates controlled fixture equivalence, not equivalence of built-in material pipelines, native lighting features, art workflow, or production rendering quality. Both paths use one render pixel per CSS pixel, not native physical display resolution. Build timing and archive differences do not establish runtime performance rankings.

The environment proxy blocked Codex HTTPS verification; the owner's successful physical preview supplies delivery evidence. Hosted PlayCanvas Editor remains untested. Full Gate 1 coverage is qualified by unmeasured controlled cold-launch/environmental observations and separate pending astronomical correctness. No engine selection, performance, thermal endurance, or production suitability claim.

Recommend proceeding to Godot web Compatibility screening after owner acceptance and merge. No additional deployment or main merge authorized by this observation.

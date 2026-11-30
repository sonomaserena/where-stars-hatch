# P3-02B — Accepted closeout

**Owner disposition:** Accepted November 30, 2026, with the independent review qualifications. Basic compatibility screening is complete for PlayCanvas Engine 2.24.2 / code-only browser / WebGL2. This is not final Gate 1 completion or engine selection.

- [Original experiment report](P3-02B-playcanvas.md)
- [Physical-device observations and independent review](playcanvas-evidence/phone-observation.md)
- [Accepted Babylon baseline](P3-02A-accepted-closeout.md)

Accepted build: `P3-02B-d6139f7dfb27`; source commit `e604fcebb9921737a5a8a9a23a76672d7f2c2c57`; immutable preview artifact commit `ec980ba023b338207830186b8ff36660ee5311fb`. The existing Pages channel preserves both previews; the PlayCanvas commit adds only files under playcanvas/.

Accept the recorded clean A/B builds, byte-identical outputs, source and remote artifact recovery, corrected geometry, Chromium interaction and matched fixture comparison, and owner-confirmed iPhone SE 2 / iOS 18.7.8 Safari launch, build identity, first and repeated taps, refresh/reset and brief background/resume. Observed viewport 375 × 547 CSS pixels, DPR 2, render 375 × 547. Reported effort under 8 minutes, 8.33 seconds measured for clean install/build commands, no corrective rebuild, USD 0 incremental.

The reported greater than 99.98% egg silhouette intersection-over-union measures matched Chromium screenshots. The custom shader matches the Babylon fixture's matte hemispheric response; this does not establish equivalent built-in material systems or production art workflows. Independent review inspected committed evidence but did not rerun builds. Controlled cold launches, environmental measurements, runtime performance, thermal endurance, hosted Editor suitability and astronomical correctness remain outstanding. Neither engine is ranked or selected.

**Next:** P3-02C — Godot web Compatibility, subject to matching export templates and other existing prerequisites, under the accepted P3-01 caps. Reuse the matched scene and existing Pages channel, preserving prior artifact references. Retain native Godot and Unity/URP blockers. No further deployment or experiment initiated by this closeout.

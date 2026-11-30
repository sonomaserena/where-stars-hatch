# P3-02A — Babylon compatibility and reproducibility

2026-11-30. Authorized isolated experiment; no engine selection. Governing closeout: ../01-technical-readiness/accepted-closeout.md.

**Outcome: partial success; Gate 1 not passed.** Builds, source recovery, artifact retrieval and Chromium tap behavior pass. Visual fixture fails; physical phone testing is blocked by an unestablished authorized preview route. These are experiment/operational findings, not a demonstrated Babylon incompatibility.

| Subcheck | Result and evidence |
| --- | --- |
| Rights / availability | PASS: npm supplied @babylonjs/core 9.38.0, Apache-2.0, and esbuild 0.27.0, MIT. Lockfile pins integrity and platform optional packages. Runtime license and upstream NOTICE retained; build-tool MIT text retained in evidence. Original synthetic assets only. |
| Clean A | PASS: fresh Git archive, no node_modules or dist; npm ci + release build exit 0, 6.315 seconds. |
| Recovery B | PASS: independently extracted same source commit, no A output or node_modules; same recipe exit 0, 5.670 seconds. Shared existing npm cache, machine and toolchain; not an independent machine or offline recovery. |
| Build equivalence | PASS: every static file has identical size and SHA-256. No timestamp or semantic differences. See artifact-manifest.json. |
| Source preservation | Source commit 25134b06855be04493ad24a8307c9a9c537d029e; ordered input digest ae57e50a6ec51d790e4bd76fb6077fe96d512caf3a93c6ab0bae54545aaa348b; visible ID P3-02A-ae57e50a6ec5. |
| Artifact retrieval | PASS locally: copied archive to separate path, verified archive digest, extracted into another directory, verified all file hashes and opened retrieved artifact in Chromium; tap count 1. No external artifact-download test claimed. |
| Chromium | PASS behavior/backend: Chromium 156.0.8078.79, headless SwiftShader WebGL2. A and B amber #C58A32/count 0 → blue #327AC5/count 1; repeated tap stays 1; reload resets. No page exceptions; only same-origin HTML/JS requests. |
| Portrait viewport | PASS synthetic layout sizing: observed 375×667 CSS px, DPR 2, render 375×667; resize to 375×550 gives render 375×550. Intentional fixed rendering scale 1; no dynamic resolution. These are browser test dimensions, not measured iPhone dimensions. |
| Visual fixture / readable ID | FAIL: screenshots show inverted normals darken the egg and gray ground; footer/build ID has poor contrast. Winding is the likely code-level cause. Color state and tap behavior still verified. No second corrective retry attempted. |
| Phone preview / physical device | BLOCKED: no established authorized external route in P3-01 or current evidence. No Safari, background/resume, two physical cold launches, thermal, battery or load-time observations. |
| Astronomy | Not executed; separate activity, independent expected values remain outstanding. |

## Preserved evidence and recovery

Source: experiments/phase-3/gate-1/babylon/ at repository root, including editable scene.json, package-lock.json and build recipe. Node v24.22.3, npm 11.19.1, Linux x64; runtime dependency only Babylon core, build dependency esbuild (plus its locked platform executable). Existing Chromium/Playwright reused without installation or environment reconfiguration. browser-check.cjs records the actual check and its existing environment paths.

[evidence/](evidence/) contains A/B before/after PNGs, browser snapshots, retrieved-artifact snapshot, initial and final build logs, file/hash manifest, build-tool license and the complete 1,654,658-byte static archive:
babylon-P3-02A-ae57e50a6ec5.tar.gz.
SHA-256: 166d2aba2a74f1836e83e75b43a3b7354b56cdd857ffa2f8d0590d075ffedb81.

To recover the exact source into two empty directories:

    git archive 25134b06855be04493ad24a8307c9a9c537d029e experiments/phase-3/gate-1/babylon | tar -x -C /path/to/empty-directory

In each recovered experiment directory run the README recipe. To review the saved artifact without npm: retrieve this branch from GitHub, verify its archive SHA-256, extract the archive into an empty directory, then serve that directory with Python's HTTP server. Open through HTTP, not file://. Relative app.js resolves without a CDN. Archive and evidence are ordinary Git files with no scheduled artifact expiry; workspace/server lifetime is not guaranteed. Registry dependency availability remains an external recovery prerequisite.

## Phone delivery dependency

GitHub connector confirmed the repository is public and owner-administered. Existing P3-01 evidence has no phone preview route. Read-only terminal GitHub repository/Pages API queries returned Forbidden; the connector metadata did not establish a Pages URL. No deployment or service configuration was performed. The temporary localhost server is not an iPhone-accessible preview claim.

Specific zero-cost option: authorize GitHub Pages for this public repository, serving only this isolated static build from a separate publishing branch, with index.html retaining the build ID. This requires explicit permission to enable/configure Pages and publish these files publicly; it uses no new paid service. Availability/quotas must be checked before activation. Do not deploy this visually defective revision as an accepted baseline. After a separately authorized correction and route setup, owner opens the exact HTTPS build on iPhone SE (2020), iOS 18.7.8 Safari portrait, confirms ID, screenshots amber/0 then blue/1 on two cold launches, backgrounds/resumes once, and records actual displayed viewport/DPR/render size. Physical verification and owner acceptance remain outstanding.

## Effort, retry and limitations

First observable execution interval began about 15:50 UTC. Final evidence/commit interval is recorded in execution-ledger.json. Conservatively count the entire interval as assistant effort; no separate active-token timing is available. No active human participation occurred. Initial two builds totaled 9.835 seconds; final pair totaled 11.985 seconds (21.820 build/recovery command seconds combined). npm lock retrieval took about 2.4 seconds separately. File extraction/hash/browser overhead is not independently metered.

One corrective retry: initial successful builds omitted upstream NOTICE in distribution; added its copy and rebuilt both fresh directories. Later visual defects were preserved without another corrective build, respecting the one-retry cap. An initial shell invocation used a not-yet-created working directory and did not execute; creating the directory resolved command setup before first build. npm reported esbuild postinstall disallowed by existing policy, but the pinned optional Linux binary built successfully with no policy changes.

Incremental paid actions: none, USD 0. No billing meter exposed; existing subscription/quota consumption is unmeasured. No supporting repository changed, historical suites rerun, production code introduced, infrastructure provisioned, or main merge performed. No performance ranking or physical compatibility inference. Further correction requires a separately bounded follow-up; this assignment stops here.

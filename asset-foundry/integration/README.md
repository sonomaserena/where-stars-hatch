# D-022 playable garden handoff

The candidate extends the existing PlayCanvas game at `da08c9afaba7fa8bfd4e3a187e87e9415ea8ab93` (claude/fox-budling-concept-redesign-ak2d1i). Baseline hosted-format build `game-f468c66e54`; candidate `game-09f6462faf`. The tested candidate is integrated under game/ on main. The patch is retained for exact historical reproduction. The deployment branch and live product have a separate lifecycle. Preserve accepted source sheets, masters, saves, genotype, routes and existing deployment state.

## Reproduce on a disposable checkout

Use a full checkout of the pinned game revision and a separate checkout of this main revision. From the game repository root, with WSH_MAIN pointing at the absolute main checkout:

```sh
git apply --check "$WSH_MAIN/asset-foundry/integration/garden.patch"
git apply "$WSH_MAIN/asset-foundry/integration/garden.patch"
cp "$WSH_MAIN"/asset-foundry/runtime/{cosmos,expressions,seasons}.mjs game/src/core/
cd game
npm ci
npm test
node build.mjs --host
```

These are Bash commands for local use. The hosted-format build produces local files. For a later game head, inspect overlapping writer changes and reapply individual changes where necessary. The patch SHA-256 is `f45233b96c88578fc2d99d45b9e88870c0dff8fc6fff896a02299bd78f07aa3c`. A clean apply on the pinned checkout reproduced the tested game source directory byte for byte.

## What the candidate exercises

- Existing seasonal calendar, stable per visit. Four ground palettes, winter deciduous branch geometry and frosted cottage roof, seasonal planter accents and a small ambient patch. Core paths and interaction geometry persist. Cozy eave lights and a festive wreath, miniature ornamented fir and gifts can be switched independently in the existing Garden menu. Old saves default to both preferences on. December selects the first festive window. Reduced motion keeps the core scene and static dressing.
- Saved derived colors and motif drive a versioned decorative night sky, including a wider Little Universe field. Three recurrent symbolic events have held visual forms and accessible descriptions. The actual telescope and natural lighting clock retain their existing roles.
- The current companion rig composes delight with blink, head roll, ear/frill lift and mouth width. The private study tool uses the real game rig and verified GLB hash for all fourteen held states. It rejects unsupported growth models. To reproduce the sheets, bundle game/tools/expression-study.js with the game's existing esbuild for browser ESM. In a loopback page, call its exported expressionStudy(family, stage, Uint8ArrayOfExactGlb, canvas) once per page; it returns labeled JPEG panels and checks neutral pixel equality. This uses dedicated Hatchling meshes for all four families and the Fox and Bunny Budlings. The other two Budlings, all Blooms and final resident/player expressions require additional production work.

## Verification and limits

| Check | Observed result |
| --- | --- |
| Game suite on pinned candidate | 112 tests passed. New coverage compares four seasons' terrain topology and scene placement, checks decorative clearance at the doorway, migrates a legacy save and exercises all semantic poses on six rigs. |
| Asset Foundry | All regression files passed. The starter GLB checker passed all six unchanged companion inputs. D-019 preflight for the procedural study is in the adjacent asset record. |
| Desktop runtime | Built with pinned PlayCanvas 2.24.2. Winter garden rendered at 375 × 667 in desktop Chromium/SwiftShader, including the static reduced-motion setting. Both overlay switches updated independently of the core. Planet view exposed a labelled symbolic sky. |
| Material and rendering comparison | The winter checkpoint added two visible decorative draw calls in the observed cottage view (39 to 41). The intermediate build reported 104,472 world triangles versus 111,550 at baseline; bare branches replace solid crowns. These counts describe this scene and revision, not a phone performance budget. |
| Technical expression studies | Six dedicated rigs × fourteen states. Each produced fourteen distinct rendered images and a pixel-identical return to neutral. Head-on cues can be subtle; distinct pixels do not establish legibility, clearance at every angle or artistic acceptance. |

Remaining work includes approved tree and material matching, remaining seasonal/environment/decor and sound kits, full body and face treatments for people and companions, sky/Horizon refinement, per-asset export and camera checks, and a physical founder iPhone benchmark. At the next safe writer checkpoint, compare the private build at matched Wander, Look Closer and Little Universe cameras. Record frame-time median/p95, cold/warm loads, thermal behavior, night path legibility and both preferences on the phone. Keep approval scoped to the tested build. No credits consumed. Store founder-owned review sheets and captures here under [shared governance](../../AGENTS.md).

[Founder visual review](visual-review.pdf) includes the matched winter cottage comparison and six dedicated runtime rig studies. This copy was regenerated from the pinned sources during branch reconciliation.

**The runtime studies below record how the game drew these models on December 11, 2026. They are no longer identity references for any art ([D-075](../../design/decisions.md#d-075--the-art-leads-the-model-follows)); use the approved sheets.**

`fox-hatchling-runtime-study.png` is page 7 of that PDF (Fox · Hatchling) rendered at 200 dpi with pdftoppm 24.02.0, SHA-256 `fa7aa54c06cc524c30028ad76737569578cfee390f78ca87870858f0ea88ea6a`. It is the identity reference for the CH-04 hatchling expression sheet, r02: the production model as the game actually draws it.

`fox-budling-runtime-study.png` (page 3, Fox · Budling; SHA-256 `f1f09c3d4efbcc849018d4950d6cee31e16e81799bf9520e7d990a75c60fd320`) and `axolotl-hatchling-runtime-study.png` (page 4, Axolotl · Hatchling; SHA-256 `80fb895ef5d8c696a4a2a819bfb98089d5909a5457c1a1f7477668fa4a68cccb`) were rendered the same way on December 11, 2026, with `pdftoppm -r 200 -png -singlefile`. They are the identity references for the CH-34 Fox Budling and CH-07 Axolotl Hatchling expression sheets, r01. Re-rendering page 7 the same way gives different PNG bytes from the recorded `fa7aa54c…`, so each file is pinned by its own hash rather than by the render command.

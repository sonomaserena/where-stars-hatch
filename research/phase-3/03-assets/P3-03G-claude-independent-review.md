# P3-03G independent review and P3-03H readiness — Claude Code

**Submitted for founder consideration, 4 December 2026 UTC.** This review covers the [P3-03G consolidated assessment](P3-03G-consolidated-assessment.md) at main `1c6ec81`, the six pinned research tips it cites, the Vesper and Odu closeouts, the Vesper refinement handback and the [P3-03H intake](https://github.com/sonomaserena/where-stars-hatch/blob/b61e6222f585e3a7deaf6daa4d0683f8f263f1fb/research/phase-3/03-assets/P3-03H-modular-appearance.md). It changes no accepted record, master or active branch. P3-03H construction has not begun. Gate 2 and character selection stay open.

Each statement below is labelled by its basis. **Verified** means I reproduced it in this environment. **Reported** means it rests on another agent's handback or the founder's testimony, which I read and checked for internal consistency but could not reproduce. **Inference** and **hypothesis** mark my own reasoning. **Recommendation** marks a proposal that needs founder approval before anyone acts on it.

## Executive assessment

The hybrid work is careful, honest and well bounded. Its strongest contribution is not the doll. It is a method: broad, surface-connected weights first, then a corrective only where a measured pose fails, then fitting the motion to the body's real reach instead of reshaping the body. The knee, arm, seating, contact and facial studies each changed one thing, measured it against a matched baseline and kept the failures. The 326-crossing failed transfer to the higher chair is kept as evidence instead of being explained away, which makes the successful results more believable.

The integrated master is a sound high-detail motion reference for a bare body. It is not yet evidence that this route produces a better *character* than Vesper or Odu. All of the hybrid's depth is on the motion axis. Vesper and Odu are dressed but shallow in motion. The routes cannot be ranked until the hybrid wears hair and a garment and is judged on the same terms. P3-03H is therefore the right next experiment, and its scope is about right.

Two problems need attention before H starts, and neither is about craft.

1. **Custody.** The accepted masters exist, as far as any record shows, in one ephemeral workspace. They are not reachable from this environment, from the P3-03H environment or from the connected Drive. A second copy has not been verified anywhere.
2. **Contrast.** The deeper brown face is the weakest result in the whole P3-03G record, and it is the face H is meant to judge. At dusk and gameplay distance the reported mouth contrast is 5.1 display codes. The eyes are 17 codes, against about 100 on the original. My own Odu shows the same failure: in its dusk front render the eyes nearly vanish. That repetition across two independent routes suggests a design problem, not a route-specific bug. H should treat feature paint as its own layer, separate from skin tone, from the first render.

**Readiness determination: conditionally ready.** The artistic and technical case for H is made. Execution should wait until three things are true: the executing environment has verified access to the masters, a second private copy exists, and H has written caps and stop conditions. No written caps for P3-03H exist on main today.

## Artistic findings

The hybrid's identity comes from two places, and they behave differently under change. The sculpt carries the rounded head, ear projection, small nose, full cheeks, belly and mitten hands. It survives relighting and recolouring well (reported, consistent across the diagnostics, integrated rig and facial studies). The paint carries the face: dark eye ovals, catchlights, short brows and the mouth stroke. Paint is what fails when the skin darkens. The diagnostic handback saw this on the first day, and the facial study confirmed it with numbers. Eye contrast runs 105 → 63 → 27 codes from original to medium to deeper brown in neutral light, and 100 → 45 → 17 at dusk (reported).

*Inference.* The doll's eye design is dark marks on light skin. Darken the skin and the marks have nowhere to go. Vesper avoids this with pale sclera and graphic lids. Those read at distance, but the Vesper review found the gaze rigid and alert. Somewhere between Vesper's sclera and the doll's dark ovals is the eye this game needs for deep brown residents. H is a good place to look for it, provided the original blink and smile shapes stay untouched as instructed.

The smile is a real limitation, but its size is easy to misread. The corner lift is 10.1 mm. At the agreed 4.4 m span over 547 pixels, one pixel covers about 8.0 mm, so the lift moves about 1.25 pixels (verified arithmetic; the measurement is reported). That framing matches the accepted Gate 1 render of 375 × 547 actual render pixels on the iPhone SE (2nd gen), which has a device pixel ratio (DPR) of 2. An engine rendering at native DPR would double every facial feature in pixels. *Inference:* render scale is as strong a lever on gameplay-distance expression as material or sculpt, and the engine rows should record it. This does not change H's checkpoint, which should keep the 375 × 547 framing for comparability.

The blink reads in motion. The held closed lid is a compressed crease with very thin triangles (1st-percentile area 3.8%). It is acceptable for a doll blink and weak in a held close portrait (reported, accepted with that qualification). The motion is restrained. The walk is short and flat-footed and the seated idle hovers the hands. The adaptive seat fixed the hands, the braking and the acceleration (approach peak 15.6 → 3.7 m/s² reported) but left the inner-hip bunching visible. These are honest polish debts, not blockers for an appearance checkpoint.

I could not see any hybrid capture. Every hybrid render, movie and contact sheet is private and not present here. All hybrid artistic judgments in this section are therefore reported, filtered through internal consistency. They are not my own visual assessment.

## Technical findings

### What I verified

I extracted both Meshy source GLBs from Astral Bloom `363728d` and matched their sizes and SHA-256 digests to the assignment record. A read-only NumPy inventory, written independently of Codex's scripts, reproduced the foundation of the whole sequence: 67,684 welded positions, 135,364 triangles, 203,046 physical edges, zero boundary, non-manifold, duplicate, degenerate or winding-conflict edges, and one connected component. The textured file has 75,826 records because of UV seams. Scaled to 1.70 m, the bounding box gives the reported 1.026 m width and 0.695 m depth. [Script and output](../../../experiments/phase-3/gate-2/hybrid-review/claude/source-verification.txt)

Two new observations came out of that pass.

- **The map channels.** The metallic channel is effectively empty: 99.9% of texels sit below 0.1. The roughness channel is nearly constant, 0.62–0.65 between the 5th and 95th percentiles. *Hypothesis:* the 2048² metallic/roughness map could be replaced by two constants without visible change, which is a free optimization candidate. *Inference with physical basis:* dielectric specular stays constant while diffuse falls with albedo, so a uniform 0.64 roughness gives dark skin a proportionally larger grey sheen. That matches the reported "cool reflection on one eye" in the deeper brown study. H should tune skin roughness and specular for the deep tone instead of inheriting them.
- **The texture share.** Images are 20.8 MB of the 24.9 MB source GLB, about 84%. The base colour is a 4096² JPEG. *Inference, arithmetic only:* decoded to uncompressed RGBA8 with mipmaps, the two 4096² maps alone would occupy about 180 MB of GPU memory. That is a material concern for a 3 GB phone that has to carry several residents. It does not show up in triangle counts. GPU-compressed formats would cut it by roughly four to eight times. Nothing here was measured on a device.

### What I could not verify

Everything downstream of the source files is reported: the knee, arm, rig, seating, contact and facial numbers, the reimport parities, the byte-identical re-export and the 153-file manifest pass. The internal arithmetic is coherent. The integrated GLB's 75,853 records exceed the source's 75,826 by 27, consistent with export splits. The seat and knee corrective weights agree at every join. The reported numbers are mutually consistent across six handbacks written in separate sessions. I found no contradiction.

### Method strengths

- **Correctives that survive export.** Correctives are converted back through the skin transform into pre-skin morph deltas and keyed as explicit glTF morph weights, so no Blender driver is needed at runtime.
- **Export pitfalls caught and documented.** The split-clip export setting was caught and fixed. The Vesper refinement found the cause of its walk blend failure: quaternion hemisphere sign at clip boundaries. The hybrid's segmented actions report zero vertex jump at the joins.
- **Single-variable controls.** The knee A/B, the sign-only quaternion replay and the held chair-transfer test are good experimental design.
- **Scripted facial controls.** The blink and smile deltas are built analytically from rest vertex positions ([`build.py`](https://github.com/sonomaserena/where-stars-hatch/blob/d066753d28722bf95a7ac2f9906facb9009728f2/experiments/phase-3/gate-2/facial-identity/codex/build.py), [`blink.py`](https://github.com/sonomaserena/where-stars-hatch/blob/d066753d28722bf95a7ac2f9906facb9009728f2/experiments/phase-3/gate-2/facial-identity/codex/blink.py)). They can be regenerated on any copy with the same vertex order. That makes the H merge simpler than the consolidated assessment implies.

### Unresolved technical risks

- **Combining the facial and body masters.** The facial build calls `animation_data_clear()` on the rig and shape keys before adding its keys. The facial master therefore lacks the four body actions. H must add the two facial keys to a copy of the *integrated* master, not the reverse. It should then confirm three things: that the four 49-channel body actions survive, that the facial morph arrays match the archived facial GLB payloads, and that a body action leaves the facial weights at zero.
- **Environment divergence.** Codex's Blender reports build hash "Unknown" and embedded Python 3.13.5. This environment has the official 4.3.2 build `32f5fdce0a0a` with embedded Python 3.11.9 and standalone Python 3.13.18, and has no SciPy (verified). The integrated build and the portable and seating checks import SciPy. The byte-identical re-export was shown within one build only. The P3-01 Blender closeout already lists Codex's build as "to confirm". *Inference:* cross-environment regeneration will yield numerically close, not byte-identical, files. Acceptance criteria for any recovery or regeneration should be numeric.
- **Deep flexion.** The deep-flexion defect remains. There are 52 crossings at a 90° knee, and the inner hip still compresses visibly in the seat (p1 area about 0.31–0.32). Zero crossings do not mean zero compression, as Codex itself notes.
- **Generality.** Seating generality is explicitly unproven. The seating work is a set of verified configurations and authoring techniques, not a system.
- **Normals.** 272 normal corners per export point away from their face (reported). They were never checked under the darker material.

## Comparative character assessment

| Axis | Hybrid (Meshy + Blender) | Vesper (Codex, original) | Odu (Claude, original) |
| --- | --- | --- | --- |
| Identity | Cohesive storybook doll; face lives in paint and fails on deep skin | Distinctive Celestial Folkcraft resident; graphic, alert eyes; refined version softer | Strong knit and palette; heavy lower face, paddle hands, mechanical curls; face vanishes at dusk |
| Motion evidence | Deepest: four actions, two seat heights, adaptive contact, joins, reimport parity | Three actions; walk blend fixed in refinement; 176 mm foot travel remains | Two actions; head-tilt crease, 23 mm toe dip, hip-bob axis error |
| Dressed | Not yet | Yes; sleeve wedge fixed in refinement | Yes; cuff stretch possible, penetration unmeasured |
| Geometry | 135k triangles, one mesh, about 21 MB of maps | 348k; coil hair about 48% | 664k; hair about 55%, pullover 158k |
| Reproducibility | Scripted from a public source GLB; native master is authoritative; byte-stable within one build | Scripted original; single-thread byte reproduction in refinement | Scripted original; eyeball triangulation and tangent drift on rebuild |
| Rights | Generation terms, tier and inputs unverified; private only | Original scripted; evaluation delivery authorized | Original scripted; evaluation delivery authorized |
| Effort known | Diagnostic and motion sessions only; generation and dressing unknown | Under 32 assistant minutes plus refinement | 43 elapsed minutes |

All figures are reported except the hybrid source geometry and map sizes, which I verified, and the Odu and Vesper images I re-inspected (the Odu overview sheet and the Vesper refinement art comparison).

**Odu, my own experiment, assessed plainly.** Odu's knit material approach is worth carrying forward: procedural stitch normals, ribbed cuffs and hem, and a palette that holds at gameplay distance. Its hair is the wrong model. 364,000 triangles of repeated tubular curls look mechanical up close and cost more than the rest of the character. Re-reading the dusk renders, the face suffers the same dark-on-dark collapse the hybrid's deeper brown study measured. I would not take any Odu component into H. I would take two lessons: build knit microdetail as normal detail, not geometry, and judge the deep-skin face at dusk before investing anywhere else.

**What the comparison supports.** Both original routes paid most of their geometry cost in coiled hair. Both found that knit stitches vanish at gameplay distance while motif, ribbing and silhouette carry. The hybrid has the best-proven body and the weakest proven face for deep skin. The original routes have more readable faces and the weaker bodies. *Hypothesis worth keeping open:* the eventual resident may combine the hybrid's motion methods with an original, scripted face and hair system. H tests one half of that, original scripted hair and sweater on the hybrid body.

**Strategic question that H will not answer.** The hybrid route makes one character from one generation. Gate 5 requires chart-derived variation across a resident population. Vesper and Odu are parametric scripts. The doll is a sculpted artifact whose generation inputs are not recorded. How the hybrid route scales to many residents and to personalization is the largest unresolved question about it. It should be stated now and decided later, not folded into H.

## Private asset accessibility and recovery

| Item | Status in this environment | Basis |
| --- | --- | --- |
| Meshy source GLBs (Astral Bloom `363728d`) | **Accessible and verified.** Sizes and SHA-256 match the assignment. | Verified |
| `hybrid-body.blend` (`5633f17f…`), integrated GLB (`c81b6e7a…`) | **Not accessible.** Not found by name or exact byte size on the filesystem. | Verified absence |
| Combined seating archive (299,702,760 bytes, `b1f87248…`) | **Not accessible.** | Verified absence |
| Facial archive (156,550,372 bytes, `3687bffc…`) | **Not accessible.** | Verified absence |
| Connected Google Drive | No file matching study names or archive types; no file opened. | Verified (metadata search only) |
| Attached computer folders | None offered to this session. | Verified |
| Recovery in the originating P3-03G workspace | Both archives, the master digest and 153 manifest entries matched. | Reported (founder testimony, 4 December), accepted per AGENTS.md |
| Second-location retention | Not established anywhere. | Open |

Two observations follow. First, the private custody boundary protects the derivatives, but the generated originals sit in a **public** repository (Astral Bloom is public; verified). The assignment already says public access is not a licence. This is not a new exposure caused by P3-03G work, but the founder should know the source sculpt itself is publicly downloadable while generation-time terms remain unverified.

Second, there is a partial fallback. The integrated build, facial keys and tone recipes are scripted against those public source files. *Inference:* a lost master could be *regenerated*, not *retrieved*, by rerunning the pinned recipes with SciPy added. The result would be a new candidate that needs numeric parity against the recorded aggregates. That is a recovery path of last resort with real cost, not a substitute for a second copy. It has not been tested.

## Material risks and unresolved questions

1. **Single-copy custody (high).** If the originating workspace is reclaimed before a second copy exists, the accepted masters survive only as a regeneration recipe. H will create new derivatives with the same exposure.
2. **Deep-skin facial readability (high, artistic).** At dusk and gameplay distance the deep-brown study measured 5.1 codes of mouth contrast and 17 of eye contrast. A sweater and hair will not fix the face. Coiled hair near the brow could make it worse.
3. **Hair over identity-bearing forms (medium).** The crown and ear projection carry the doll's outline. A tightly coiled volume will change the head silhouette and may cover the ears. The blink deformation reaches about 1.46 m and the head top is at 1.70 m, so the hairline must stay above the brow relief. The Greeting raises a mitten beside the face, where hair volume may intersect it.
4. **Sweater against existing body correctives (medium).** Body morphs do not carry to a separate garment mesh. The seated-support corrective moves 301 positions up to 18 mm behind the upper legs. A hem that reaches that region will pierce or float when seated. The belly-to-thigh gap is about 37–38 mm and the shell's thickness eats into it. The elbow already loses area at 85° (p1 0.35). Vesper's sidewall wedge came from coordinate-based sleeve weights reaching the torso.
5. **Geometry cost of coils (medium).** Both previous hair systems were the largest components. Without a stated construction method, H could make the hybrid three or four times heavier through hair alone.
6. **No written H caps (governance).** P3-03G steps each had assistant, machine and spending caps. H has an authorization but no recorded caps or stop conditions.
7. **Vesper refinement disposition (governance).** The consolidated assessment cites refinement measurements, but the refinement is still marked "submitted for review". Its acceptance is not recorded on main.
8. **Unknown total effort.** Generation effort and total dressed labour for the hybrid remain unknown, so cost comparisons with Vesper and Odu stay qualitative.

## P3-03H readiness determination

**Conditionally ready.** The bare-body motion and facial evidence justify one dressed checkpoint, and the authorized scope is the smallest one that puts the hybrid on the same axis as Vesper and Odu: one tightly coiled hairstyle, one knit sweater, deeper brown skin and the original facial controls. Start once these conditions are met:

- **Access.** The executing environment has hash-verified read access to the integrated master, plus the facial archive if its deep-brown base colour is reused rather than regenerated.
- **Retention.** The founder confirms a second private copy of both archives, checked against the recorded SHA-256.
- **Caps.** Caps and stop conditions are written into the H assignment.

## Refinements for the H checkpoint (no scope expansion)

- **Merge direction and checks.** Work on a disposable copy of the integrated master. Add the two facial keys and confirm the payload matches the archived facial GLB. Keep the four body actions and the three correctives. Check rest pose, topology and facial weights before any appearance work.
- **Feature paint as its own layer.** Author the deeper brown skin and the eye, brow and mouth paint separately, not by global luminance mapping. Tune skin roughness and specular for the dark tone. Pre-register, as reported targets rather than pass/fail gates, the medium-brown dusk gameplay contrasts (about 45 codes for the eyes, 12 for the mouth). Use the P3-03G deeper brown study as the control. Leave the blink and smile shapes unchanged, as instructed.
- **Hair as an original scripted component.** Bind it rigidly to the head bone, with its own mesh and material. Build it from clustered coil masses with shared surface detail, not per-curl tubes. Report its triangle count separately. State explicitly whether the ears stay visible. Show a bare-versus-haired silhouette at gameplay distance. Separate hair, skin and dusk background in value.
- **Sweater as an original scripted component.** Use surface-connected donor weights with the torso sidewall excluded from sleeve influence. End the hem above the seated-support region, or record that it does not. Model the ribbed collar, cuffs and hem as geometry and the stitches as normal detail. The CC0 knitted fleece maps in the frozen shared pack are already rights-cleared for evaluation.
- **Two static spot checks.** Optional, for founder approval. At the checkpoint, render one Greeting peak frame and one low-chair seated frame as stills only. This catches the two most likely failures, hair against the raised mitten and hem against the seat, before anyone invests in attachment or export work. It is not the motion suite.
- **Effort by component.** Record time separately for hair, sweater and materials, so the dressed effort finally becomes comparable with Vesper and Odu.

## Recommended next steps and founder decisions

1. **Accept or return this review.** It assesses evidence only and reopens no accepted result.
2. **Retention.** Download both archives from the originating workspace into existing private storage and confirm the digests. This is the most urgent step and costs nothing.
3. **Execution environment.** Either run H in the originating P3-03G workspace, which needs no transfer, or move the archives through an authorized private route the founder already has, verifying hashes on arrival. Any new private repository or paid storage counts as infrastructure and needs separate approval.
4. **H caps (proposal).** About 45 assistant and 25 active-machine minutes, USD 0 and zero Meshy credits. One hairstyle, one sweater and one deep-brown appearance, with at most one bounded correction per component. Stop at cap, at loss of facial identity at the checkpoint, or at any need for new topology on the body.
5. **Whether to include the two static spot checks.**
6. **Record a disposition for the Vesper refinement**, so that comparisons citing it rest on an accepted result.
7. **Later, not now.** The hybrid's scalability to a resident population and to Gate 5 personalization. A regeneration-based recovery test only if retention fails.

## Scope, resources and continuation

**Read.** AGENTS.md, CLAUDE.md, README, Phase 3 index, the consolidated assessment, the diagnostic assignment, all P3-03G handbacks at their pinned tips (`ac94dbb`, `e649e95`, `4feb0f1`, `2156c8d`, `d066753`, `8a65258`), the P3-03H intake (`b61e622`), and the Vesper, Odu and Blender readiness closeouts. I spot-read the facial build, blink and reproduction scripts and the integrated build script.

**Did not do.** No Blender scene was opened. I reran no measurement and constructed no master, and I did not touch the H branch. I opened no private archive, transferred nothing and spent nothing.

**Resources.** About 06:58–07:30 UTC on 4 December: under 35 assistant minutes and under 1 active-machine minute, mostly the 3-second GLB inventory and Blender version probes. Existing environment, USD 0, zero credits, zero founder tests. Source GLB copies stayed in private session scratch and were not committed.

**Continuation.** This review needs no follow-on work by Claude Code. Whichever agent executes H should start from the resume point in the H intake, apply the conditions above and leave this branch unchanged.

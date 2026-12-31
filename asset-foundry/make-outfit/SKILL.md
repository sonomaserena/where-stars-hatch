---
name: make-outfit
description: "Build or review one removable CH-10 felt outfit on the existing garden player, from construction and shared skinning to Safari checks."
license: Founder-owned; all rights reserved
metadata:
  version: "0.1.0"
---

# Make an outfit

Read [the audit and packet index](../../design/handoff-player.md#219--first-six-outfits), current AGENTS.md and [Making and changing art](../../governance/making-art.md). Follow Folkcraft Flow, Make a resident, felt and yarn, Animation Workshop and [Foundry checks](../README.md). Work one packet at a time. Qualify Star Sweater before scaling. No Meshy or paid generation for these controlled body-fitting wardrobe packets, and no replacement doll. This outfit-specific restriction is not a rule for new character bodies, companions or other assets; those follow [Making and changing art](../../governance/making-art.md#hybrid-asset-production). Whole changes of clothes only. Shoes, capes, glasses, hair flowers and other accessories remain independent. Preserve the lavender turtleneck and brown trousers as default.

## Shape in studio, colour in garden

1. Open the packet's original WebP front, side and back, supplemental JPEG and approved collection at matching scale. D-075 gives Serena's latest direction priority, then approved art, then implementation. Blue Jumpsuit has an explicit override. Trace centre lines, seams and contact edges on CH-10. Record hidden or inferred details. Measure against the source rig, never pixels as world units.
2. In an open grey blockout separate arms from sides and legs from each other. Mark attachments and intended openings. Inspect neckline, armpits, cuff interiors, pocket mouths, crotch or skirt underside and ankle overlap from below and behind. Give openings thickness and returns. Keep real gaps through articulation. Fix fused topology before rigging. Compare one difficult section at sheet scale before repeating it. Restore presentation pose and check silhouettes, construction, proportions and seams in the offline studio.
3. Keep felt-yarn.js values for Skin felt, Knit, Ribbing, Cloth felt, Shoe felt, Loose wool and Thread locked. Dress skinned pieces with resident wool. Scope colour, grain and maps to garment instances using game/src/render/cloth.js and game/src/look/textileRegistry.js as textile sources. Verify skinning survives any material adapter. Keep the default Knit dye local. Bind stitches, relief and fuzz to the underlying surface with matching interpolated weights. Thin a copy, preserving openings and outlines.
4. Use an isolated local garden build for colour. Compare sunny and shaded sides at held dry noon in PlayCanvas, including fibres and shadow. Show Serena matched views beside canon, name differences and get her visual approval before integrating the model. Preserve editable source, scripts, export settings, hashes, Foundry record, checks and failed trials. Update design/looks.json with changed models. Recheck integrated motion and phone results separately.

## One bind space

Read experiments/resident-rigs/{player.json,rig.py,player_colours.py}. Copy the final assets/residents/player-bare.glb skin, mesh transforms and bind data, including later hand joints. Check against light/player-bare.glb under the same directory. +Y up, +Z front, +X doll-left, soles y=0. Keep game scale on the existing holder. One skin, 22 float MAT4 inverse binds in this exact zero-based order. Parent indices refer to the same list.

    0 Root          The player
    1 Pelvis        0
    2 Spine         1
    3 Head          2
    4 UpperArm.L    2
    5 Forearm.L     4
    6 Hand.L        5
    7 UpperArm.R    2
    8 Forearm.R     7
    9 Hand.R        8
    10 Thigh.L      1
    11 Shin.L       10
    12 Foot.L       11
    13 Thigh.R      1
    14 Shin.R       13
    15 Foot.R       14
    16 Fingers.L    6
    17 Fingers.R    9
    18 Thumb.L      6
    19 Thumb.R      9
    20 Grip.L       6
    21 Grip.R       9

Use JOINTS_0 and WEIGHTS_0 VEC4 only. Merge repeated joints, retain at most four strongest, normalize, floor ×255 then distribute residual units by descending fractional remainder. Reject zero totals, indices outside 0–21, extra influence sets or normalized unsigned-byte weights whose raw sum differs from 255. Decode and compare both exports to source, including all local rest transforms, mesh-to-root transforms and inverse binds. Do not freeze an animated frame into rest.

## Prove binding and swapping in Kit 1

- In game/src/render/playcanvas.js loadResident, capture the body's skinned render rootBone and ordered live skinInstance.bones before attaching anything. The Head attachment and independent sway in player-hair.js prove only hair. Instantiate the garment container off scene. Extract only garment render nodes, preserving their transforms relative to the body's render root under an identity group in the matching space. Leave the imported joint tree and any anim component behind. Give each skinned RenderComponent the body's live rootBone via its setter. PlayCanvas 2.24.2 rebuilds cached skin instances by name. Verify after enabling that every resolved bone is the identical live object at that index. Missing names can silently resolve to the mesh entity. Reject mismatches and duplicate skeletons.
- Compare rest and animated world positions of coincident test witnesses on sleeve, hip and ankle against independently transformed source points using weighted joint matrices and inverse binds. Log maximum error and precision tolerance. Scrub Greeting, Walk, Sit and Plant with the live clip advancing through a swap. Check hands and feet stay registered with no jump, double transform or time reset. Negative-test a changed bind and missing bone.
- Index default mesh instances by source primitive before dressing. Hide Knit, Cloth felt and all Fuzz.* Knit passes together. Body also contains skin and Shoe felt. Never hide Body wholesale. Trace the mixed Loose wool roots in source, split garment-owned fibres from shoe/skin fibres before thinning and preserve brows. Restore exact original visibility and shadow state on default. Keep only the embedded fallback and active choice resident outside staging.
- Fetch only the selected key. Stage private materials, skin patches and matching shade, copy render layers including room and close views, dress and await preparePlayer's forward draw with writes suppressed. Preserve the previous draw until ready. Serialize swaps or invalidate stale completions including return to default. Commit visibility, skin, fuzz, picker and shadows together between frames. Keep clip/time, grip, skin tone, hair instance and dye. Reconcile any changes during loading.
- Invalidate doll.shaded and include outfit identity in main.js lightShadows. Rebuild shadeWith for visible body, current hair and garment using matching lightShade resources. Destroy stale proxies first since destroy restores casting. Exclude hidden defaults. Reject mismatched shade or use visible geometry as temporary caster. Guard late responses after either hair or outfit changes. On failure discard staged work and retain prior selection. Destroy retired proxies before entities, release owned buffers, listeners, materials, URLs and unloaded registry assets. Never free shared body, grain or hair. Exercise rapid A/B/default, failed fetch, failed warmup and re-entry.

## Skin and shoes

The hairless base supplies head, neck and hands/wrists. Inspect every opening with default clothes hidden. Where missing, author real Skin felt patches in bind space, continuing the existing contour, normals and seam weights beneath adjoining edges. For Golden Pinafore include shoulders, upper chest/back, arms and exposed lower legs. Blend Spine to UpperArm to Forearm to Hand and Thigh to Shin as appropriate. Check elbow and knee folds. Never tint clothing as anatomy.

Bake an outfit-local skin supplement from textured, rigged source in rest pose using the measureSkin/pack format in game/src/render/felt-skin.js. Supply positions, normals, colour/AO, indices, compact joint palette with name/ibp/back and remapped four joint/weight bytes per point, plus compatible fibre mask. Validate unpack, index range (Uint16), sums and bounds through motion. The existing player-scalp-skin.bin lacks torso and legs. Keep it intact. Add a removable skin draw using the existing skin shader, live matrices, skinBounds, lighting, fibre density and retint path. Avoid repeating face setup or drawing source skin twice. Redye from original bytes on each change. Check seams against head and hands on all eight SKINS, including swaps back. No global shader changes.

Reproduce player_colours.py boots inward closures (height, width factor), shoe (.03,.93), (.075,.84), (.115,.62), trouser (.012,.95), (.05,.93). Ankles (±.18,.15,.02), blend .13–.18. Remap trouser Foot to Shin, Shoe felt rigid to its Foot. Overlap cuffs or exposed shins into the independent shoe top. Maintain stitched welt, no daylight or dragging at full swing. Keep today's shoe geometry available for a future slot.

## Export and qualify every packet

For trousers, check each leg against its own centre and the underside of the fork against down. A whole-sheet sum can pass with inward vertex normals. Match positions and weights along both rails before mirroring. Run `python3 experiments/player-outfits/check-inseams.py` on full and light exports, adding the new trouser primitive when it uses this cut.

- From game run `node tools/bake-light.mjs player-outfit-KEY` after adding the model and reduction rules. Check full/light GLBs and fingerprinted light shade, update SHA-256 mappings in build.mjs. Test hosted lazy fetch and single-page default fallback under 16 MiB. No eager wardrobe bundle. Measure actual bytes and peak overlap.
- Light player-bare has 69,290 triangles including 5,982 shoe. Aim for ≤36,759 replacement triangles including garment fuzz (20,437 knit + 7,582 trousers + 8,740 knit fuzz). Report additional skin separately and total dressed cost. This is a comparison target. Explain overruns with approved visual evidence and phone results.
- D-073/D-162 in the same build change. Register only built choices in core/tryout.js, app/test-drawer.js and core/live-tests.js under game/src. Live Outfit, pose/phase and resume controls, Body camera and one-tap comparisons in a disposable Test room. Preserve unrelated checklists including Crimson. Label fresh-garden requirements. Retire only the accepted checklist, keep controls. No changes to real saves.
- Front, side and back for **each** of Idle, Walk, Greeting, Sit, Jog, KneelDown and Plant. Scrub entry, peak, exit and transitions both ways. Also test bed/lie, apple grip/carry/let-go, Look Closer and return, sunny/shaded garden and below-hem views. Check straight, waves, braids, locs and bob plus a short cut for uncovered seams. Record clipping, holes, floating details, fibre leaks and shadow mismatch. Fix failures before graduation. For later player motions, apply the [future movement readiness check](../README.md#future-movement-readiness): recheck affected garments and representative hair/attachments in the actual new motion, not every dye combination or old clip; do not change the 22-joint bind contract as a shortcut.
- Compare default and dressed on the same iPhone Safari version, garden, camera, hair, tone and motion. Record cold and warm load, swap latency, frame-time median/p95, stalls, draws, triangles including hair, skin fibres and shadows, bytes and retained assets after repeated cycles. Check memory where available, reloads, missing frames and recovery. Establish Kit 1 baseline before scaling. Serena decides phone acceptance.

## Repeatable garden stills

With game dependencies installed, Python Playwright and Chromium, run from the repository root:

    python3 game/tools/snap-outfit.py default --pose Sit --view side --skin deep --hair bob --haircolour rose

Or use `?snap=outfit&outfit=default&pose=Sit&view=side&skin=deep&hair=bob&haircolour=rose` on the private web build. The loopback helper writes an 800-square PNG in the working directory. Use front/side/back and exact clip names above. Samples hold Idle/Greeting/Plant halfway, Walk/Jog at quarter and Sit/KneelDown at end. These are fixed samples, not full motion tests. Keys come from core/you.js. Keep ?snap=hair unchanged.

Check under the chin with the head tilted. Don't copy the Embroidered Cardigan's neckline. It has a ridge its cloth happens to hide. Use the [Pinafore fit checks](../../design/handoff-player.md#neck-repair--golden-pinafore--accepted) for exposed necklines. Test under-chin clearance through the clips, especially when the head tips back during kneeling and planting. Several hairstyles can show a splinter of yarn. Keep the approved opening. The [Golden Pinafore fitting](../../design/handoff-player.md#build-learning--golden-pinafore) uses skin there and transfers hand weights through the bake’s back matrices. For a skirt, start with its lined hem and continuous cross-thigh blend, then prove the new folds in the low views. Let the new pose reach the skeleton before capturing a change of clip. For denim, legs, belts and collars, start from `experiments/player-outfits/blue-jumpsuit`. Never cover that yarn by swelling the throat: it reads as a necklace and bites the straps. [Follow her own neck](../../design/handoff-player.md#build-learning--neck-repair), keep skin under a strap on the strap's bones, and judge the join with `"plain": true` in studio.py before the wool goes on.

The Star Sweater is built this way: copy `experiments/player-outfits/star-sweater`, and read [its handoff](../../design/handoff-player.md#219--first-six-outfits) first. Look at the thinned copy sitting, kneeling, running and in bed, because that is where the first one broke. Reject unknown or unbuilt keys without taking a fallback picture. When a garment passes binding, extend the CLI and outfitSnapshot in app/hair-snapshot.js from the built registry, route through the same swap, and wait for confirmed active key, skin, shadow and rendered pose before capture. Reject stale or failed loads visibly and exit nonzero. Keep snapshots in memory and off player builds.

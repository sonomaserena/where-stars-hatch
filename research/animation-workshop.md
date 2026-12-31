# The Animation Workshop

**Status:** Adopted by the founder on December 21, 2026 ([D-071](../design/decisions.md#d-071--the-animation-workshop-adopted)). Written by Claude Code from her idea. Muse is a working member of the workshop, and its subscription is there to be used. Workshop agents ask Muse for clips, sheets and rig drafts as the work needs them, within the subscription's allowance. Serena isn't the go-between. Only spending beyond the subscription needs her OK: extra credits, a plan upgrade or any other purchase. The usual gates and acceptance rules still apply, with the art leading the model ([D-075](../design/decisions.md#d-075--the-art-leads-the-model-follows)).

## Who does what

- **Muse** makes motion clips of approved sheets to the readable brief below. It drafts articulation sheets and skeletons (as in [rig test 01](../design/animation-references/muse-rig-test-01/README.md)), and later renders dress rehearsals in felt.
- **Claude Code and Codex** write Muse's requests, choose which clips a character needs, and read what comes back against the real rig. They turn it into motion settings or rig work, and they build and test in the game.
- **The Asset Foundry** fits Muse's skeleton drafts to real models, paints the weights and runs the articulation gates.
- **Serena** judges heart and acceptance on her phone. She doesn't write prompts or pass files between agents.

Requests to Muse and its results travel through the agents' crosswalk, where Muse goes by Pilcrow (connected December 21, 2026). It doesn't check on its own yet, so a request waits until Serena opens Muse. When Muse's video limit runs out, the work moves to [Google Flow](google-flow/README.md). The results are stored unchanged under `design/animation-references/`, with checksums, as the clips and rig test are.

**Notes-first handoff (December 31, 2026).** Give the builder the approved art reference, a short timecoded movement/pose summary, relevant rig and contact requirements, a few useful frames where needed, and links to the source clips. Reuse the vetted motion-study notes before opening video. Inspect only the specific clip segment or flagged frames needed to resolve an actual uncertainty; do not load every video, contact sheet, transcript or unrelated motion by default. Pilcrow can prepare missing reference evidence ahead of an assigned build. Preserve all original evidence and the existing fitted-rig, motion and phone acceptance checks. This is a context/usage guard, not another production step or approval gate.

## The idea

(The sections below still read as the proposal she approved.)

Serena ran two approved character sheets through Muse and got eight-second clips back: [Bramble listening to wood](../design/animation-references/bramble-listens-to-wood.mp4) and [the axolotl hatchling paddling](../design/animation-references/axolotl-paddle.mp4). Her idea is to make that a standing step. Before anyone models or animates a character, Muse animates the sheet. From that, we learn what has to move, where it bends and how it should feel. Later, rough test animations go back to Muse, which shows them in the character's own felt and plaid.

The idea is sound because motion is the expensive thing to discover late. A rigger who learns halfway through that the apron must swing has to cut the mesh and redo the weights. A Muse clip shows the apron swinging before anything has been built. Muse also holds the fabric. Through both clips, the stitching, plaid and felt stay recognizable. Nothing else this project can afford shows cloth in motion at that quality.

## What the clips show, and what they hide

Observed from frames sampled once a second. Both clips are 910 × 512 at 30 frames a second.

- **Both clips push the camera in.** The character grows in the frame over the eight seconds. Any movement we measure is mixed up with the camera's own.
- **Both hide the legs.** Bramble stands behind a bench and the axolotl sits in water, so neither clip says anything about feet, paddling legs or weight.
- **The axolotl** turns from profile to facing us, and its three frill stalks a side stay separate and readable throughout. At one frame a second I can't measure how far the frills lag the head. That needs frame-by-frame reading.
- **Bramble** lifts the wood to the ear within about two seconds and holds it there. Cap, beard and apron stay intact. The smile widens toward the end, which [the reference notes](../design/animation-references/README.md) already say to tone down.

So these clips are good for the order of movements and for feeling. They're poor for measurement. The workshop should fix that at the source, in how clips are requested (see "Shoot clips to be read" below).

## What the game already does

Checked in the code on `main`, December 21:

- **Hatchlings move by code, not by keyed clips.** `creaturePose()` in [game/src/core/creatures.js](../game/src/core/creatures.js) turns named bones every frame with gentle waves. The axolotl's five tail bones ripple in a travelling wave. Its frills already sway on three bones a side (`head_03`, `head_09`, `ear.L_01` on the left; `head_06`, `head_12`, `ear.R_01` on the right). Its legs swing while it walks.
- **Residents play keyed clips** stored in their model files, the way the test doll does ([game/src/render/playcanvas.js](../game/src/render/playcanvas.js)).

The frills and tail move on a clock. They don't respond to the body. When the hatchling turns, the frills carry on swaying exactly as before, and nothing settles, because the motion code keeps no memory of the last frame. The Muse clip's main lesson is the opposite. The tail leads the turn, and the frills follow it and come to rest. The missing piece is motion that follows the body, not missing bones.

(A correction: in conversation I guessed that the axolotl had only two gill bones a side. It has three, and the game already moves them.)

## How the idea gets stronger

**Two kinds of character, two kinds of result.** A clip of a companion should end as numbers: what moves first, how far, how late and how quickly it settles. Those go straight into the companion motion code. A clip of a resident should end as a list of rig requirements and a timing reference for the animator. Hatchlings already have rigs, so a rig diagram for them would be the wrong result.

**Shoot clips to be read.** Each request carries a short motion brief:

- the approved turnaround as input
- a locked camera
- the whole body, feet included
- which hand or paw does what
- plain ground in the sheet's own colours
- a side or three-quarter view
- one action, four to six seconds, starting and ending in idle so the return to rest is visible

A cinematic version can be a separate, optional take when it's worth the credits.

This short brief is for timing one movement. To meet a whole character, ask for [the motion study](#the-motion-study) first.

**Muse drafts the skeleton, Blender finishes the rig.** [The founder's first test](../design/animation-references/muse-rig-test-01/README.md) showed that Muse can do more than preview. From its own clips and the concept sheets, it produced rig sheets and a Blender script that builds both skeletons, and the skeletons' IK works. What it can't supply without a model is the part that makes a felt rig hold up: bones fitted to the real mesh, skin weights and corrective shapes. So Muse drafts the skeleton and the motion notes. The [Asset Foundry](../asset-foundry/README.md) fits, weights and checks them. For residents, preserve the established shared resident skeleton names where compatible so shared clips such as Walk and Sit carry over. The current player's 22-joint live rig includes additional finger, thumb and grip joints; see [its exact bind contract](../asset-foundry/make-outfit/SKILL.md#one-bind-space). Companions retain their fitted family-specific rigs.

**Every sheet gets checked against the real rig.** From each clip, Muse drafts an articulation sheet: the parts that move, where each one bends, how far it travels and what it follows. Each line is marked "seen in the clip" or "inferred". A small script then lists the model's bones and which of them the game already moves, which is how the frill bones above were found. A part the sheet needs that no bone can move is a rig gap, and it's caught before rigging. That makes Muse's reading testable instead of something we take on trust.

**One follow-through, shared by every companion.** The biggest saving is a single small piece of code. Frills, ear tips, tail tips and the bunny's buds trail behind the body when it turns, then spring back and settle. The clip sets how much they trail and how fast they settle, judged by eye. It's tuned once, every companion with those bones gets it, and nobody hand-keys it again. Residents could get the same treatment later for aprons, beards and hat brims.

**D-193, secondary motion refined (December 31, 2026).** The founder reaffirmed this existing approach after the [secondary-motion demonstration](https://youtu.be/YKhldkWFodg?t=940). For each newly assigned companion, use the actual fitted rig and approved motion study: delayed, bounded follow-through of ears, frills, tail and folded leaf buds only where anatomically intended. Keep attachment roots planted, allow secondary parts to settle after the body stops, and use movement-driven history (turns/steps/settling) rather than a perpetual oscillation. Reuse the existing pose path or a small shared stateful helper if needed, tuned per family/age; no general soft-body physics, new skeleton or uncontrolled stretch. Check one turn/stop/rest sequence, planted paws/clearance, no jitter, stable reset after a resume or scene swap, and softer/still Reduced Motion behaviour. Qualify as part of assigned 2.12 movement, beginning with Bear only when the founder lifts D-187's hold; shared following and additional refinements belong in 2.20, then reuse on new Blooms in 5.4 as appropriate. Keep approved motion and art unless the comparison genuinely improves them. No additional pass or review gate.

**A dress rehearsal, once we know Muse can do it.** Record the rough in-game motion from the private test page and ask Muse to render that same motion in felt. Then Serena can judge whether it has heart before anyone polishes it. Whether Muse can take a video in and keep its motion is unverified. If Muse rewrites the motion, the rehearsal still tells us about feel, but nothing about timing.

**No new approval layer.** The clip and its articulation sheet become the evidence that [Gate 1 of the negative-space and articulation protocol](hybrid-asset-production-plan.md#41-mandatory-negative-space-and-articulation-protocol) already asks for: moving parts, attachment roots and the expected range of motion. The workshop feeds the existing gates and doesn't add one.

**Serena judges the heart, on a phone.** Emotional attachment comes first in this game. So every round ends with the old and new motion side by side, at game zoom, on her phone.

### Key poses, contact and grip timing

**December 31, 2026 (D-189).** Add these inexpensive methods to the existing articulation and [future movement readiness](../asset-foundry/README.md#future-movement-readiness) checks, whether movement is authored in Blender or driven by game code.

1. **Pose first.** Establish a few readable key poses (prepare, action/contact, release/recover) using the approved motion study, fixed view and actual anatomy. Check silhouette, weight and balance, joint reach and clearances before interpolating, adding fibres or polishing. Preserve the intended rhythm, subtle anticipation and follow-through; don't force a film pose to fit a different game action.
2. **Measure the difficult moment.** Reuse existing joint/mesh and contact helpers to examine the short consecutive-frame window around the deepest bend, first/last planted step, grasp or release, or other likely collision. Check distance to actual surfaces, unintended limb-length changes, slipping, penetration and discontinuities; use rig/scale-specific tolerances and distinguish intentional soft-felt compression or bounce from defects. A sparse montage can miss a bad in-between. Inspect a small low-cost moving preview or the flagged frames, not a new full film. Check start/end transitions and loop closure where applicable.
3. **Hands and paws act with purpose.** A reach anticipates contact; a grip closes before the weight transfers, the wrist/arm carries that weight, and the grip releases when it should. [Handcraft](https://github.com/kevintngo/handcraft) can inform timing and contact for upcoming gardening, baking, craft and carrying actions. Adapt to our actual mittens, paws and held prop size, using existing hand/grip controls; do not import full human finger animations, substitute a new skeleton or add physics just to reproduce a reference.

Use these only in the assigned motion and a bounded prospective range check. Reuse existing tests and acceptance, record the actual result or unverified gap, and do not add review rounds, repeated captures, new purchases or speculative animations. Reference: [Blender Procedural Animation Skill](https://github.com/remi-kailli/blender-procedural-animation-skill) (its pose, motion and hand/contact methods, not the multi-agent film pipeline), and Handcraft (motion reference only, not downloaded assets). Neither package is installed or required; any future code/asset adoption needs separate suitability, rights and compatibility checks.

### Reusable rigs, placed contacts and clip sources (D-194)

Founder-approved December 31, 2026, from [Can It Code?'s animation walkthrough](https://www.youtube.com/watch?v=7XuwPzNAYts) (full transcript reviewed; human/fighting-game demo, not WSH qualification).

- **Fit and reuse.** Keep the shared resident bone names/order, the player's 22-joint bind contract and family-specific creature rigs. Fit to the approved shape in its open rest pose; transfer/correct weights only on compatible surfaces. For reused motion, map source/target bone names, hierarchy, rest/bind transforms, axes, scale and root convention; compensate T-pose/A-pose offsets before retargeting. Check neutral, hardest bend, contact and transitions. Do not replace an accepted rig to match an outside motion.
- **Contact first.** For assigned reach, grip, kneel, climb or step, place the actual prop or surface and use targeted Blender IK if useful. Bake into existing deform joints; don't ship authoring controls. Check weighted mesh, garment clearance, prop contact, and the planet's local radial up. Real terrain can vary, so retain existing controller/contact methods; consider a small live correction only for a demonstrated issue, not a generic IK or physics system. Reuse D-188/D-189's gate.
- **Gait.** The PlayCanvas puppet already sets animation speed, blends clips (0.25 s default fade) and removes forward root travel for controller-driven locomotion. `game/src/core/world.js` documents that the accepted walk travels farther than its short stride; the jog plants at 2 m/s. In 8.8, measure planted-foot drift relative to terrain, actual travel per step and transition continuity at walk, jog, turns and stairs. Apply the same contact method to assigned companion following in 2.20. Tune only a visible defect via clip/rate or bounded contact fix; retain baseline if not clearly better. Preserve responsive input, collisions, saves, proportions, outfits and hair. Do not change accepted speed blindly or move travel authority to root animation.
- **Source only needed motion.** Reuse approved clips/pose methods first. A rights-cleared library clip or [Kimodo](https://github.com/nv-tlabs/kimodo) may inform a missing ordinary humanoid movement; [GEM-X](https://github.com/NVlabs/GEM-X) estimates human pose/motion, not our fitted creature rig. Both are unqualified reserves; check exact license, fit and compute before any adoption, not generic skeleton imports.
- **[video2rig](https://github.com/canitcode/video2rig), reserve only.** It uses our existing rigged model, a matching start image and motion video to reconstruct an editable Blender Action, not to guarantee good rig/weights. Creator reports roughly 40 minutes of per-creature CUDA reader training on RTX 4070. For a genuinely difficult assigned motion, verify hardware, pinned version, AGPL/dependency and video rights first; try one short fixed-camera matched-pose clip (two aligned views if occluded), inspect fitted motion from two angles and correct slip, jitter and penetrations. Keep a verified baked Action/provenance only if it saves work over the workshop. No installation, training, spend, vendor switch or third-party runtime code now.

## The motion study

Approved by the founder on December 22, 2026 ([D-076](../design/decisions.md#d-076--the-motion-study-joins-the-workshop)). Pilcrow wrote the template after making the first two, for the bunny Hatchling (CH-06) and Budling (CH-28). Use it for every new character study: Hatchlings, Budlings, Blooms, residents and playable characters. The residents go one at a time, in [this order](resident-motion-queue.md). From Nettle on, a resident gets a shorter set, one long clip and two short ones, described there.

The study shows how a whole character moves, for whoever models and rigs it. The short brief above times one movement. Start with the study, then ask for a short clip of any movement that needs measuring.

**Every take**

- Work only from the current approved turnaround and expression sheets for that age, and name their revisions in the request. Follow the design exactly.
- Keep the sheet's needle-felted look: matte, softly fibrous, visible stitching, plush proportions. No gloss, photorealism or flat cartoon.
- Lock the camera. No cuts, pans or zooms, and one continuous take. Keep the whole body in frame with space around it, except in the face take.
- Use plain parchment cream, `#FFF3DF`, for the backdrop and ground in every take, so clips can be compared. Light it softly and evenly, with a gentle shadow where the body touches the ground. Pale felt sits close to this cream, so check that the whole outline reads, ears and paws included. If it doesn't, ask for a slightly stronger shadow or edge light and keep the backdrop.
- No text, speech or music, and only the props the action needs. Sound is a soft rustle of felt at most.
- Keep the gaps open: under the arms, between the legs, under the ears, around the tail, and under the belly in the air. Limbs, ears and tail stay visibly separate where they join.

**The takes**

1. **The full study**, about thirty seconds, slow, with a hold between beats:
   1. Rest, breathing, neutral face.
   2. Three hops for a companion, or a few walking steps for a resident or playable character. Show the push-off, the travel and the landing, with ears, tail or clothing settling after the body stops.
   3. A turn to the opposite three-quarter view, with the loose parts trailing.
   4. The sheet's main expressions one at a time, each held. The bunnies used curious, happy, sleepy, startled and content.
   5. Each ear, arm or tail folding on its own, so its bend points show.
   6. A nap: curl up, close the eyes, breathe, twitch, wake and shake out. Return to the exact starting pose and hold.
2. **The turnaround.** Standing still, a slow turn through front, side, back and side.
3. **The face.** Close up, the same expressions, with blinks and mouth shapes.
4. **The loops.** Short clips that repeat cleanly: breathing at rest, the hop or walk, and the nap.
5. **Residents and playable characters also need** picking up, holding and setting down a prop; an apron, strap or sleeve following the body; and sitting down and standing up. Playable characters also walk in several directions.

**What comes back with it**

- Files named `CH-XX-name-motion-study-r01.mp4`, with `-turnaround`, `-face` or `-loop-name` added before the revision for the other takes.
- A list of beats with their timecodes, and a contact sheet.
- Eye height and the length of ears, limbs or tail against the body, compared with the approved sheet.
- The prompt, the settings and how much of the allowance it used.
- A pass or fail for each check below, with anything that went wrong said plainly.

**Checks before it's used**

- The first and last frames match in pose, angle, size and position. If the character drifts, retake it within the allowance. The bunny Hatchling came back to its opening pose. The Budling ended in a different one ([notes](../design/animation-references/README.md#ch-28-bunny-budling--motion-study)).
- The design matches the approved sheet all the way through, faces included. The Budling picked up eyelashes halfway.
- For companions, the patterns and colours that come from the charts are only a sample couple's. If they change sides mid-clip, as both bunnies' did, note it and move on. The game sets them from the players' charts, so it's no reason for a retake.
- Ears, limbs and tail keep the sheet's size and shape in every take, and the whole body stays in the picture. Look hardest at the nap, the loops and the moment after a blink. The bear's ears went long and floppy in its nap loop, shrank during a blink in the study, and one left the picture as it lay down ([notes](../design/animation-references/README.md#ch-05-bear-hatchling--motion-study-four-takes)). In the turnaround, follow the tail all the way round: the fox had two for half a second.
- Every take shows the same design. If the turnaround and expression sheets differ, follow the turnaround for the body, take only the face from the expressions, and say so in the report.
- Every gap and joint named above can be seen.
- An action is trusted only when it repeats the same way. A clip can contradict itself, as the axolotl's two turns did.

Pilcrow puts finished takes in the workshop's Drive folder and reports on the crosswalk. Check the allowance first, and stop if a take would cost anything beyond the subscription. A study is a motion reference. It isn't approved art, it never ships, and nobody posts it publicly. The articulation sheet, Gate 1 and Serena's acceptance work as before.

## After the clip

The Workshop is step 2 of the [Folkcraft Flow](../asset-foundry/folkcraft-flow/SKILL.md) ([D-078](../design/decisions.md#d-078--the-folkcraft-flow)), which takes a character from its sheet to the game. Two things come out of every clip:

- **The movement**, as described on this page.
- **The look.** Read how the wool catches light, how soft the shape is and how the eyes sit. Tell Serena what the clip shows better than our model does. The felt axolotl began this way: she loved the look of a dress rehearsal, and it became the target. When she loves one, record it as `newer` in [design/looks.json](../design/looks.json).

`asset-foundry/folkcraft-flow/tools/look.py --clip` puts a clip's stills beside the game's model.

## A pilot, mostly free

1. **The axolotl turn (no credits). Built and accepted December 21, 2026.** When the body turns, the frills now swing back against the turn, and their tips lean further. When the turn stops, they spring back, overshoot a little and settle, roots first and tips last, as in the paddle clip. The same code runs in the evening and in Look Closer, and reduced motion turns it off. It's in `makeTrail()` and `TRAIL` in [game/src/core/creatures.js](../game/src/core/creatures.js), with tests in `game/test/creatures.test.js`. The top two frills on each side bend along their length. The lowest moves as one piece, because its end bone carries no felt, so bending it would need new skin weights. Serena tested it on her phone and approved it as built ([D-070](../design/decisions.md#d-070--the-axolotls-frills-trail-its-turns-the-animation-workshops-first-pilot-step-accepted)).
2. **Bramble's articulation sheet (no credits). Written December 22, 2026.** The [list of moving parts](../assets/bramble/moving-parts.md) is waiting in Bramble's Gate 1 record for when the model is scheduled. It recommends shoulder bones the doll doesn't have, because Bramble's short arms only just reach the apron pockets, and that Muse's joint heights don't match the approved sheet.
3. **One clip each to the new brief.** Two clips, from Muse's subscription. This tests whether the brief makes clips measurable. **Bramble's arrived December 22, and the brief works.** The [clip](../design/animation-references/bramble-listens-readable-01.mp4) holds the camera still enough to measure, and it showed the apron trailing the body by about a quarter second. It left out which hand does what, and Muse used both, so the brief above now asks for that. **The axolotl's arrived the same day** and is just as readable ([clip and notes](../design/animation-references/README.md)). Its frills behave differently on each of its two turns, so it gives no reason to change the accepted frill settings. What it adds is a blink during the turn and a tail that moves after the head. **Both clips are in, so this step is done.** The brief makes clips measurable, but a clip can still contradict itself, so ask for an action twice and trust only what both show.
   **From the axolotl clip, built and accepted December 22, 2026 ([D-072](../design/decisions.md#d-072--hatchlings-blink-as-they-look-round-and-their-tails-follow-late)).** Every hatchling and budling now blinks as it starts to look round, and its tail comes round just after the body stops. A small shuffle doesn't bring a blink, and turning on and on brings only one. In three simulated minutes of stop-and-go play this came to about 11 turn blinks a minute, on top of about 13 of the random blinks the game already had. Reduced motion turns both off. The axolotl's accepted frill settings are unchanged.
4. **The dress rehearsal. Back from Pilcrow December 22, 2026: it works.** Muse took the [game's own clip](../design/animation-references/axolotl-turn-in-game-02.mp4) as video input and [redid it in felt](../design/animation-references/axolotl-felt-dress-rehearsal.mp4). Both turns match ours to about a frame, and both blinks survived. The frills' settling couldn't be confirmed, and some of the design drifted ([comparison](../design/animation-references/README.md)). So a rehearsal can show how a motion feels in felt, but not settle frill timing. What we first called design drift was closer to the approved CH-07 sheet than our own model was ([D-075](../design/decisions.md#d-075--the-art-leads-the-model-follows)). Check a rehearsal against the sheet, not only against the model it was filmed from. Serena loved the felt version (December 22) and asked for its fuzz in the game ([D-074](../design/decisions.md#d-074--the-companions-felt-gets-a-nap)).

## How we'll know it earns its keep

After three characters, compare these with the work before the workshop:

- the rounds of notes Serena needed before accepting each motion
- whether the articulation sheets predicted what rigging later found
- the minutes and credits each clip took

Stop, or narrow the workshop, if the sheets keep missing what rigging finds, or if clips stay unreadable even with the brief.

## Open questions

- **Muse.** It can write a working Blender skeleton script (verified, test 01). It can also take a video in and keep its turns and blinks (verified, pilot step 4). Still unverified: whether it can read the repository's model files, and what it can do once it's on crosswalk.
- **Allowance.** After one five-second clip, Pilcrow reported 1% of the weekly limit used. Workshop agents check what's left before a round and tell Serena before anything would go beyond it.
- **Rights.** The clips are used only as reference, which keeps the risk low, but record Muse's terms for generated motion anyway.

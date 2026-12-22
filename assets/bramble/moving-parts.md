# Bramble (CH-21): moving parts

22 December 2026, timing updated the same day from Muse's second clip · Animation Workshop, pilot step 2 · Written before any model exists, as input to Gate 1 of the [articulation protocol](../../research/hybrid-asset-production-plan.md#41-mandatory-negative-space-and-articulation-protocol). No model is scheduled or authorized by this list.

**What it's drawn from.** The approved [turnaround](../../concept-art/characters/CH-21-identity-turnaround-r01.png) decides shape and proportion. The approved [expressions sheet](../../concept-art/characters/CH-21-expressions-r01.png) shows the poses Bramble has to reach. Muse's [first](../../design/animation-references/bramble-listens-to-wood.mp4) and [second](../../design/animation-references/bramble-listens-readable-01.mp4) listening clips show the movement, and Muse's [rig sheet](../../design/animation-references/muse-rig-test-01/README.md) suggested parts.

**Materials.** The [starting materials](materials/README.md) hold the felts, plaid, wool and wood for these parts, with the script that makes them. They aren't final.

Each line says how we know it: **clip** (seen in a listening clip), **sheet** (drawn on an approved sheet) or **inferred** (a judgment that still needs testing).

## Three things to know first

1. **The arms are short, so the shoulders should help.** With joints placed from the sheet, the apron pocket on a hand's own side is right at the limit of a straight arm: it misses by 0.008 of full height, which is less than the 0.02 these placements are good to. With the shoulder rolled forward, the hand arrives with a natural 46° bend. Pocket-patting is one of Bramble's established habits, so each side gets a shoulder bone. The test doll has none.
2. **The elbow is the hard joint.** Bringing the wood to the ear bends it about 100°, inside a thick sleeve with a rolled cuff. The most any of the doll's Idle, Walk, Greeting and Sit clips bends an elbow is 52°. Test this pose first.
3. **The working bend is deeper than Muse allowed.** Muse capped it at about 25°. The turnaround's Working Bend leans roughly 40°, read by eye, and most of that comes from the hips.

## Where the joints go

Shares of Bramble's full height, cap included, soles at 0. "Out" is the distance from the center line. These were placed by eye on the turnaround, so treat them as good to about 0.02 and confirm them on the blockout. Hips, spine and shoulders are hidden by clothing and are the least certain.

| Joint | Height | Out |
|---|---|---|
| Ankle | 0.08 | 0.105 |
| Knee | 0.175 | 0.10 |
| Hip | 0.30 | 0.095 |
| Pelvis | 0.31 | 0 |
| Spine | 0.40 | 0 |
| Shoulder | 0.56 | 0.155 |
| Elbow | 0.45 | 0.235 |
| Wrist | 0.36 | 0.285 |
| Head | 0.63 | 0 |

Landmarks to check against, measured on the front view: apron hem 0.18, pocket band 0.36, brass buttons 0.50, beard tip 0.60, eyes 0.76, brows 0.83. Bramble stands about 1.2 times as tall as the doll in the scale panel.

![Proposed joints on the approved front and side views, beside Muse's kit at its own numbers](joints-on-sheet.png)

The two views on the left are the proposal. On the right is Muse's kit at its own numbers, which puts the shoulders beside the eyes.

## The skeleton

**The doll's 16 bones stay, under the doll's names, with the doll's resting rotations:** `Root`, `Pelvis`, `Spine`, `Head`, and left and right `UpperArm`, `Forearm`, `Hand`, `Thigh`, `Shin`, `Foot`. The doll's clips turn these bones and move only `Root`, so they can play on limbs of a different length. `Root`'s movement in Walk, Sit and Jog has to be rescaled to Bramble's legs.

**Ten more are added:** `Chest`, `Clavicle.L`, `Clavicle.R`, `Thumb.L`, `Thumb.R`, `Fingers.L`, `Fingers.R`, `Beard`, `Apron_01` and `Apron_02`. `Chest` sits between `Spine` and what hangs from it, and each clavicle sits between `Chest` and its arm. All three must rest with no rotation of their own, or the doll's arm and head movements will come out skewed. `Grip.L` and `Grip.R` mark where a hand holds something. They carry no felt.

That makes 26 bones, against 40 in Muse's kit. Left out, with reasons:

- **Neck:** the sheet shows almost none, and the doll manages without one.
- **Jaw, eyes and brows:** the doll's face works with shapes, not bones, and Bramble's can too.
- **Toes:** the boots are stiff, and the doll walks without them.
- **A separate index finger:** nothing on the sheets points. The thumb does work alone, tracing the grain.
- **Cap and straps:** the cap rides the head exactly, as it does in the clip. The straps follow the chest.

## What moves

| Part | Turns at | How far | Follows | Known from |
|---|---|---|---|---|
| Hips and back | `Pelvis`, `Spine`, `Chest` | About 40° forward in all, mostly at the hips. 5–10° when listening | Leads | Sheet for the bend, inferred for listening |
| Head | `Head` | Tilts 8–12° toward the wood; looks down about 25° at the bench | Just ahead of the hand arriving | Clip for the tilt, sheet for looking down, inferred for the degrees |
| Shoulders | `Clavicle` | Roll forward about 0.04 of full height | The arm's reach | Inferred from reach |
| Upper arm | `UpperArm` | From hanging to the hand beside the ear | Leads the lift | Clip |
| Elbow | `Forearm` | Up to about 100° | Upper arm | Clip for the pose, inferred for the angle |
| Wrist | `Hand` | Turns the scrap over; lays it against the ear | Forearm | Clip |
| Thumb | `Thumb` | Slides along the grain by itself | Hand | Sheet |
| Fingers | `Fingers` | Curl together up to about 70° around wood, mug and stool | Hand | Clip and sheet for the grip, inferred for the angle |
| Hips to boots | `Thigh`, `Shin`, `Foot` | Planted when listening. The doll's Sit turns the thigh 73° and the knee 57° | Pelvis | Sheet for sitting |
| Beard | `Beard` | A degree or two at most, always attached to the face | Head | Inferred; no swing is visible in either clip |
| Apron skirt | `Apron_01` at the waistband, `Apron_02` partway down | Trails the body by about a quarter second and settles; lies over the lap and tips at the knees when sitting | Pelvis, pushed by the thighs | Clip for the trailing, sheet for the lap |
| Apron bib, buttons, straps | Weighted to `Chest` | Bend with the body, never stretch | Chest | Clip |
| Pocket tools | Fixed to the apron | None of their own | Apron | Clip |
| Cap | Fixed to `Head` | None of its own | Head | Clip |

**Face shapes:** blink with both lids; look left, right and down; brows knitted, inner ends lifted, and one outer brow lifted alone; a wry corner smile, a small closed smile and a small open "ah". These cover the seven approved expressions. The clip's wide grin isn't needed.

## Gaps the model must keep

- **Beard and bib.** The head has to tilt and look down without the beard dragging the apron.
- **Apron skirt and trousers.** The skirt hangs free of the legs at the front. It's open at the back.
- **Arms and body.** Daylight between sleeve and apron, or the arm can't lift cleanly.
- **Thumb and fingers.** A real opening, as on the turnaround's front view, sized to the wood.
- **Left leg and right leg.** Separate from the boots to the crotch.
- **Straps and shirt.** Separate pieces, so the shoulder can roll underneath.
- **Trouser cuff and boot.** Separate, so the ankle can turn.

**Meant to touch:** beard to face, cap to hair, buttons to bib, straps to bib and belt, pockets and tools to the apron, crossed straps at the back button.

**Must never fuse:** hand to apron, forearm to sleeve cuff's far side when bent, beard to shirt, apron to trousers, knee to knee. The wood is always its own object.

## Resting pose for modeling

Standing, facing forward, boots apart as drawn. Arms lifted away from the apron to match the doll's resting arms, hands open, thumb clear, mouth closed, eyes open. The approved standing pose hides the hips and presses the hands close to the apron, so it can't be the modeling pose. An open front, side and back reference or a Blender blockout is still needed.

## Timing

From Muse's [second clip](../../design/animation-references/bramble-listens-readable-01.mp4), made to the workshop's brief and read frame by frame on December 22. The camera is still: the boots stay within two pixels throughout, so distances can be measured. Heights are shares of the figure in the clip.

| Time | What happens |
|---|---|
| 0–0.9 s | At rest, wood in both hands |
| 0.9–2.0 s | Looks down and turns the wood over |
| 2.0–2.6 s | Lifts it to the right ear, body turning toward it |
| About 2.6–3.4 s | Listens with eyes closed |
| About 3.5 s | Eyes open and the head starts back |
| 3.6–4.2 s | The wood comes down |
| About 4.4 s | Settled in the starting pose |

**The apron trails.** When Bramble straightens up, the head leads. The apron's hem is about a quarter of a second behind it, swings very slightly past its resting place and settles by about 4.4 s. The hem travels about 2% of Bramble's height, much of it the body's own turn, so the swing itself is small. That is the timing for `Apron_01` and `Apron_02`.

**The beard doesn't visibly swing.** It rides with the face. `Beard` can be a very small late movement or be dropped if the bone budget is tight.

Three things in this clip aren't Bramble and shouldn't be copied:

- **Both hands go to the ear.** The left arm reaches right across the chest. The approved Listening to Wood pose uses one hand, so the game does too, with the left hand resting on the apron as in the [first clip](../../design/animation-references/bramble-listens-to-wood.mp4).
- **The legs are a little long.** The apron hem sits near 0.23 of full height, against 0.18 on the approved sheet. Take joint positions from the sheet, never from the clip.
- **The pocket tools change.** An orange pencil appears that isn't on the sheet.

The first clip still has the warmer listening pause, about six seconds long. For the game, use the second clip's lift and return with a longer pause in the middle.

## Poses to test, in this order

1. Wood at the ear, for the elbow and the cuff.
2. Hand at the pocket on its own side, for the shoulder.
3. Tea in both hands while seated, for the apron over the lap.
4. The working bend, for the beard, bib and straps.
5. The doll's Walk, Sit and Greeting, played unchanged except for `Root`.

## Still open

- Whether the doll's clips look right on Bramble. The match is worked out from the files and hasn't been played.
- The route (Blender, Meshy or both), the open reference and the budget. The [asset record](asset-record.json) keeps Gate 1 pending until those exist.

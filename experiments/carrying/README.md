# Carrying them: the pose studio

Phase 2.16, the poses only. **To try.** Nothing here is in the game. "Carry home", growth and saving are not started.

Open it in the Development Room: **Characters**, then **Carrying them**, behind the owner's key (D-200). It plays a lift, a hold, a short walk and a put-down, and says what is happening. **Again** replays it. **Next animal** keeps the same moment and the same side, for comparing. **Too big** is the Budling try. Clothes, hair, Slowly and Reduce Motion are there too.

![Lifting all four](pictures/pickup.jpg)

## Does the 22-joint doll qualify?

**Yes, for these four holds. No new bones are needed, and no migration is proposed.** Distances are at the doll's own 1.9 m; the game draws it at 0.895 of that. Every number is in [evidence.json](evidence.json).

| Asked of it | What was found |
| --- | --- |
| Two-arm reach | Both palms meet the coat in every hold. Worst while carrying: 15.6 mm off (Bunny, right hand), then 10.8 mm (Axolotl, left, as he slides). The rest are under 1 mm. |
| Shoulder embrace | Bunny sits high on the left shoulder with a hand under her and one on her back. |
| Neck support | Fox lies from the left shoulder across the nape, with a hand under his chin and one on his tail. |
| Wrists | 19 to 73 degrees of bend while holding or walking. The lift and put-down pass through up to 106 for a moment (Axolotl, right). |
| Lift and put-down | At least one hand has hold in every frame off the ground, in all four. A holding palm is at most 13.2 mm off its patch and drifts at most 6.3 mm in a frame. |
| Feet | At most 3.2 mm of movement while standing. |
| Loops | Hold and walk join exactly. |

What the rig cannot do: with arms this short and no collarbones, both hands cannot meet behind Bear. They rest on his flanks. Longer arms would be a different doll, so this is a limit of its shape, not a missing bone.

## What differs from the words in the design

- **Fox is stretched while he is a scarf.** His trunk eases to as much as 1.7 times its length and his tail to 1.7, by moving bones, not by changing his model. At his own length he does not reach round the neck. From the front you see his face on the left shoulder; his tail shows from the back.
- **Bear's hug** is two palms on his sides, as above.
- **Too big** uses all four Budlings. They scoot about an inch towards the player as their front half comes up 13 degrees. Their hips stay down.

## Known overlaps

Soft things press together. These are the deepest places, in the still hold.

- Fox goes 115 mm into the player's cheek, 106 mm into the shoulder of the plain jumper (68 to 81 mm in the six outfits) and up to 84 mm into the forearm under his chin. It reads as snuggled from every side looked at, but it is the one to look at hardest.
- Bear's chest goes up to 66 mm into the thickest clothes (Star Sweater), 38 mm into the plain jumper.
- Axolotl up to 35 mm, Bunny up to 34 mm.
- Too big: as the player leans in, the Bunny Budling's head presses about 65 mm into the chin. At the top of the try there is a clear gap.
- Hanging hair now lies against Fox and Bunny instead of passing through. Long hair still hides part of Bunny's face from straight behind.

## What was and wasn't checked

Six outfits, all four animals: measured and looked at. Hair: eight styles measured at rest, seven looked at (buns, puffs, afro, locs, braids, straight, bob), plus the crop. Hair was not measured while swinging. Reduce Motion: its own still hold and a walk without bobbing, slipping or hitching; the page was driven with it on. Page at 390 × 844 in desktop Chromium: every button pressed or measured, all at least 44 px, no errors. **Not checked:** a real iPhone, its speed, or anything in the garden. Overlap was measured in the still hold, not through every frame.

## Handoff

Branch `claude/sharp-pasteur-dtch0h`. The Room shows pinned commit `a66dc2e2c6927f57fe8c2186de41362ee06d5dca`, published from `lookdev-pbr` at `6c76df9c`. To show a changed pose, push it, put the new commit in `characters/catalog.json` there and run that Room's checks. Next, after Serena's review: her corrections here, or a separate job to bring the accepted poses into the game.

## Changing a pose

Everything by hand is in [poses.py](poses.py): how the player stands, where each little one sits, where each palm goes, when a hand lets go, and the words. Then:

```sh
npm ci --ignore-scripts --prefix game
export CARRY_WORK=/some/empty/folder
node experiments/carrying/dump.mjs $CARRY_WORK      # once
python3 experiments/carrying/bake.py bear           # or nothing, for all; about 8 seconds
python3 experiments/carrying/check.py               # about 75 seconds, writes evidence.json
python3 experiments/carrying/studio.py out.jpg '[{"who":"bear","clip":"hold","yaw":30}]'
```

Needs numpy, scipy, pillow and playwright. `bake.py` is the two-bone arm and leg solver, in Python rather than Blender so a change takes seconds. It writes ordinary turns for the doll's existing 22 joints, 30 a second, into `clips.json`. `dump.mjs` only reads the accepted models; no body, weight, material or size was changed.

## For the game, later

- `clips.json` holds the player's bones, the little one's place and how far it is into being carried (`k`). `main.js` shows how they are drawn. Each `.calm` clip is for Reduce Motion; where there is none, the ordinary clip is already calm.
- The felt shader flattens anything below a little one's own floor. So while carried its floor stays level, well beneath it, and its hips do the leaning. Laying the whole animal down squashes it.
- Feed its ears and tail the player's turning, not its own.
- Hair needs the little one added to what it can lie against (`hair.js`, `HAIR_MEETS` in `main.js`).
- Leave out its ground shade once it is lifted. Cross-fade between clips (`blend` in `motion.js`, .28 s).
- `clips.json` is 1.75 MB at 30 a second. Thin it before it goes near the standalone file.

## Build learning

- **Pin palms to the coat, then solve.** Choosing a patch of coat for each palm kept contact through breathing, walking and sliding. Use this for any two-person or person-and-animal pose.
- **Check the hair before settling the head.** Tilting the player's head towards Bunny looked sweet with short hair and dropped a curtain over her face with long. Nearly straight fixed both that and a 43 mm overlap. Try the longest hair first.
- **Measure between grips, not only while holding.** Axolotl's lift looked right in stills, but one hand jumped 26 mm in a frame as it changed grip. Landing the hand later removed it.

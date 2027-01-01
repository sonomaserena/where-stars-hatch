# Bones for the residents

Fits the doll's sixteen bones to a sculpt, so the shared movements (Idle, Walk, Greeting, Sit, Jog) play on it unchanged. Then it adds the few bones each person needs for their own: fingers, a coat that rides up on a lap, ribbons. The plan this follows is [resident-rigging-plan.md](../../research/resident-rigging-plan.md).

| File | What it does |
| --- | --- |
| `rig.py` | Fits the bones and decides which point of cloth follows which. `python3 rig.py PERSON.json` |
| `move.py` | Hands that reach and hold, feet that stay put, coat panels that stay on top of the legs |
| `prove.py` | Tries the fit on a copy of Mrs. Birdsong's first sculpt against her finished self. Only reads her files |
| `angler.json` | The Angler's joints and extra bones |
| `angler_prepare.py` | Joined sculpt r01 to r02: a proper seat to the trousers, and a lighter coat and body |
| `angler_colours.py` | Tells straw, ribbon, curls, skin and cloth apart by the sculpt's creases. Adds buttons and stitches |
| `angler_moves.py` | Their ten movements, the contact checks, and the rigged file |
| `angler_legs.py` | Counts any trouser that comes through the coat, and whether anyone could see it |
| `angler_winter.py`, `angler_winter.sh` | The Angler's winter clothes and lap movements (2.14 B), and the packed file for the game |
| `angler_winter_check.py`, `angler_line.mjs` | Whether any of it goes through anything else, in every pose, with the game's own line |
| `scene.py`, `scene.js` | Pictures of the finished person playing their movements, with rod and bench |

Run from the repository root. Needs numpy below 2.6, scipy, trimesh, embreex, rtree, networkx, numba, manifold3d and fast-simplification.

## What was checked, December 23, 2026

- **Mrs. Birdsong's copy:** the same sixteen bones, furthest joint .0056 out. Half her points land within .0001 of the finished model in six moments of the shared clips, 95% within .014. A deep kneel, a 100° elbow and raised arms were also drawn, for information. None broke.
- **The Angler's hands:** the rod sits .007 inside the grip throughout (limit .02). The hand on the bench is within .011.
- **The Angler's coat:** in Greeting, Sit, Fish, Lift and Button no leg shows through, from 36 directions. In the bench scoot what's left is trouser just under the hem. In Idle, Walk, Jog and Brim it's a few points in the shade behind the open fronts.
- **The Angler's cuffs:** the rolled cuff was parting from the sleeve when the wrist bent. Both follow the forearm now.
- **Mrs. Birdsong:** with the changes to the shared felt tool, her phone model and her skin still come out byte for byte the same.
- **Not checked:** anything on a phone, or in the game.

## For whoever brings the Angler into the game

Done on December 23, 2026 ([D-100](../../design/decisions.md#d-100--the-angler-joins-the-game)). The bench was turned round to match the clip. `rod_for_game.py` thins his rod for the phone.

- The finished model is `experiments/felt-angler/angler-finished.glb`. It isn't in `assets/residents/` because Serena hasn't accepted it yet. Copy it there as `angler.glb`, then run `skin.py` without flags to write its skin.
- Give `stand()` the `looks` from `experiments/felt-angler/angler.json`, or the curls go dusty.
- The rod hangs on the `Grip.R` bone, .17 from its butt. The file says so under `extras.holds`.
- Facing the pond, the game slides the Angler to their left. Serena's clip and sheet move them to their right, with the left hand on the empty seat. Either the bench or the clip has to be turned round.
- The clip travels .34 in two scoots. The game's own slide is .60.
- Sitting needs three sliding bones, `SeatLeg.L`, `SeatLeg.R` and `SeatHip`. Without them the trousers sink through the plank.

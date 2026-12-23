# Bones and movements

The tools are in [experiments/resident-rigs](../../../experiments/resident-rigs/README.md). Start from the Angler's files and change what's his.

**For anyone:** `rig.py`, `move.py`. **The Angler's own, to copy from:** `angler.json`, `angler_prepare.py`, `angler_colours.py`, `angler_moves.py`, `angler_legs.py`. **`scene.py`** draws a finished person moving in felt, but it expects a rod and a `Grip.R` bone, so change it for anyone who doesn't fish.

They need numpy below 2.6, scipy, trimesh, embreex, rtree, networkx, numba, manifold3d and fast-simplification.

## Ready the model to bend

A cloth can't fold across one long triangle. `angler_prepare.py` thins the plain cloth and then splits every long triangle. The hat, hair and head are copied across untouched.

## The person's file

`angler.json` is the pattern. Joints are measured on the sculpt, on their left side, and the right is mirrored. Up is y, they face +z, their left is +x, and `raise` puts the soles at 0.

| Entry | What it does |
| --- | --- |
| `joints` | Pelvis, spine, head, arm and leg joints. Put each in the middle of the limb, seen from the front and the side. |
| `pieces` | A piece that rides one bone (the head), or a garment that bends only at the waist |
| `extra` | Their own bones, and which points follow them |
| `panels` | Coat panels, and the leg each one follows |

**Bones the Angler needed, and why:**

- **`Fingers`, `Thumb`:** to close on a rod. One of each per hand is enough for a mitten.
- **`Grip`:** moves no cloth. It marks where things are held, and the game hangs the rod on it.
- **`CoatFront`, `CoatSide`, `CoatBack`:** the coat rides up on the lap and spreads. Without them the hem goes into pointed flaps.
- **`Ribbon`:** settles a little late.
- **`SeatLeg`, `SeatHip`:** these slide up when he sits, so his trousers squash. Without them he sinks through the plank.

Add a bone before a corrective shape. On a finished person the shape would have to carry cloth, fuzz, loose wool and stitching too.

**Cuffs follow the forearm with the sleeve.** The Angler's rolled cuff parted from it when the wrist bent.

## Movements

The shared five (Idle, Walk, Greeting, Sit, Jog) come with the bones. Add the coat, ribbons and seat to them, and bring the arms in if the doll's pose holds them too wide for these clothes.

For their own, read the clip notes in [design/animation-references](../../../design/animation-references/README.md), watch the clip, and write down what moves first, what follows and what settles late. Then:

1. Plant the feet and place the prop.
2. Move the body.
3. Bring the hand to the prop with `reach`, and close it with `hold`.
4. Let the coat find where it lies with `learn` and `settle`.
5. Add the late things: ribbons, hem, head.

Left and right are the person's own. Write which hand it is in the clip notes, the script and the game, because this is where the Angler's bench went wrong.

## The checks

On a person about 1.9 units tall:

| What | How far |
| --- | --- |
| Hand to what it holds or leans on | Within .02 all the way through. The Angler's rod was .007, his bench hand .011. |
| Legs through the coat | None that can be seen from any side, in every movement (`angler_legs.py`) |
| Feet | Planted while they carry weight. The lowest shoe stays at 0. |
| Hardest pose | Drawn from the front, side and back |

The numbers can all pass while the pose looks wrong. Open the pictures.

## What Mrs. Birdsong taught

- **Look from the front at hands that share something.** Every measurement passed while her two hands met in one lump and hid her needles. Holding them a third of the way up, nearer the knobs, parted them.
- **A page turns toward the reader.** It goes from their right to their left across the inside of the book, with the right hand behind it.
- **The shared Walk moves the body forward.** Take that out, so the game does the travelling. Then set the pace in the garden to the speed of a planted boot, or the feet slide.
- **Check hands from underneath** for a second thumb.
- **Keep one set of numbers.** The needles, book and knob are placed by the game at the spots the hands were animated to, and a test compares the two files.

# A character file

One JSON file for each person, in `characters/`. Paths are from the repository root.

```json
{
  "name": "The Angler",
  "source": "assets/angler/angler-rigged.glb",
  "labelled": "experiments/felt-angler/angler-labelled.glb",
  "out": "experiments/felt-angler",
  "file": "angler",
  "wear": [
    { "cloth": "skin", "material": "body" },
    { "cloth": "hair", "box": [[-1, 1.2, -1], [1, 2, 1]], "nearColour": [92, 70, 54], "within": 70 },
    { "cloth": "knit", "box": [[-1, 0.55, -1], [1, 1.1, 1]] },
    { "cloth": "shoe", "box": [[-1, -1, -1], [1, 0.2, 1]] }
  ],
  "tone": { "skin": [214, 160, 122], "hair": [92, 70, 54], "knit": [86, 104, 122], "shoe": [92, 62, 44] },
  "headAbove": 1.12,
  "fuzz": { "hair": {}, "cheeks": { "x": 0.26, "y": 1.33, "rx": 0.12, "ry": 0.10, "minZ": 0.1 } },
  "blush": [{ "at": [0.26, 1.34, 0.09, 0.07], "colour": [214, 110, 88], "both": true }],
  "face": { "eye": [0.157, 1.44], "brow": [[0.126, 1.60], [0.175, 1.59], [0.216, 1.55]], "smile": [1.32, 0.066, 0.031] },
  "browColour": [80, 60, 48],
  "clips": ["Idle", "Walk", "Greeting"],
  "art": ["concept-art/characters/turnarounds/CH-01-angler-front.png", "concept-art/characters/turnarounds/CH-01-angler-side.png", "concept-art/characters/turnarounds/CH-01-angler-back.png"]
}
```

The numbers above show the shape of a file. They aren't the Angler's.

| Entry | What it does |
| --- | --- |
| `source` | The rigged model. Its shape is never changed. |
| `looks` | Optional. A cloth's own `glow` and `hollow` (each a colour, 0 to 1) in place of Mrs. Birdsong's, for example dark curls that her cream glow would turn dusty. The game has to be given the same `looks` when it stands the character up. |
| `wear` | Which part is which cloth, by material name, box or colour. Rules run in order and later ones win. Every point needs a cloth, or the build stops and says what was missed. |
| `tone` | The colour each cloth should be on screen, sampled from the sheet. `fit.py` aims for this. |
| `skin` | For the felt skin ([skin.md](skin.md)). `tone` is written by `skin.py --fit`. `plain` leaves out a painted face. `at` is a clear patch of forehead to measure. |
| `headAbove` | The height that splits head from body, so each gets its own maps. Put it at the neck. |
| `fuzz` | Where the soft shells go. `"hair": {}` covers all of it. `minAbsX` and `minY` keep it to buns. Leave `cheeks` out for none. `outer` names the cloths that get the second, longer layer. Leaving some out makes a lighter model. |
| `face` | Eyes, brows and smile made as pieces, on the character's left side and mirrored. `glasses` takes a height. Three more if the sheet differs from Mrs. Birdsong's face: `lashes: false`, `browThick` (1 is hers) and `eyeSize` (`[1, 1]` is hers). |
| `blush` | Soft colour on the skin: where, how wide and high, its colour, and `strength`. `both` mirrors it. A plain head needs one for the nose. |
| `ask` | Optional. What `fit.py` should aim for when a cloth lands off the sheet although `tone` is right. Fit once, measure the finished picture against the drawing, and set the colour here. Boots with bright stitching need it, because the stitches count too. |
| `grooves` | Optional, for a sculpt with shallow stitches. How much darker the low lines of a cloth get, 0 to 1. Mrs. Birdsong's second body has knit .85, ribbing .8 and hair .35. It changes shade only, never shape. |
| `melt` | Optional. Lets the second hair colour run into the first along the same strands: `far` is how wide, and `behind` and `above` limit where. |
| `dye` | Written by `fit.py`. Don't set it by hand. |
| `triangles` | Thins a heavy model, and stops if any strand changes by more than 3%. |
| `leaveOut` | Names of nodes to skip. |
| `strands` | Leave it out. `"locked"` turns the sizing off, and only Mrs. Birdsong uses it. |
| `locked` | Serena's words and the date. Stops anyone overwriting the character. |

The cloths are `skin`, `hair`, `hair2`, `knit`, `rib`, `cloth` for trousers and other felt, and `shoe`.
